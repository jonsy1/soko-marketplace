'use client';

import { useEffect } from 'react';

const KEY = 'soko-ref';
const DAYS = 30;
const CODE_RE = /^[A-Za-z0-9]{3,32}$/;

// Returns the saved referral code if it is still valid (not older than 30 days).
export function getStoredRefCode(): string | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data.code !== 'string' || typeof data.exp !== 'number') return null;
    if (Date.now() > data.exp || !CODE_RE.test(data.code)) {
      window.localStorage.removeItem(KEY);
      return null;
    }
    return data.code;
  } catch {
    return null;
  }
}

// Saves ?ref=CODE from the address bar for 30 days. Renders nothing.
export default function RefCapture() {
  useEffect(() => {
    try {
      const code = new URLSearchParams(window.location.search).get('ref');
      if (code && CODE_RE.test(code.trim())) {
        window.localStorage.setItem(
          KEY,
          JSON.stringify({
            code: code.trim().toUpperCase(),
            exp: Date.now() + DAYS * 24 * 60 * 60 * 1000,
          })
        );
      }
    } catch {}
  }, []);

  return null;
}