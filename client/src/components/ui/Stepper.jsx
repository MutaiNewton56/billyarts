export default function Stepper({ value, onChange, min = 1, max = 10, label }) {
  const set = (v) => onChange(Math.max(min, Math.min(max, v)));
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Fewer" onClick={() => set(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="More" onClick={() => set(value + 1)}>+</button>
    </div>
  );
}
