import { supabase } from './supabaseClient';

const API_BASE = import.meta.env.VITE_API_BASE_URL?.trim() || '';

export async function callEmailApi(body) {
  const headers = { 'Content-Type': 'application/json' };
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const resp = await fetch(`${API_BASE}/api/email`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || data?.error) {
    const err = new Error(data?.error || `Backend error (${resp.status})`);
    err.status = resp.status;
    err.data = data;
    throw err;
  }
  return data;
}
