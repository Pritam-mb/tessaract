import { useEffect, useState } from 'react';
const key = 'tesseract-mission-shortlist';
let memory = [];
function read() {
  try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value.filter(x => typeof x === 'string') : []; }
  catch { return memory; }
}
export function useShortlist() {
  const [saved, setSaved] = useState(read);
  useEffect(() => {
    const update = () => setSaved(read());
    window.addEventListener('mission-update', update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener('mission-update', update); window.removeEventListener('storage', update); };
  }, []);
  const toggle = name => {
    const current = read();
    const next = current.includes(name) ? current.filter(x => x !== name) : [...current, name];
    memory = next;
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep this session usable when storage is disabled. */ }
    setSaved(next);
    window.dispatchEvent(new Event('mission-update'));
  };
  return { saved, toggle };
}
