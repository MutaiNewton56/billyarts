// A set of radio or checkbox "cards". `render(item)` customises the card contents.
export default function Choices({ name, items, value, onChange, multiple = false, small = false, render, className = '' }) {
  const valueOf = (it) => (typeof it === 'string' ? it : it.value);
  const checked = (v) => (multiple ? (value || []).includes(v) : String(value ?? '') === String(v));
  const toggle = (v) => {
    if (!multiple) return onChange(v);
    const set = new Set(value || []);
    set.has(v) ? set.delete(v) : set.add(v);
    onChange([...set]);
  };
  return (
    <div className={`choices ${small ? 'choices--sm' : ''} ${className}`}>
      {items.map((it) => {
        const v = valueOf(it);
        return (
          <label className="choice" key={String(v)}>
            <input type={multiple ? 'checkbox' : 'radio'} name={name} value={v} checked={checked(v)} onChange={() => toggle(v)} />
            <span className="card">
              {render ? render(it) : typeof it === 'string' ? (
                <span className="t">{it}</span>
              ) : (
                <>
                  <span className="t">{it.label}</span>
                  {it.sub && <span className="s">{it.sub}</span>}
                </>
              )}
            </span>
          </label>
        );
      })}
    </div>
  );
}
