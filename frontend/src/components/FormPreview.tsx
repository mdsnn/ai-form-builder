import React, { useState } from 'react';
import { Form, FormField } from '../types';
import styles from './FormPreview.module.css';

interface Props {
  form:     Form;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
}

function FieldInput({ field, value, onChange }: {
  field:    FormField;
  value:    unknown;
  onChange: (v: unknown) => void;
}) {
  const cls = styles.input;

  switch (field.type) {
    case 'textarea':
      return <textarea className={cls} value={String(value ?? '')} onChange={e => onChange(e.target.value)}
        placeholder={field.placeholder} rows={3} />;

    case 'select':
      return (
        <select className={cls} value={String(value ?? '')} onChange={e => onChange(e.target.value)}>
          <option value="">Select…</option>
          {(field.options ?? []).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );

    case 'radio':
      return (
        <div className={styles.radioGroup}>
          {(field.options ?? []).map(o => (
            <label key={o.value} className={styles.radioLabel}>
              <input type="radio" name={field.id} value={o.value}
                checked={value === o.value} onChange={() => onChange(o.value)} />
              {o.label}
            </label>
          ))}
        </div>
      );

    case 'checkbox':
      return (
        <label className={styles.checkboxLabel}>
          <input type="checkbox" checked={Boolean(value)} onChange={e => onChange(e.target.checked)} />
          {field.placeholder || field.label}
        </label>
      );

    case 'date':
      return <input className={cls} type="date" value={String(value ?? '')} onChange={e => onChange(e.target.value)} />;

    case 'number':
      return <input className={cls} type="number" value={String(value ?? '')} onChange={e => onChange(e.target.value)}
        placeholder={field.placeholder} />;

    case 'email':
      return <input className={cls} type="email" value={String(value ?? '')} onChange={e => onChange(e.target.value)}
        placeholder={field.placeholder} />;

    case 'phone':
      return <input className={cls} type="tel" value={String(value ?? '')} onChange={e => onChange(e.target.value)}
        placeholder={field.placeholder} />;

    default:
      return <input className={cls} type="text" value={String(value ?? '')} onChange={e => onChange(e.target.value)}
        placeholder={field.placeholder} />;
  }
}

export default function FormPreview({ form, onSubmit }: Props) {
  const [values,    setValues]    = useState<Record<string, unknown>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting,setSubmitting]= useState(false);
  const [errors,    setErrors]    = useState<Record<string, string>>({});

  const setValue = (id: string, val: unknown) => {
    setValues(prev => ({ ...prev, [id]: val }));
    if (errors[id]) setErrors(prev => { const e = { ...prev }; delete e[id]; return e; });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    form.fields.forEach(f => {
      if (f.required) {
        const v = values[f.id];
        if (v === undefined || v === '' || v === null || v === false) {
          errs[f.id] = `${f.label} is required`;
        }
      }
    });
    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await onSubmit(values);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className={styles.success}>
        <div className={styles.successIcon}>🎉</div>
        <div className={styles.successTitle}>Response submitted!</div>
        <div className={styles.successSub}>Thank you for filling out this form.</div>
        <button className={styles.resetBtn} onClick={() => { setSubmitted(false); setValues({}); }}>
          Submit another response
        </button>
      </div>
    );
  }

  return (
    <div className={styles.preview}>
      <div className={styles.formTitle}>{form.title}</div>
      {form.description && <div className={styles.formDesc}>{form.description}</div>}

      {form.fields.length === 0 && (
        <div className={styles.empty}>No fields yet — add some in the builder.</div>
      )}

      {form.fields.map(field => (
        <div key={field.id} className={styles.fieldWrap}>
          <label className={styles.fieldLabel}>
            {field.label}
            {field.required && <span className={styles.req}> *</span>}
          </label>
          {field.helpText && <div className={styles.help}>{field.helpText}</div>}
          <FieldInput field={field} value={values[field.id]} onChange={v => setValue(field.id, v)} />
          {errors[field.id] && <div className={styles.err}>{errors[field.id]}</div>}
        </div>
      ))}

      {form.fields.length > 0 && (
        <button className={styles.submitBtn} onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit →'}
        </button>
      )}
    </div>
  );
}
