import React, { useState, useEffect } from 'react';
import AIPromptBar from '../components/AIPromptBar';
import FieldCard from '../components/FieldCard';
import FormPreview from '../components/FormPreview';
import { Form, FormField, FieldType } from '../types';
import { generateFields, submitForm } from '../api/forms';
import styles from './Page.module.css';
import bStyles from './BuilderPage.module.css';

const newField = (): FormField => ({
  id:          `f_${Date.now()}`,
  type:        'text' as FieldType,
  label:       'New Field',
  placeholder: '',
  required:    false,
  helpText:    '',
  options:     null,
});

interface Props {
  form:   Form | null;
  onSave: (fields: FormField[], title: string, desc: string) => Promise<void>;
  onNew:  () => void;
}

export default function BuilderPage({ form, onSave, onNew }: Props) {
  const [fields,  setFields]  = useState<FormField[]>(form?.fields ?? []);
  const [title,   setTitle]   = useState(form?.title ?? 'Untitled Form');
  const [desc,    setDesc]    = useState(form?.description ?? '');
  const [aiLoad,  setAiLoad]  = useState(false);
  const [aiErr,   setAiErr]   = useState('');
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [tab,     setTab]     = useState<'build' | 'preview'>('build');
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);

  useEffect(() => {
    setFields(form?.fields ?? []);
    setTitle(form?.title ?? 'Untitled Form');
    setDesc(form?.description ?? '');
  }, [form?.id]);

  const handleGenerate = async (prompt: string, apiKey: string) => {
    setAiLoad(true); setAiErr('');
    try {
      const r = await generateFields(prompt, apiKey);
      setFields(prev => [...prev, ...r.fields]);
    } catch (e: any) {
      setAiErr(e?.response?.data?.detail ?? 'AI generation failed. Check your API key and try again.');
    } finally {
      setAiLoad(false);
    }
  };

  const handleDrop = () => {
    if (dragIdx === null || overIdx === null || dragIdx === overIdx) return;
    const arr = [...fields];
    const [item] = arr.splice(dragIdx, 1);
    arr.splice(overIdx, 0, item);
    setFields(arr);
    setDragIdx(null); setOverIdx(null);
  };

  const save = async () => {
    setSaving(true);
    try {
      await onSave(fields, title, desc);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const previewForm: Form = {
    id: form?.id ?? 'preview',
    title, description: desc, fields,
    published: false, created_at: '', updated_at: '',
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={bStyles.titleBlock}>
          <input
            className={bStyles.titleInput}
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Form title…"
          />
          <input
            className={bStyles.descInput}
            value={desc}
            onChange={e => setDesc(e.target.value)}
            placeholder="Short description (optional)"
          />
        </div>
        <div className={bStyles.headerRight}>
          <button className={bStyles.newBtn} onClick={onNew}>＋ New Form</button>
          <button className={styles.addBtn} onClick={save} disabled={saving}>
            {saving ? 'Saving…' : saved ? '✓ Saved!' : '💾 Save'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className={bStyles.tabs}>
        <button className={`${bStyles.tab} ${tab === 'build'   ? bStyles.active : ''}`} onClick={() => setTab('build')}>🔧 Build</button>
        <button className={`${bStyles.tab} ${tab === 'preview' ? bStyles.active : ''}`} onClick={() => setTab('preview')}>👁 Preview</button>
      </div>

      {/* Build tab */}
      {tab === 'build' && (
        <div className={bStyles.buildArea}>
          <div className={bStyles.leftCol}>
            <AIPromptBar onGenerate={handleGenerate} loading={aiLoad} />
            {aiErr && <div className={bStyles.aiErr}>{aiErr}</div>}

            <div className={bStyles.fieldsHeader}>
              <span className={bStyles.fieldCount}>{fields.length} field{fields.length !== 1 ? 's' : ''}</span>
              <button className={bStyles.addFieldBtn} onClick={() => setFields(p => [...p, newField()])}>
                ＋ Add Field
              </button>
            </div>

            {fields.length === 0 && (
              <div className={bStyles.emptyFields}>
                <div className={bStyles.emptyIcon}>✨</div>
                <div>Use AI above or click <strong>+ Add Field</strong> to start building</div>
              </div>
            )}

            {fields.map((f, i) => (
              <FieldCard
                key={f.id}
                field={f}
                index={i}
                onChange={updated => setFields(p => p.map((x, idx) => idx === i ? updated : x))}
                onDelete={() => setFields(p => p.filter((_, idx) => idx !== i))}
                onDragStart={setDragIdx}
                onDragOver={setOverIdx}
                onDrop={handleDrop}
                dragging={dragIdx === i}
                dragOver={overIdx === i}
              />
            ))}
          </div>
        </div>
      )}

      {/* Preview tab */}
      {tab === 'preview' && (
        <div style={{ maxWidth: 640 }}>
          <FormPreview
            form={previewForm}
            onSubmit={async (data) => {
              if (form?.id) await submitForm(form.id, data);
            }}
          />
        </div>
      )}
    </div>
  );
}
