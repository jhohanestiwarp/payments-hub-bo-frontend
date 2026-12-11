import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { TemplateRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFlexModule } from 'ng-zorro-antd/flex';
import { NzPageHeaderModule } from 'ng-zorro-antd/page-header';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzIconModule, NzIconService } from 'ng-zorro-antd/icon';
import { EyeOutline, UnorderedListOutline } from '@ant-design/icons-angular/icons';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { getAuthorizationStatus } from '../../../pages/tss-recaudo/enums/authorization-status.enum';
import { ListAuthorizationLogsComponent } from 'src/app/pages/tss-recaudo/components/list-authorization-logs.component';
import { DynamicFormComponent } from '../../../shared/components/dynamic-form/components/dynamic-form.component';
import { DynamicField } from '../../../shared/components/dynamic-form/models/dynamic-field.model';
import { DynamicTableComponent } from '../../../shared/components/dynamic-table/dynamic-table.component';
import { DynamicTableColumn, DynamicTableQuery } from '../../../shared/components/dynamic-table/dynamic-table.interface';
import {
  TssAuthorization,
  TssAuthorizationsService,
} from '../../../pages/tss-recaudo/authorizations/tss-authorizations.service';
import { BrowserConsoleService } from '../../../shared/auth/services/console/console.service';

@Component({
  standalone: true,
  selector: 'app-authorizations',
  templateUrl: './tss-authorizations.component.html',
  imports: [
    DynamicFormComponent,
    DynamicTableComponent,
    ListAuthorizationLogsComponent,
    NzButtonModule,
    NzPageHeaderModule,
    NzCardModule,
    NzTagModule,
    NzFlexModule,
    NzModalModule,
    NzIconModule,
    NzTooltipModule 
  ],
  providers: [DatePipe],
})
export class TssAuthorizationsComponent implements OnInit {
  private readonly iconService = inject(NzIconService);
  protected readonly tssAuthorizationsService = inject(TssAuthorizationsService);
  private readonly console = inject(BrowserConsoleService);
  private readonly datePipe = inject(DatePipe);
  protected readonly isVisible = signal(false);
  readonly dataAuthorizations = signal<TssAuthorization[]>([]);
  readonly dataAuthorizationsTotal = signal<number>(0);
  readonly dataAuthorizationsLoading = signal<boolean>(false);
  readonly selectedReference = signal<string>('');
  readonly query = signal<DynamicTableQuery>({ pageIndex: 1, pageSize: 10, filters: {} });
  readonly statusList = [{ value: undefined, label: 'Todos los estados' }, ...getAuthorizationStatus()];
  readonly dynamicForm = viewChild.required(DynamicFormComponent);
  readonly statusTemplate = viewChild<TemplateRef<unknown>>('statusTemplate');
  readonly fields: DynamicField[] = [
    {
      type: 'range-date',
      name: 'createdAt',
      label: 'Rango de Fecha',
      colSpan: { xs: 12, md: 8 },
    },
    {
      type: 'input',
      name: 'suirplusAuthorizationNo',
      label: 'Número de Autorización',
      colSpan: { xs: 12, md: 8 },
      validators: [{ type: 'numeric', message: 'El número de autorizacion debe ser un número' }],
    },
    {
      type: 'input',
      name: 'reference',
      label: 'Número de referencia',
      colSpan: { xs: 12, md: 8 },
      validators: [{ type: 'numeric', message: 'El número de referencia debe ser un número' }],
    },
    {
      type: 'select',
      name: 'status',
      label: 'Estado',
      options: this.statusList,
      colSpan: { xs: 12, md: 8 },
    },
    {
      type: 'input',
      name: 'batchId',
      label: 'Número de Lote',
      colSpan: { xs: 12, md: 8 },
      validators: [{ type: 'numeric', message: 'El número de lote debe ser un número' }],
    },
    {
      type: 'input',
      name: 'document',
      label: 'Documento',
      colSpan: { xs: 12, md: 8 },
      validators: [{ type: 'numeric', message: 'El documento debe ser un número' }],
    },
  ];

  readonly trackBy: keyof TssAuthorization = 'id';
  private readonly registerIcons = this.iconService.addIcon(
    EyeOutline,
    UnorderedListOutline,
  );
  private readonly baseColumns: readonly DynamicTableColumn<TssAuthorization>[] = [
    {
      key: 'id',
      label: 'ID',
    },
    {
      key: 'reference',
      label: 'Referencia',
    },
    {
      key: 'suirplusAuthorizationNo',
      label: 'No. Autorización',
    },
    {
      key: 'document',
      label: 'Documento',
    },
    {
      key: 'status',
      label: 'Estado',
      align: 'center',
      value: (row: TssAuthorization) => this.getAuthorizationStatusLabel(row.status),
    },
    {
      key: 'amount',
      label: 'Monto',
      align: 'right',
    },
    {
      key: 'createdAt',
      label: 'Fecha de Creación',
      align: 'center',
      value: (row: TssAuthorization) => {
        if (!row || !row['createdAt']) {
          return '';
        }
        return this.datePipe.transform(row['createdAt'], 'dd/MM/yyyy hh:mm a');
      },
    },
  ];
  readonly columns = computed<readonly DynamicTableColumn<TssAuthorization>[]>(() => {
    const statusTemplate = this.statusTemplate();

    return this.baseColumns.map((column) =>
      column.key === 'status' ? { ...column, template: statusTemplate } : column
    );
  });

  ngOnInit(): void {
    this.initQuery();
    this.loadAuthorizations(this.query());
  }

  initQuery() {
    this.query.set({
      pageIndex: 1,
      pageSize: 10,
      filters: {},
    });
  }

  getAuthorizationStatusLabel(status: unknown): string {
    if (!status) {
      return '';
    }
    return this.statusList.find((item) => item.value === status)?.label ?? '';
  }

  filter() {
    if (!this.dynamicForm().validate()) {
      this.dynamicForm().markAllAsTouched();
      return;
    }

    const values = this.dynamicForm().getValue();
    const createdAt = values['createdAt'];
    let filters = {};
    if (Array.isArray(createdAt) && createdAt.length === 2) {
      createdAt[0] = new Date(createdAt[0]).toISOString().split('T')[0];
      createdAt[1] = new Date(createdAt[1]).toISOString().split('T')[0];
      filters = {
        ...filters,
        createdAt: {
          __type: 'date',
          criteria: 'between',
          value: [createdAt[0], createdAt[1]],
        },
      };
    }

    filters = {
      ...filters,
      ...Object.fromEntries(
        Object.entries(values as Record<string, unknown>).filter(
          ([key, value]) => key !== 'createdAt' && value !== null && value !== undefined
        )
      ),
    };

    this.initQuery();
    this.query.update((q) => ({ ...q, filters }));
    this.loadAuthorizations(this.query());
  }

  clear() {
    this.dynamicForm()?.reset();
    this.initQuery();
    this.loadAuthorizations(this.query());
  }

  loadAuthorizations(query: DynamicTableQuery): void {
    this.query.set({
      ...query,
      filters: query.filters ?? this.query()?.filters ?? {},
    });
    this.dataAuthorizationsLoading.set(true);
    this.tssAuthorizationsService
      .getPage({
        pageNo: this.query().pageIndex,
        pageSize: this.query().pageSize,
        where: this.query().filters,
      })
      .subscribe({
        next: (data) => {
          this.dataAuthorizations.set(data.result);
          this.dataAuthorizationsTotal.set(data.total);
          this.dataAuthorizationsLoading.set(false);
        },
        error: (err) => {
          this.dataAuthorizationsLoading.set(false);
          this.console.error('Error loading authorizations', err);
        },
      });
  }

  showModal(row: TssAuthorization): void {
    this.selectedReference.set(row.reference);
    this.isVisible.set(true);
  }

  handleOk(): void {
    this.isVisible.set(false);
  }

  handleCancel(): void {
    this.isVisible.set(false);
  }
}
