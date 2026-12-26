import { useCallback } from 'react';
import { profile } from '../data/profile';
import { useToast } from './useToast';

// Clipboard API where allowed; a hidden textarea + execCommand otherwise.
export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    // Permission denied or insecure context: fall through to the legacy path.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand?.('copy') ?? false;
    area.remove();
    return ok;
  } catch (error) {
    return false;
  }
}

/** Copies the contact email and confirms with a toast (or says what to do instead). */
export function useCopyEmail() {
  const { showToast } = useToast();
  return useCallback(async () => {
    const ok = await copyText(profile.email);
    showToast(ok ? `Copied ${profile.email}` : `Couldn’t copy. The address is ${profile.email}`);
    return ok;
  }, [showToast]);
}
