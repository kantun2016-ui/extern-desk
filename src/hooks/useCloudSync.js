import { useState, useEffect, useRef, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, query, where, onSnapshot, writeBatch, setDoc } from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError, signInWithGoogle, signOutGoogle } from '../utils/firebase';
import {
  buildCaseDocId,
  caseFingerprint,
  toFirestoreCaseDoc,
  fromFirestoreCaseDoc,
  sanitizeCaseId,
  workspaceFingerprint,
  toFirestoreWorkspaceDoc,
} from '../utils/cloudSyncHelpers';
import { rolloverCasesToToday } from '../utils/clinicalUtils';

export function useCloudSync({ cases, setCases, shifts, setShifts, privacyMask, setPrivacyMask, showToast }) {
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('local');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [needsStandaloneBrowser, setNeedsStandaloneBrowser] = useState(false);

  const remoteCasesRef = useRef(new Map());
  const remoteWorkspaceFpRef = useRef(null);
  const workspaceCreatedAtRef = useRef(null);
  const readyRef = useRef({ cases: false, workspace: false, hydrated: false });
  const applyingRemoteRef = useRef(false);
  const latestLocalRef = useRef({ cases, shifts, privacyMask });
  latestLocalRef.current = { cases, shifts, privacyMask };

  const pushAllLocalToCloud = useCallback(async (uid) => {
    const { cases: localCases, shifts: localShifts, privacyMask: localMask } = latestLocalRef.current;
    const batch = writeBatch(db);
    localCases.forEach((c) => {
      const id = sanitizeCaseId(c.id);
      const docRef = doc(db, 'wardCases', buildCaseDocId(uid, id));
      const payload = toFirestoreCaseDoc(uid, { ...c, id }, remoteCasesRef.current.get(id)?.createdAt);
      batch.set(docRef, payload);
      remoteCasesRef.current.set(id, { fp: caseFingerprint(c), createdAt: payload.createdAt });
    });
    const wsRef = doc(db, 'userWorkspaces', uid);
    const wsPayload = toFirestoreWorkspaceDoc(uid, localShifts, localMask, workspaceCreatedAtRef.current);
    batch.set(wsRef, wsPayload);
    workspaceCreatedAtRef.current = wsPayload.createdAt;
    remoteWorkspaceFpRef.current = workspaceFingerprint(localShifts, localMask);
    await batch.commit();
    setLastSyncedAt(new Date());
    setSyncStatus('synced');
  }, []);

  useEffect(() => {
    let unsubCases = null;
    let unsubWs = null;

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      unsubCases?.();
      unsubWs?.();
      unsubCases = null;
      unsubWs = null;
      remoteCasesRef.current = new Map();
      remoteWorkspaceFpRef.current = null;
      workspaceCreatedAtRef.current = null;
      readyRef.current = { cases: false, workspace: false, hydrated: false };
      setUser(nextUser);

      if (!nextUser) {
        setSyncStatus('local');
        setLastSyncedAt(null);
        return;
      }

      setSyncStatus('connecting');
      const uid = nextUser.uid;
      let latestCloudCases = null;
      let workspaceExists = false;

      const finishInitialBootstrapIfReady = async () => {
        if (!readyRef.current.cases || !readyRef.current.workspace || readyRef.current.hydrated) return;
        readyRef.current.hydrated = true;
        if (!workspaceExists && (!latestCloudCases || latestCloudCases.length === 0)) {
          try {
            setSyncStatus('syncing');
            await pushAllLocalToCloud(uid);
            showToast('เปิด Cloud Sync สำเร็จ — อัปโหลดเคสและตารางเวรขึ้นคลาวด์แล้ว');
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, `userWorkspaces/${uid}`);
            setSyncStatus('error');
          }
        } else {
          setSyncStatus('synced');
          setLastSyncedAt(new Date());
        }
      };

      const casesQ = query(collection(db, 'wardCases'), where('ownerId', '==', uid));
      unsubCases = onSnapshot(
        casesQ,
        (snap) => {
          const nextMap = new Map();
          const parsed = [];
          snap.forEach((docSnap) => {
            const data = docSnap.data();
            const item = fromFirestoreCaseDoc(data);
            nextMap.set(item.id, { fp: caseFingerprint(item), createdAt: data.createdAt });
            parsed.push(item);
          });
          parsed.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
          latestCloudCases = parsed;
          remoteCasesRef.current = nextMap;

          const rolled = rolloverCasesToToday(parsed);
          if (snap.size > 0 || readyRef.current.hydrated) {
            if (!rolled.changed) applyingRemoteRef.current = true;
            setCases(rolled.cases);
            if (!rolled.changed) setTimeout(() => { applyingRemoteRef.current = false; }, 0);
            setLastSyncedAt(new Date());
            setSyncStatus(snap.metadata.hasPendingWrites ? 'syncing' : 'synced');
          }
          readyRef.current.cases = true;
          finishInitialBootstrapIfReady();
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, 'wardCases');
          setSyncStatus('error');
        }
      );

      unsubWs = onSnapshot(
        doc(db, 'userWorkspaces', uid),
        (docSnap) => {
          workspaceExists = docSnap.exists();
          if (docSnap.exists()) {
            const data = docSnap.data();
            workspaceCreatedAtRef.current = data.createdAt || null;
            const nextShifts = data.shifts || {};
            const nextMask = typeof data.privacyMask === 'boolean' ? data.privacyMask : true;
            remoteWorkspaceFpRef.current = workspaceFingerprint(nextShifts, nextMask);
            applyingRemoteRef.current = true;
            setShifts(nextShifts);
            setPrivacyMask(nextMask);
            setTimeout(() => { applyingRemoteRef.current = false; }, 0);
            setLastSyncedAt(new Date());
            setSyncStatus(docSnap.metadata.hasPendingWrites ? 'syncing' : 'synced');
          }
          readyRef.current.workspace = true;
          finishInitialBootstrapIfReady();
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, `userWorkspaces/${uid}`);
          setSyncStatus('error');
        }
      );
    });

    return () => {
      unsubCases?.();
      unsubWs?.();
      unsubAuth();
    };
  }, [pushAllLocalToCloud, setCases, setShifts, setPrivacyMask, showToast]);

  // Sync local case mutations -> Firestore (per-case doc diff for conflict-free PC <-> mobile editing)
  useEffect(() => {
    if (!user || !readyRef.current.hydrated || applyingRemoteRef.current) return;
    const uid = user.uid;
    const timer = setTimeout(async () => {
      try {
        const batch = writeBatch(db);
        let ops = 0;
        const currentIds = new Set();

        cases.forEach((c) => {
          const id = sanitizeCaseId(c.id);
          currentIds.add(id);
          const fp = caseFingerprint(c);
          const existing = remoteCasesRef.current.get(id);
          if (!existing || existing.fp !== fp) {
            const payload = toFirestoreCaseDoc(uid, { ...c, id }, existing?.createdAt);
            batch.set(doc(db, 'wardCases', buildCaseDocId(uid, id)), payload);
            remoteCasesRef.current.set(id, { fp, createdAt: payload.createdAt });
            ops += 1;
          }
        });

        Array.from(remoteCasesRef.current.keys()).forEach((oldId) => {
          if (!currentIds.has(oldId)) {
            batch.delete(doc(db, 'wardCases', buildCaseDocId(uid, oldId)));
            remoteCasesRef.current.delete(oldId);
            ops += 1;
          }
        });

        if (ops > 0) {
          setSyncStatus('syncing');
          await batch.commit();
          setLastSyncedAt(new Date());
          setSyncStatus('synced');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'wardCases');
        setSyncStatus('error');
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [cases, user]);

  // Sync local shift roster & privacy mask -> Firestore
  useEffect(() => {
    if (!user || !readyRef.current.hydrated || applyingRemoteRef.current) return;
    const fp = workspaceFingerprint(shifts, privacyMask);
    if (fp === remoteWorkspaceFpRef.current) return;
    const uid = user.uid;
    const timer = setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        const payload = toFirestoreWorkspaceDoc(uid, shifts, privacyMask, workspaceCreatedAtRef.current);
        await setDoc(doc(db, 'userWorkspaces', uid), payload);
        workspaceCreatedAtRef.current = payload.createdAt;
        remoteWorkspaceFpRef.current = fp;
        setLastSyncedAt(new Date());
        setSyncStatus('synced');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `userWorkspaces/${uid}`);
        setSyncStatus('error');
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [shifts, privacyMask, user]);

  const handleSignIn = useCallback(async () => {
    const res = await signInWithGoogle();
    if (res?.needsStandaloneBrowser) {
      setNeedsStandaloneBrowser(true);
      showToast('กรุณาเปิดลิงก์ในเบราว์เซอร์ปกติเพื่อเข้าสู่ระบบ Google Sync', 'error');
      return;
    }
    if (res?.error) {
      showToast(`เข้าสู่ระบบไม่สำเร็จ (${res.errorCode || 'unknown'})`, 'error');
      return;
    }
    if (res?.user) {
      setNeedsStandaloneBrowser(false);
      showToast(`เชื่อมต่อ Cloud Sync แล้ว (${res.user.email})`);
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    await signOutGoogle();
    showToast('ออกจากระบบ Cloud Sync แล้ว (ใช้งานแบบ Local ในเครื่องต่อได้)', 'info');
  }, [showToast]);

  return { user, syncStatus, lastSyncedAt, needsStandaloneBrowser, handleSignIn, handleSignOut };
}
