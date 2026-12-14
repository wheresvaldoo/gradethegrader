'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureGuest } from './guest';

/**
 * For forms that post as a guest. Opening the form quietly sets up the guest session.
 * If that didn't work (the quick check was cancelled, the network blipped), submitting tries
 * again first, then sends the form. Pass `guard` as the form's onSubmit.
 */
export function useGuest() {
  const [guestError, setGuestError] = useState<string | null>(null);
  const ready = useRef(false);

  useEffect(() => {
    ensureGuest().then((err) => {
      ready.current = !err;
      setGuestError(err);
    });
  }, []);

  const guard = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    if (ready.current) return;
    e.preventDefault();
    const form = e.currentTarget;
    ensureGuest().then((err) => {
      ready.current = !err;
      setGuestError(err);
      if (!err) form.requestSubmit();
    });
  }, []);

  return { guestError, guard };
}
