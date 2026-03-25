import { useState, useCallback, useEffect } from 'react';
import { Form, FormField, FormPayload } from '../types';
import * as api from '../api/forms';

export function useForms() {
  const [forms,   setForms]   = useState<Form[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    try { setForms(await api.listForms()); }
    catch { setError('Failed to load forms'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const create = async (p: FormPayload) => {
    const f = await api.createForm(p);
    setForms(prev => [f, ...prev]);
    return f;
  };

  const update = async (id: string, patch: Partial<Form>) => {
    const f = await api.updateForm(id, patch);
    setForms(prev => prev.map(form => form.id === id ? f : form));
    return f;
  };

  const remove = async (id: string) => {
    await api.deleteForm(id);
    setForms(prev => prev.filter(f => f.id !== id));
  };

  const saveFields = async (id: string, fields: FormField[]) => {
    return update(id, { fields });
  };

  const togglePublish = async (id: string, published: boolean) => {
    return update(id, { published });
  };

  return { forms, loading, error, reload, create, update, remove, saveFields, togglePublish };
}
