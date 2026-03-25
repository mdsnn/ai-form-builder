export type FieldType =
  | 'text' | 'email' | 'number' | 'textarea'
  | 'select' | 'radio' | 'checkbox' | 'date' | 'phone';

export type NavPage = 'dashboard' | 'builder' | 'submissions';

export interface FieldOption {
  label: string;
  value: string;
}

export interface FormField {
  id:          string;
  type:        FieldType;
  label:       string;
  placeholder: string;
  required:    boolean;
  options?:    FieldOption[] | null;
  helpText:    string;
}

export interface Form {
  id:               string;
  title:            string;
  description:      string;
  fields:           FormField[];
  published:        boolean;
  created_at:       string;
  updated_at:       string;
  submission_count?: number;
}

export interface FormPayload {
  title:       string;
  description?: string;
  fields?:     FormField[];
}

export interface Submission {
  id:           string;
  form_id:      string;
  data:         Record<string, unknown>;
  submitted_at: string;
}

export interface Stats {
  total_forms:       number;
  published_forms:   number;
  draft_forms:       number;
  total_submissions: number;
}
