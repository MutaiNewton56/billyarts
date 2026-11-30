// Keeps a form's values in localStorage so a long brief survives a refresh.
import { useEffect, useState } from 'react';
import { load, save, remove } from '../utils/storage.js';

export function useDraft(key, initial) {
  const [values, setValues] = useState(() => ({ ...initial, ...load(key, {}) }));
  useEffect(() => save(key, values), [key, values]);
  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }));
  const clear = () => {
    remove(key);
    setValues(initial);
  };
  return [values, set, clear, setValues];
}
