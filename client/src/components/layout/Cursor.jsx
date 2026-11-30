// The yellow cursor that grows into "View" over gallery images (desktop only).
import { useEffect, useRef } from 'react';

export default function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const c = ref.current;
    let x = 0, y = 0, cx = 0, cy = 0, raf;
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      c.style.opacity = '1';
      c.classList.toggle('is-view', Boolean(e.target.closest?.('[data-cursor="view"]')));
    };
    const leave = () => (c.style.opacity = '0');
    const tick = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      c.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', move);
    document.addEventListener('mouseleave', leave);
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseleave', leave);
    };
  }, []);
  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <span>View</span>
    </div>
  );
}
