import { useState, useEffect, useCallback } from 'react';

export const STORAGE_PREFIX = 'extern_desk_';

export const STORAGE_KEYS = {
  CASES: `${STORAGE_PREFIX}cases`,
  DRUGS: `${STORAGE_PREFIX}drugs`,
  LOGS: `${STORAGE_PREFIX}logs`,
  REFLECTION: `${STORAGE_PREFIX}reflection`,
  PRIVACY_MASK: `${STORAGE_PREFIX}privacy_mask`,
  SHIFTS: `${STORAGE_PREFIX}shifts`,
};

const SYNC_EVENT = 'extern-desk-storage-sync';

function readStoredValue(key, initialValue) {
  if (typeof window === 'undefined') return initialValue;
  try {
    const raw = window.localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : initialValue;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() =>
    readStoredValue(key, initialValue)
  );

  const setValue = useCallback(
    (value) => {
      setStoredValue((prev) => {
        const nextValue = typeof value === 'function' ? value(prev) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        } catch (err) {
          console.error(`Failed saving localStorage key "${key}":`, err);
        }
        return nextValue;
      });
    },
    [key]
  );

  useEffect(() => {
    const handleSync = () => {
      setStoredValue(readStoredValue(key, initialValue));
    };
    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [key, initialValue]);

  return [storedValue, setValue];
}

export function exportAllStorageData() {
  const payload = {
    app: 'extern-desk',
    schema_version: 1,
    exported_at: new Date().toISOString(),
    data: {},
  };

  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        payload.data[key] = JSON.parse(raw);
      }
    } catch {
      // Skip malformed entry during backup
    }
  });

  return payload;
}

export function importAllStorageData(rawInput) {
  const parsed = typeof rawInput === 'string' ? JSON.parse(rawInput) : rawInput;
  if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
    throw new Error('รูปแบบไฟล์ Backup ไม่ถูกต้อง (ไม่พบโครงสร้าง data)');
  }

  const allowedKeys = new Set(Object.values(STORAGE_KEYS));
  let restoredCount = 0;

  Object.entries(parsed.data).forEach(([key, value]) => {
    if (allowedKeys.has(key)) {
      window.localStorage.setItem(key, JSON.stringify(value));
      restoredCount += 1;
    }
  });

  if (restoredCount === 0) {
    throw new Error('ไม่พบข้อมูล Extern Desk ที่สามารถกู้คืนได้ในไฟล์นี้');
  }

  window.dispatchEvent(new Event(SYNC_EVENT));
  return restoredCount;
}
