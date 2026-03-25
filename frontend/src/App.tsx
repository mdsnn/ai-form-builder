import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import BuilderPage from './pages/BuilderPage';
import SubmissionsPage from './pages/SubmissionsPage';
import { useForms } from './hooks/useForms';
import { NavPage, FormField } from './types';
import styles from './App.module.css';

export default function App() {
  const [page,       setPage]       = useState<NavPage>('dashboard');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { forms, create, update, remove } = useForms();
  const selected = forms.find(f => f.id === selectedId) ?? null;

  const handleNew = async () => {
    const f = await create({ title: 'Untitled Form', description: '', fields: [] });
    setSelectedId(f.id);
    setPage('builder');
  };

  const handleSave = async (fields: FormField[], title: string, desc: string) => {
    if (!selectedId) {
      const f = await create({ title, description: desc, fields });
      setSelectedId(f.id);
    } else {
      await update(selectedId, { title, description: desc, fields });
    }
  };

  const handleSelectForm = (id: string) => {
    setSelectedId(id);
  };

  return (
    <div className={styles.layout}>
      <Sidebar page={page} onNav={setPage} />
      <main className={styles.main}>
        {page === 'dashboard' && (
          <DashboardPage
            forms={forms}
            onNav={setPage}
            onSelect={id => { setSelectedId(id); }}
            onDelete={remove}
          />
        )}
        {page === 'builder' && (
          <BuilderPage
            form={selected}
            onSave={handleSave}
            onNew={handleNew}
          />
        )}
        {page === 'submissions' && (
          <SubmissionsPage
            form={selected}
            forms={forms}
            onSelectForm={handleSelectForm}
          />
        )}
      </main>
    </div>
  );
}
