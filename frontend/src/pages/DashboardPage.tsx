import React, { useEffect, useState } from 'react';
import { Form, Stats, NavPage } from '../types';
import { getStats } from '../api/forms';
import styles from './Page.module.css';

interface Props {
  forms:    Form[];
  onNav:    (p: NavPage) => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function DashboardPage({ forms, onNav, onSelect, onDelete }: Props) {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => { getStats().then(setStats); }, [forms]);

  const cards = stats ? [
    { label: 'Total Forms',       value: stats.total_forms,       color: 'var(--accent)' },
    { label: 'Published',         value: stats.published_forms,   color: 'var(--green)'  },
    { label: 'Drafts',            value: stats.draft_forms,       color: 'var(--yellow)' },
    { label: 'Total Submissions', value: stats.total_submissions, color: 'var(--blue)'   },
  ] : [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.sub}>Manage your forms and responses</p>
        </div>
        <button className={styles.addBtn} onClick={() => onNav('builder')}>＋ New Form</button>
      </div>

      {stats && (
        <div className={styles.statsGrid}>
          {cards.map(c => (
            <div className={styles.statCard} key={c.label}>
              <div className={styles.statVal} style={{ color: c.color }}>{c.value}</div>
              <div className={styles.statLabel}>{c.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className={styles.sectionTitle}>Your Forms</div>

      {forms.length === 0 ? (
        <div className={styles.empty}>
          No forms yet.{' '}
          <button className={styles.link} onClick={() => onNav('builder')}>Create your first form →</button>
        </div>
      ) : (
        <div className={styles.formGrid}>
          {forms.map(f => (
            <div className={styles.formCard} key={f.id}>
              <div className={styles.fcTop}>
                <div className={styles.fcTitle}>{f.title}</div>
                <div className={`${styles.badge} ${f.published ? styles.pub : styles.draft}`}>
                  {f.published ? 'Published' : 'Draft'}
                </div>
              </div>
              {f.description && <div className={styles.fcDesc}>{f.description}</div>}
              <div className={styles.fcMeta}>
                {f.fields.length} field{f.fields.length !== 1 ? 's' : ''} · {f.submission_count ?? 0} submission{(f.submission_count ?? 0) !== 1 ? 's' : ''}
              </div>
              <div className={styles.fcActions}>
                <button className={styles.editBtn} onClick={() => { onSelect(f.id); onNav('builder'); }}>✎ Edit</button>
                <button className={styles.subsBtn} onClick={() => { onSelect(f.id); onNav('submissions'); }}>📬 Responses</button>
                <button className={styles.delBtn} onClick={() => onDelete(f.id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
