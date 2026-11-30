export default function Toggle({ title, sub, checked, onChange, name }) {
  return (
    <label className="toggle">
      <span>
        <span className="t">{title}</span>
        {sub && (<><br /><span className="s">{sub}</span></>)}
      </span>
      <input type="checkbox" name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}
