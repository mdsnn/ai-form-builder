import React from 'react';
import { NavPage } from '../types';
import styles from './Sidebar.module.css';

interface Props { page: NavPage; onNav: (p: NavPage) => void; }

const NAV: { id: NavPage; icon: string; label: string }[] = [
  { id: 'dashboard',   icon: '▦',  label: 'Dashboard'   },
  { id: 'builder',     icon: '🔧', label: 'Form Builder' },
  { id: 'submissions', icon: '📬', label: 'Submissions'  },
];

export default function Sidebar({ page, onNav }: Props) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>Form<span>AI</span></div>
      <div className={styles.navLabel}>Menu</div>
      {NAV.map(({ id, icon, label }) => (
        <button
          key={id}
          className={`${styles.item} ${page === id ? styles.active : ''}`}
          onClick={() => onNav(id)}
        >
          <span className={styles.icon}>{icon}</span>{label}
        </button>
      ))}
      <div className={styles.spacer} />
      <div className={styles.footer}>
        <strong>FormAI Builder</strong>
        FastAPI + Claude AI
      </div>
    </aside>
  );
}
