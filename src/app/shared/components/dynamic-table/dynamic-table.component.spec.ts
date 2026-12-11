import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NzTableComponent } from 'ng-zorro-antd/table';
import { DynamicTableComponent } from './dynamic-table.component';
import { DynamicTableColumn } from './models/dynamic-table-column.model';

interface TestRow {
  id: number;
  name: string;
  amount: number;
}

@Component({
  standalone: true,
  imports: [DynamicTableComponent],
  template: `
    <ng-template #actions let-row let-index="index">
      <button class="row-action">{{ row.name }}-{{ index }}</button>
    </ng-template>
    <app-dynamic-table [data]="rows" [columns]="columns" [trackBy]="trackBy" [rowActions]="actions"></app-dynamic-table>
  `,
})
class DynamicTableHostComponent {
  readonly rows: TestRow[] = [{ id: 1, name: 'Primary', amount: 25 }];
  readonly columns: DynamicTableColumn<TestRow>[] = [
    { key: 'name', label: 'Name' },
    { key: 'amount', label: 'Amount', value: (row) => `$${row.amount}` },
  ];
  readonly trackBy: keyof TestRow = 'id';
}

describe('DynamicTableComponent', () => {
  let fixture: ComponentFixture<DynamicTableComponent<TestRow>>;
  let component: DynamicTableComponent<TestRow>;

  const rows: TestRow[] = [
    { id: 1, name: 'Primary', amount: 25 },
    { id: 2, name: 'Secondary', amount: 40 },
  ];
  const columns: DynamicTableColumn<TestRow>[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'amount', label: 'Amount', align: 'right', value: (row) => `$${row.amount}` },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DynamicTableComponent, DynamicTableHostComponent, NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicTableComponent<TestRow>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', rows);
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('trackBy', 'id');
    fixture.detectChanges();
  });

  it('renders direct and calculated cell values and updates from new inputs', () => {
    let element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Primary');
    expect(element.textContent).toContain('$25');

    fixture.componentRef.setInput('data', [{ id: 3, name: 'Replacement', amount: 90 }]);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Replacement');
    expect(element.textContent).toContain('$90');
    expect(element.textContent).not.toContain('Primary');
  });

  it('emits server-side pagination and sorting queries', () => {
    const queries: unknown[] = [];
    component.queryChange.subscribe((query) => queries.push(query));

    component.onPageIndexChange(3);
    component.onPageSizeChange(50);
    fixture.componentRef.setInput('pageSize', 50);
    fixture.detectChanges();
    component.onSortChange('amount', 'descend');

    expect(queries).toEqual([
      { pageIndex: 3, pageSize: 10, sort: null },
      { pageIndex: 1, pageSize: 50, sort: null },
      { pageIndex: 1, pageSize: 50, sort: { key: 'amount', order: 'descend' } },
    ]);
    expect(component.getSortOrder('amount')).toBe('descend');
  });

  it('does not emit pagination queries for unchanged values', () => {
    const queries: unknown[] = [];
    component.queryChange.subscribe((query) => queries.push(query));

    component.onPageIndexChange(1);
    component.onPageSizeChange(10);

    expect(queries).toEqual([]);
  });

  it('does not enable or trigger sorting for non-sortable columns', () => {
    const sortChanges: unknown[] = [];
    component.sortChange.subscribe((sort) => sortChanges.push(sort));
    const headers = fixture.nativeElement.querySelectorAll('th') as NodeListOf<HTMLTableCellElement>;
    const nonSortableHeader = headers[1];

    expect(nonSortableHeader.classList.contains('ant-table-column-has-sorters')).toBe(false);

    nonSortableHeader.click();
    fixture.detectChanges();

    expect(sortChanges).toEqual([]);
  });

  it('selects rows by stable keys and preserves selection outside the current page', () => {
    fixture.componentRef.setInput('selectedKeys', [99]);
    fixture.componentRef.setInput('selectable', true);
    fixture.detectChanges();

    const selections: unknown[] = [];
    component.selectionChange.subscribe((selection) => selections.push(selection));
    component.toggleRow(component.renderedRows()[0], true);
    component.toggleAllRows(true);
    component.toggleRow(component.renderedRows()[0], false);

    expect(selections).toEqual([
      { keys: [99, 1], rows: [rows[0]] },
      { keys: [99, 1, 2], rows },
      { keys: [99, 2], rows: [rows[1]] },
    ]);
  });

  it('supports a typed row action template', () => {
    const hostFixture = TestBed.createComponent(DynamicTableHostComponent);
    hostFixture.detectChanges();

    const action = hostFixture.nativeElement.querySelector('.row-action') as HTMLButtonElement;
    expect(action.textContent).toBe('Primary-0');
  });

  it('configures loading, empty state, scroll and fixed columns', () => {
    fixture.componentRef.setInput('data', []);
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('scrollX', '1200px');
    fixture.componentRef.setInput('caption', 'Payments');
    fixture.componentRef.setInput('emptyText', 'No payments');
    fixture.componentRef.setInput('selectable', true);
    fixture.componentRef.setInput('columns', [
      { key: 'id', label: 'ID', width: '80px', fixed: 'left' },
      { key: 'amount', label: 'Amount', fixed: 'right' },
    ] as DynamicTableColumn<TestRow>[]);
    fixture.detectChanges();

    const table = fixture.debugElement.query(By.directive(NzTableComponent<TestRow>))
      .componentInstance as NzTableComponent<TestRow>;
    const element = fixture.nativeElement as HTMLElement;

    expect(table.nzLoading).toBe(true);
    expect(table.nzScroll).toEqual({ x: '1200px' });
    expect(table.nzWidthConfig).toEqual(['48px', '80px', null]);
    expect(table.nzNoResult).toBe('No payments');
    expect(element.querySelector('caption')?.textContent?.trim()).toBe('Payments');
  });

  it('rejects duplicate columns and row keys with descriptive errors', () => {
    fixture.componentRef.setInput('columns', [
      { key: 'name', label: 'Name' },
      { key: 'name', label: 'Other name' },
    ]);
    expect(() => fixture.detectChanges()).toThrow('Column "name" is duplicated');

    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('data', [
      { id: 1, name: 'First', amount: 1 },
      { id: 1, name: 'Duplicate', amount: 2 },
    ]);
    expect(() => fixture.detectChanges()).toThrow('Row key "1" is duplicated');
  });
});
