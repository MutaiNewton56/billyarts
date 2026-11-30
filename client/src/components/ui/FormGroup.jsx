// Label + content + error message, with the red "invalid" state.
export default function FormGroup({ label, optional, htmlFor, error, children, id }) {
  const Label = htmlFor ? 'label' : 'span';
  return (
    <div className={`group ${error ? 'is-invalid' : ''}`} id={id}>
      {label && (
        <Label className="label" htmlFor={htmlFor}>
          {label} {optional && <span className="opt">{optional === true ? 'optional' : optional}</span>}
        </Label>
      )}
      {children}
      {error && <p className="error" style={{ display: 'block' }}>{error}</p>}
    </div>
  );
}

export function Fieldset({ n, title, sub, children }) {
  return (
    <fieldset className="fieldset">
      <legend>
        <div className="fs-head">
          <span className="n">{n}</span>
          <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
        </div>
      </legend>
      <div className="fs-body">{children}</div>
    </fieldset>
  );
}

export function Input({ id, ...props }) {
  return (
    <div className="field">
      <input className="input" id={id} name={id} {...props} />
      <span className="bar" />
    </div>
  );
}

export function Select({ id, options, placeholder, ...props }) {
  return (
    <div className="field">
      <select className="select" id={id} name={id} {...props}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      <span className="bar" />
    </div>
  );
}
