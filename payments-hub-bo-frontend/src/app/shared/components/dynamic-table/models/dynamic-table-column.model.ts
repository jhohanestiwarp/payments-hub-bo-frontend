import { TemplateRef } from '@angular/core';

export type DynamicTableAlign = 'left' | 'center' | 'right';
export type DynamicTableFixed = 'left' | 'right';

export interface DynamicTableColumn<T> {
  key: keyof T;
  label: string;
  value?: (row: T) => unknown;
  align?: DynamicTableAlign;
  width?: string;
  sortable?: boolean;
  sortKey?: string;
  fixed?: DynamicTableFixed;
  template?: TemplateRef<unknown>;
}
