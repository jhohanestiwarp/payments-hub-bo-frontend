import { FormGroup } from '@angular/forms';

export type DynamicFieldType =
  | 'input'
  | 'password'
  | 'textarea'
  | 'number'
  | 'select'
  | 'multiselect'
  | 'date'
  | 'range-date'
  | 'switch'
  | 'checkbox'
  | 'radio';

export interface DynamicOption {
  label: string;
  value: unknown;
}

export interface DynamicValidator {
  type: 'required' | 'email' | 'min' | 'max' | 'minLength' | 'maxLength' | 'pattern' | 'numeric';
  value?: unknown;
  message: string;
}

export interface DynamicFieldColumnSpan {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

export interface DynamicFieldVisibility {
  field: string;
  value: unknown;
}

export type DynamicFormLayout = 'inline' | 'vertical';

export interface DynamicField {
  type: DynamicFieldType;
  name: string;
  label: string;
  layout?: DynamicFormLayout;
  placeholder?: string;
  colSpan?: DynamicFieldColumnSpan;
  disabled?: boolean;
  readonly?: boolean;
  hidden?: boolean;
  options?: DynamicOption[];
  validators?: DynamicValidator[];
  initialValue?: unknown;
  extra?: string;
  visibleWhen?: DynamicFieldVisibility;
  onChange?: (value: unknown, form: FormGroup) => void;
  rows?: number;
}