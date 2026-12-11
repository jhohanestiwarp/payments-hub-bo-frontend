import { Component, OnInit, TemplateRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DynamicTableComponent } from 'src/app/shared/components/dynamic-table/dynamic-table.component';
import { DynamicTableColumn } from 'src/app/shared/components/dynamic-table/models/dynamic-table-column.model';
import { getAuthorizationLogStatus } from '../enums/authorization-log-status.enum';
import {
  TssAuthorizationLog,
  TssAuthorizationLogsService,
} from '../tss-autorizations-logs/tss-authorization-logs.service';
import { DynamicTableQuery } from 'src/app/shared/components/dynamic-table/models/dynamic-table-query.model';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzIconModule, NzIconService } from 'ng-zorro-antd/icon';
import { EyeOutline } from '@ant-design/icons-angular/icons';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzFormModule } from 'ng-zorro-antd/form';
import { DynamicFormComponent } from 'src/app/shared/components/dynamic-form/components/dynamic-form.component';
import { DynamicField } from 'src/app/shared/components/dynamic-form/models/dynamic-field.model';

const IMPORTS_NGZORRO = [
  NzTagModule,
  NzFormModule,
  NzModalModule,
  NzIconModule,
  NzButtonModule,
  NzDescriptionsModule,
  NzInputModule,
];

type Filters = {
  reference?: string;
};

@Component({
  standalone: true,
  selector: 'app-list-authorization-logs',
  templateUrl: './list-authorization-logs.component.html',
  imports: [DynamicFormComponent, DynamicTableComponent, FormsModule, ...IMPORTS_NGZORRO],
  providers: [DatePipe],
})
export class ListAuthorizationLogsComponent implements OnInit {
  private readonly iconService = inject(NzIconService);
  private readonly registerIcons = this.iconService.addIcon(EyeOutline);
  private readonly tssAuthorizationsLogsService = inject(TssAuthorizationLogsService);
  private readonly datePipe = inject(DatePipe);
  readonly isVisible = signal<boolean>(false);
  readonly filters = input<Filters>({});
  readonly data = signal<TssAuthorizationLog[]>([]);
  readonly dataLoading = signal<boolean>(false);
  readonly dataTotal = signal<number>(0);
  readonly textValue = signal('');
  readonly errorValue = signal('');
  readonly rowData = signal<TssAuthorizationLog | null>(null);
  readonly statusTemplate = viewChild<TemplateRef<unknown>>('statusTemplate');

  readonly trackBy: keyof TssAuthorizationLog = 'id';
  readonly query = signal<DynamicTableQuery>({ pageIndex: 1, pageSize: 10, filters: {} });

  readonly fields = computed<DynamicField[]>(() => [
    {
      type: 'input',
      name: 'reference',
      label: 'Número de referencia',
      colSpan: { xs: 24, md: 12 },
      disabled: true,
      initialValue: this.rowData()?.reference ?? null,
    },
    {
      type: 'input',
      name: 'actionName',
      label: 'No. Autorización',
      colSpan: { xs: 24, md: 12 },
      disabled: true,
      initialValue: this.rowData()?.actionName ?? null,
    },
    {
      type: 'input',
      name: 'status',
      label: 'Estado',
      colSpan: { xs: 24, md: 12 },
      disabled: true,
      initialValue: this.rowData()?.status ?? null,
    },
    {
      type: 'input',
      name: 'createdAt',
      label: 'Fecha de Creación',
      colSpan: { xs: 24, md: 12 },
      disabled: true,
      initialValue: this.datePipe.transform(this.rowData()?.createdAt, 'dd/MM/yyyy hh:mm a') ?? null,
    },
    {
      type: 'textarea',
      name: 'meta',
      label: 'Metadatos',
      colSpan: { xs: 24 },
      disabled: true,
      initialValue: this.formatJson(this.rowData()?.meta),
      rows: 10,
    },
    {
      type: 'textarea',
      name: 'error',
      label: 'Error',
      colSpan: { xs: 24 },
      disabled: true,
      initialValue: this.formatJson(this.rowData()?.error),
      rows: 10,
    },
  ]);
  private readonly baseColumns: readonly DynamicTableColumn<TssAuthorizationLog>[] = [
    {
      key: 'id',
      label: 'ID',
    },
    {
      key: 'reference',
      label: 'Referencia',
    },
    {
      key: 'authorizationId',
      label: 'No. Autorización',
    },
    {
      key: 'actionName',
      label: 'Acción',
    },
    {
      key: 'status',
      label: 'Estado',
      align: 'center',
      value: (row: TssAuthorizationLog) => getAuthorizationLogStatus(row.status as any),
    },
    {
      key: 'createdAt',
      label: 'Fecha de Creación',
      align: 'center',
      value: (row: TssAuthorizationLog) => {
        if (!row || !row['createdAt']) {
          return '';
        }
        return this.datePipe.transform(row['createdAt'], 'dd/MM/yyyy hh:mm a');
      },
    },
  ];
  readonly columns = computed<readonly DynamicTableColumn<TssAuthorizationLog>[]>(() => {
    const statusTemplate = this.statusTemplate();
    return this.baseColumns.map((column) =>
      column.key === 'status' ? { ...column, template: statusTemplate } : column
    );
  });

  ngOnInit(): void {
    this.initQuery();
    this.loadData(this.query());
  }

  initQuery() {
    this.query.set({
      pageIndex: 1,
      pageSize: 10,
      filters: {},
    });
  }

  loadData(query: DynamicTableQuery): void {
    this.query.set({
      ...query,
      filters: {
        ...query.filters,
        ...this.filters(),
      },
    });
    this.dataLoading.set(true);
    this.tssAuthorizationsLogsService
      .getPage({
        pageNo: this.query().pageIndex,
        pageSize: this.query().pageSize,
        where: this.query().filters,
      })
      .subscribe({
        next: (data) => {
          this.data.set(data.result);
          this.dataTotal.set(data.total);
          this.dataLoading.set(false);
        },
        error: (err) => {
          this.dataLoading.set(false);
        },
      });
  }

  getStatus(status: string) {
    return getAuthorizationLogStatus(status as any);
  }

  private formatJson(value: unknown): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    if (typeof value !== 'string') {
      return JSON.stringify(value, null, 2);
    }

    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }

  showModal(row: TssAuthorizationLog): void {
    this.rowData.set(row);
    this.isVisible.set(true);
  }

  handleCancel(): void {
    this.isVisible.set(false);
  }
}
