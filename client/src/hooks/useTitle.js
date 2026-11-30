import { useEffect } from 'react';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — billyarts` : 'billyarts — Realism Art & Photography by Billy Rotich, Nairobi';
  }, [title]);
}
