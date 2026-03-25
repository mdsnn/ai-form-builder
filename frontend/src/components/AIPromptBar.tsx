import React, { useState } from 'react';
import styles from './AIPromptBar.module.css';

interface Props {
  onGenerate: (prompt: string, apiKey: string) => Promise<void>;
  loading: boolean;
}

export default function AIPromptBar({ onGenerate, loading }: Props) {
  const [prompt,  setPrompt]  = useState('');
  const [apiKey,  setApiKey]  = useState(() => localStorage.getItem('anthropic_key') ?? '');
  const [showKey, setShowKey] = useState(false);

  const handle = async () => {
    if (!prompt.trim() || !apiKey.trim()) return;
    localStorage.setItem('anthropic_key', apiKey);
    await onGenerate(prompt.trim(), apiKey.trim());
    setPrompt('');
  };

  const examples = [
    'Job application form',
    'Customer feedback survey',
    'Event registration',
    'Bug report form',
  ];

  return (
    <div className={styles.bar}>
      <div className={styles.header}>
        <div className={styles.badge}>✨ AI-Powered</div>
        <div className={styles.title}>Generate fields with Claude AI</div>
        <div className={styles.sub}>Describe your form and AI will generate the fields instantly</div>
      </div>

      <div className={styles.keyRow}>
        <input
          className={styles.keyInput}
          type={showKey ? 'text' : 'password'}
          placeholder="Anthropic API key (sk-ant-…)"
          value={apiKey}
          onChange={e => setApiKey(e.target.value)}
        />
        <button className={styles.eyeBtn} onClick={() => setShowKey(v => !v)}>
          {showKey ? '🙈' : '👁'}
        </button>
      </div>

      <div className={styles.inputRow}>
        <input
          className={styles.promptInput}
          placeholder="e.g. Customer support contact form with priority and category"
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !loading && handle()}
        />
        <button
          className={styles.genBtn}
          onClick={handle}
          disabled={loading || !prompt.trim() || !apiKey.trim()}
        >
          {loading ? '⏳ Generating…' : '✨ Generate'}
        </button>
      </div>

      <div className={styles.examples}>
        {examples.map(ex => (
          <button key={ex} className={styles.exBtn} onClick={() => setPrompt(ex)}>
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
