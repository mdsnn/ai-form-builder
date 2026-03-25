import React, { useEffect, useState } from 'react';
import { Form, Submission } from '../types';
import { getSubmissions, deleteSubmission } from '../api/forms';
import styles from './Page.module.css';
import sStyles from './SubmissionsPage.module.css';

interface Props {
  form:         Form | null;
  forms:        Form[];
  onSelectForm: (id: string) => void;
}

export default function SubmissionsPage({ form, forms, onSelectForm }: Props) {
  const [subs,    setSubs]    = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!form) return;
    setLoading(true);
    getSubmissions(form.id).then(setSubs).finally(() => setLoading(false));
  }, [form?.id]);

  const del = async (subId: string) => {
    if (!form) return;
    await deleteSubmission(form.id, subId);
    setSubs(prev => prev.filter(s => s.id !== subId));
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Submissions</h1>
          {form && <p className={styles.sub}>{form.title} · {subs.length} response{subs.length !== 1 ? 's' : ''}</p>}
        </div>
      </div>

      {/* Form picker */}
      <div className={sStyles.picker}>
        <select
          value={form?.id ?? ''}
          onChange={e => onSelectForm(e.target.value)}
          className={sStyles.select}
        >
          <option value="">Select a form…</option>
          {forms.map(f => (
            <option key={f.id} value={f.id}>
              {f.title} ({f.submission_count ?? 0} response{(f.submission_count ?? 0) !== 1 ? 's' : ''})
            </option>
          ))}
        </select>
      </div>

      {!form && (
        <div className={styles.empty}>Select a form above to view its submissions.</div>
      )}
      {form && loading && (
        <div className={styles.empty}>Loading responses…</div>
      )}
      {form && !loading && subs.length === 0 && (
        <div className={styles.empty}>
          No submissions yet for <strong>{form.title}</strong>.<br />
          Share the form link to start collecting responses.
        </div>
      )}

      {form && !loading && subs.length > 0 && (
        <div className={sStyles.list}>
          {subs.map((s, idx) => (
            <div key={s.id} className={sStyles.card}>
              <div className={sStyles.cardHeader}>
                <div className={sStyles.subNum}>#{subs.length - idx}</div>
                <div className={sStyles.ts}>{new Date(s.submitted_at).toLocaleString()}</div>
                <button className={sStyles.delBtn} onClick={() => del(s.id)} title="Delete">✕</button>
              </div>
              <div className={sStyles.dataGrid}>
                {Object.entries(s.data).map(([k, v]) => (
                  <div key={k} className={sStyles.dataRow}>
                    <div className={sStyles.dataKey}>{k}</div>
                    <div className={sStyles.dataVal}>{String(v ?? '—')}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
