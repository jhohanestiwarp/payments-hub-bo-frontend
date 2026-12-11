export type DynamicTableSortOrder = 'ascend' | 'descend' | null;

export interface DynamicTableSort {
  key: string;
  order: DynamicTableSortOrder;
}

export interface DynamicTableQuery {
  pageIndex: number;
  pageSize: number;
  sort?: DynamicTableSort | null;
  filters?: Record<string, any>;
}

export interface DynamicTableRowContext<T> {
  $implicit: T;
  index: number;
}

export interface DynamicTableSelection<T> {
  keys: readonly unknown[];
  rows: readonly T[];
}
