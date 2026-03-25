import React, { useState } from 'react';
import { FormField, FieldType, FieldOption } from '../types';
import styles from './FieldCard.module.css';

const TYPE_ICONS: Record<FieldType, string> = {
  text:     '𝐓',  email:    '✉',  number:   '#',
  textarea: '☰',  select:   '▾',  radio:    '◉',
  checkbox: '☑',  date:     '📅', phone:    '📞',
};

const FIELD_TYPES: FieldType[] = ['text','email','phone','number','textarea','select','radio','checkbox','date'];

interface Props {
  field:    FormField;
  index:    number;
  onChange: (f: FormField) => void;
  onDelete: () => void;
  onDragStart: (i: number) => void;
  onDragOver:  (i: number) => void;
  onDrop:      () => void;
  dragging:    boolean;
  dragOver:    boolean;
}

export default function FieldCard({
  field, index, onChange, onDelete,
  onDragStart, onDragOver, onDrop, dragging, dragOver,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  const update = (patch: Partial<FormField>) => onChange({ ...field, ...patch });

  const addOption = () => {
    const opts = field.options ?? [];
    update({ options: [...opts, { label: `Option ${opts.length + 1}`, value: `option_${opts.length + 1}` }] });
  };

  const updateOption = (i: number, patch: Partial<FieldOption>) => {
    const opts = (field.options ?? []).map((o, idx) => idx === i ? { ...o, ...patch } : o);
    update({ options: opts });
  };

  const removeOption = (i: number) => {
    update({ options: (field.options ?? []).filter((_, idx) => idx !== i) });
  };

  const hasOptions = field.type === 'select' || field.type === 'radio';

  return (
    <div
      className={`${styles.card} ${dragging ? styles.dragging : ''} ${dragOver ? styles.dragOver : ''}`}
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={e => { e.preventDefault(); onDragOver(index); }}
      onDrop={onDrop}
    >
      {/* Card header */}
      <div className={styles.header} onClick={() => setExpanded(v => !v)}>
        <div className={styles.drag}>⠿</div>
        <div className={styles.typeIcon}>{TYPE_ICONS[field.type]}</div>
        <div className={styles.info}>
          <div className={styles.label}>{field.label || <span className={styles.placeholder}>Untitled field</span>}</div>
          <div className={styles.meta}>{field.type}{field.required ? ' · required' : ''}</div>
        </div>
        <div className={styles.chevron}>{expanded ? '▲' : '▼'}</div>
        <button className={styles.delBtn} onClick={e => { e.stopPropagation(); onDelete(); }}>✕</button>
      </div>

      {/* Edit panel */}
      {expanded && (
        <div className={styles.edit}>
          <div className={styles.row2}>
            <div className={styles.field}>
              <label>Label</label>
              <input value={field.label} onChange={e => update({ label: e.target.value })} placeholder="Field label" />
            </div>
            <div className={styles.field}>
              <label>Type</label>
              <select value={field.type} onChange={e => update({ type: e.target.value as FieldType })}>
                {FIELD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <label>Placeholder</label>
              <input value={field.placeholder} onChange={e => update({ placeholder: e.target.value })} placeholder="Placeholder text" />
            </div>
            <div className={styles.field}>
              <label>Help text</label>
              <input value={field.helpText} onChange={e => update({ helpText: e.target.value })} placeholder="Optional help text" />
            </div>
          </div>

          <label className={styles.checkLabel}>
            <input type="checkbox" checked={field.required} onChange={e => update({ required: e.target.checked })} />
            Required field
          </label>

          {hasOptions && (
            <div className={styles.options}>
              <div className={styles.optLabel}>Options</div>
              {(field.options ?? []).map((opt, i) => (
                <div key={i} className={styles.optRow}>
                  <input
                    value={opt.label}
                    onChange={e => updateOption(i, { label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                    placeholder={`Option ${i + 1}`}
                    className={styles.optInput}
                  />
                  <button className={styles.optDel} onClick={() => removeOption(i)}>✕</button>
                </div>
              ))}
              <button className={styles.addOptBtn} onClick={addOption}>＋ Add option</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
