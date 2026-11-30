import { useEffect, useRef, useState } from 'react';

export default function SuccessDialog({ title, children, reference, actions }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const t = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(t);
  }, []);
  useEffect(() => {
    if (open) ref.current?.querySelector('.btn')?.focus();
  }, [open]);
  return (
    <div className={`success ${open ? 'is-open' : ''}`} role="dialog" aria-modal="true" ref={ref}>
      <div className="success-card">
        <div className="seal">✓</div>
        <h2>{title}</h2>
        <div className="success-body">{children}</div>
        {reference && <div className="ref">Ref · {reference}</div>}
        <div className="actions">{actions}</div>
      </div>
    </div>
  );
}
