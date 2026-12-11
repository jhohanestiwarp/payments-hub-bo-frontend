import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, computed, input, linkedSignal, output } from '@angular/core';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzTableModule, NzTableSize } from 'ng-zorro-antd/table';
import { DynamicTableColumn } from './models/dynamic-table-column.model';
import {
  DynamicTableQuery,
  DynamicTableRowContext,
  DynamicTableSelection,
  DynamicTableSort,
  DynamicTableSortOrder,
} from './models/dynamic-table-query.model';

interface RenderedColumn<T> {
  key: keyof T;
  keyText: string;
  label: string;
  align: 'left' | 'center' | 'right';
  width: string | null;
  sortable: boolean;
  sortKey: string;
  fixed: 'left' | 'right' | null;
  value: NonNullable<DynamicTableColumn<T>['value']> | undefined;
  template: DynamicTableColumn<T>['template'];
}

interface RenderedRow<T> {
  key: unknown;
  index: number;
  source: T;
  cells: readonly RenderedCell[];
}

interface RenderedCell {
  value: unknown;
  align: 'left' | 'center' | 'right';
  fixed: 'left' | 'right' | null;
  template: TemplateRef<unknown> | undefined;
  context: object;
}

@Component({
  selector: 'app-dynamic-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, NzPaginationModule, NzTableModule],
  templateUrl: './dynamic-table.component.html',
  styles: `
    :host {
      display: block;
    }

    .dynamic-table__caption {
      padding: 8px 0;
      font-weight: 600;
      text-align: left;
    }

    .dynamic-table__actions {
      white-space: nowrap;
    }

    .dynamic-table__pagination {
      display: flex;
      justify-content: flex-end;
      padding-top: 16px;
    }
  `,
})
export class DynamicTableComponent<T extends object> {
  readonly data = input<readonly T[]>([]);
  readonly columns = input.required<readonly DynamicTableColumn<T>[]>();
  readonly trackBy = input<keyof T | ((row: T) => unknown)>();
  readonly loading = input(false);
  readonly bordered = input(true);
  readonly size = input<NzTableSize>('small');
  readonly scrollX = input<string | null>(null);
  readonly caption = input('');
  readonly emptyText = input('No hay datos disponibles');
  readonly pagination = input(true);
  readonly pageIndex = input(1);
  readonly pageSize = input(10);
  readonly total = input(0);
  readonly pageSizeOptions = input<readonly number[]>([10, 20, 50, 100]);
  readonly showSizeChanger = input(true);
  readonly selectable = input(false);
  readonly selectedKeys = input<readonly unknown[]>([]);
  readonly sort = input<DynamicTableSort | null>(null);
  readonly rowActions = input<TemplateRef<DynamicTableRowContext<T>> | null>(null);
  readonly actionsLabel = input('Acciones');
  readonly selectionHeaderLabel = input('Seleccionar todas las filas');
  readonly selectionRowLabel = input((index: number) => `Seleccionar fila ${index + 1}`);

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();
  readonly sortChange = output<DynamicTableSort>();
  readonly queryChange = output<DynamicTableQuery>();
  readonly selectionChange = output<DynamicTableSelection<T>>();

  private readonly selectedKeysState = linkedSignal(() => new Set<unknown>(this.selectedKeys()));
  private readonly sortState = linkedSignal(() => this.sort());

  readonly selectedRowKeys = this.selectedKeysState.asReadonly();
  readonly mutablePageSizeOptions = computed(() => [...this.pageSizeOptions()]);
  readonly renderedColumns = computed<readonly RenderedColumn<T>[]>(() => {
    const keys = new Set<PropertyKey>();

    return this.columns().map((column) => {
      if (keys.has(column.key)) {
        throw new Error(`Column "${String(column.key)}" is duplicated in the dynamic table.`);
      }

      keys.add(column.key);
      return {
        ...column,
        keyText: String(column.key),
        align: column.align ?? 'left',
        width: column.width ?? null,
        sortable: column.sortable ?? false,
        sortKey: column.sortKey ?? String(column.key),
        fixed: column.fixed ?? null,
        value: column.value,
        template: column.template,
      };
    });
  });

  readonly renderedRows = computed<readonly RenderedRow<T>[]>(() => {
    const rows = this.data().map((row, index) => ({
      key: this.resolveRowKey(row),
      index,
      source: row,
      cells: this.renderedColumns().map((column) => {
        const value = column.value ? column.value(row) : row[column.key];

        return {
          value,
          align: column.align,
          fixed: column.fixed,
          template: column.template,
          context: { $implicit: row, value, index },
        };
      }),
    }));
    this.assertUniqueRowKeys(rows);
    return rows;
  });

  readonly columnWidths = computed<readonly (string | null)[]>(() => {
    const widths = this.renderedColumns().map((column) => column.width);
    if (this.selectable()) {
      widths.unshift('48px');
    }
    if (this.rowActions()) {
      widths.push(null);
    }
    return widths;
  });
  readonly scroll = computed(() => ({ x: this.scrollX() }));
  readonly allPageRowsSelected = computed(
    () => this.renderedRows().length > 0 && this.renderedRows().every((row) => this.selectedKeysState().has(row.key))
  );
  readonly somePageRowsSelected = computed(
    () => !this.allPageRowsSelected() && this.renderedRows().some((row) => this.selectedKeysState().has(row.key))
  );

  getSortOrder(key: string): DynamicTableSortOrder {
    const sort = this.sortState();
    return sort?.key === key ? sort.order : null;
  }

  onSortChange(key: string, order: string | null): void {
    const sortOrder = this.toSortOrder(order);
    const sort: DynamicTableSort = { key, order: sortOrder };

    this.sortState.set(sort);
    this.sortChange.emit(sort);
    this.queryChange.emit({
      pageIndex: 1,
      pageSize: this.pageSize(),
      sort,
    });
  }

  onPageIndexChange(pageIndex: number): void {
    if (pageIndex === this.pageIndex()) {
      return;
    }

    this.pageChange.emit(pageIndex);
    this.emitQuery(pageIndex, this.pageSize());
  }

  onPageSizeChange(pageSize: number): void {
    if (pageSize === this.pageSize()) {
      return;
    }

    this.pageSizeChange.emit(pageSize);
    this.emitQuery(1, pageSize);
  }

  toggleRow(row: RenderedRow<T>, checked: boolean): void {
    const selectedKeys = new Set(this.selectedKeysState());
    if (checked) {
      selectedKeys.add(row.key);
    } else {
      selectedKeys.delete(row.key);
    }
    this.updateSelection(selectedKeys);
  }

  toggleAllRows(checked: boolean): void {
    const selectedKeys = new Set(this.selectedKeysState());
    for (const row of this.renderedRows()) {
      if (checked) {
        selectedKeys.add(row.key);
      } else {
        selectedKeys.delete(row.key);
      }
    }
    this.updateSelection(selectedKeys);
  }

  private updateSelection(selectedKeys: Set<unknown>): void {
    this.selectedKeysState.set(selectedKeys);
    this.selectionChange.emit({
      keys: [...selectedKeys],
      rows: this.renderedRows()
        .filter((row) => selectedKeys.has(row.key))
        .map((row) => row.source),
    });
  }

  private emitQuery(pageIndex: number, pageSize: number): void {
    this.queryChange.emit({
      pageIndex,
      pageSize,
      sort: this.sortState(),
    });
  }

  private resolveRowKey(row: T): unknown {
    const trackBy = this.trackBy();
    if (!trackBy) {
      return row;
    }
    return typeof trackBy === 'function' ? trackBy(row) : row[trackBy];
  }

  private assertUniqueRowKeys(rows: readonly RenderedRow<T>[]): void {
    const keys = new Set<unknown>();
    for (const row of rows) {
      if (keys.has(row.key)) {
        throw new Error(`Row key "${String(row.key)}" is duplicated in the dynamic table.`);
      }
      keys.add(row.key);
    }
  }

  private toSortOrder(order: string | null): DynamicTableSortOrder {
    if (order === 'ascend' || order === 'descend' || order === null) {
      return order;
    }
    throw new Error(`Unsupported dynamic table sort order "${order}".`);
  }
}
