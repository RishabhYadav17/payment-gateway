import type { InputHTMLAttributes, ReactNode } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string; label: string; error?: string; adornment?: ReactNode;
}

export function FormField({ id, label, error, adornment, ...rest }: Props) {
  const errId = `${id}-error`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="control">
        <input id={id} aria-invalid={!!error} aria-describedby={error ? errId : undefined} className={error ? 'invalid' : ''} {...rest} />
        {adornment}
      </div>
      <p id={errId} className="error" role={error ? 'alert' : undefined}>{error}</p>
    </div>
  );
}
