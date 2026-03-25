import axios from 'axios';
import { Form, FormField, FormPayload, Submission, Stats } from '../types';

const client = axios.create({ baseURL: '/' });

// ── Forms ─────────────────────────────────────────────────────────────────────
export const listForms    = ()                           => client.get<Form[]>('/forms').then(r => r.data);
export const getForm      = (id: string)                 => client.get<Form>(`/forms/${id}`).then(r => r.data);
export const createForm   = (p: FormPayload)             => client.post<Form>('/forms', p).then(r => r.data);
export const updateForm   = (id: string, p: Partial<Form>) => client.patch<Form>(`/forms/${id}`, p).then(r => r.data);
export const deleteForm   = (id: string)                 => client.delete(`/forms/${id}`);

// ── Submissions ───────────────────────────────────────────────────────────────
export const getSubmissions  = (formId: string)          => client.get<Submission[]>(`/forms/${formId}/submissions`).then(r => r.data);
export const submitForm      = (formId: string, data: Record<string, unknown>) =>
  client.post<Submission>(`/forms/${formId}/submissions`, { data }).then(r => r.data);
export const deleteSubmission = (formId: string, subId: string) => client.delete(`/forms/${formId}/submissions/${subId}`);

// ── AI ────────────────────────────────────────────────────────────────────────
export const generateFields = (prompt: string, apiKey: string) =>
  client.post<{ fields: FormField[] }>('/ai/generate-fields', { prompt, api_key: apiKey }).then(r => r.data);

// ── Stats ─────────────────────────────────────────────────────────────────────
export const getStats = () => client.get<Stats>('/stats').then(r => r.data);
