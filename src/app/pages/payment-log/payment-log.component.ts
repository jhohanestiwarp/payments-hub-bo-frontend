import { formatDate } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { BaseEntityProperties, DateTimeColumnFormat } from '../../shared/constants';
import { ReadOnlyBaseComponent } from '../../shared/components/read-only-base.component';
import { EntityProperty, FindOptionsOrder, FindOptionsRelations, FindOptionsSelect, FindOptionsWhere, GetPageParams } from '../../shared/types';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { CustomValidators } from '../../shared/core/validators/custom.validators';
import { PaymentLog, PaymentLogsService } from '../../shared/service/payment-logs.service';
import { firstValueFrom } from 'rxjs';

type Entity = PaymentLog;

@Component({
  selector: 'app-payment-log',
  templateUrl: './payment-log.component.html',
  styleUrls: ['./payment-log.component.scss'],
  standalone: false,
})
export class PaymentLogComponent
  extends ReadOnlyBaseComponent<PaymentLog>
  implements OnInit {
  override relations: FindOptionsRelations<Entity> = { payment: true };
  override order: FindOptionsOrder<Entity> = { paymentId: 'desc', id: 'asc' };
  override select: FindOptionsSelect<Entity> = {
    id: true,
    paymentId: true,
    actionLog: true,
    status: true,
    createdAt: true,
    updatedAt: true,
    payment: {
      id: true,
      status: true,
      referenceCode: true,
    },
  };

  override entityColumns: Array<EntityProperty<Entity>> = [
    BaseEntityProperties.id,
    {
      key: 'paymentId',
      label: 'ID de Pago',
      showInTable: true,
      cellAlign: 'center',
      formControl: BaseEntityProperties.id.formControl,
    },
    {
      key: 'payment',
      label: 'Referencia(FT)',
      showInTable: true,
      cellAlign: 'center',
      cellValue: (item: Entity) => item.payment?.referenceCode,
      formControl: BaseEntityProperties.id.formControl,
    },
    {
      key: 'actionLog',
      label: 'Acci\u00F3n',
      showInTable: true,
      formControl: BaseEntityProperties.id.formControl,
    },
    {
      key: 'status',
      label: 'Estado',
      showInTable: true,
      cellAlign: 'center',
      cellValue: (item: Entity) => PaymentLogStatusMap[String(item.status)],
      formControl: BaseEntityProperties.id.formControl,
    },
    {
      key: 'meta',
      label: 'Metadatos',
      formControl: BaseEntityProperties.id.formControl,
    },
    {
      key: 'createdAt',
      label: 'Fecha de Creaci\u00F3n',
      showInTable: true,
      cellAlign: 'center',
      cellValue: (item: Entity) => {
        return item.createdAt
          ? formatDate(item.createdAt, DateTimeColumnFormat, 'es-DO')
          : '';
      },
      formControl: BaseEntityProperties.id.formControl,
    },
    BaseEntityProperties.createdBy,
    BaseEntityProperties.updatedAt,
    BaseEntityProperties.updatedBy,
  ];
  statusOptions = PaymentLogStatusOptions;

  filter: PaymentLogFilter = {};

  constructor(
    paymentLogService: PaymentLogsService,
    fb: FormBuilder,
    message: NzMessageService,
    modal: NzModalService,
    public authUserService: AuthUserService
  ) {
    super(paymentLogService, fb, message, modal);
  }

  ngOnInit(): void {
    (window as any)[this.constructor.name] = this;
    this.init();
    this.permission = this.authUserService.permission.getMap(MODULE_NAME, ResourceNames.PAYMENT_LOGS);
  }

  override setDefaultFilters(): void {
    const todayStr = new Date().toISOString();
    this.filter = {
      updatedAt: [todayStr, todayStr] as any,
    };
    super.setDefaultFilters();
  }

  onClearFilter(): void {
    this.setDefaultFilters();
    this.onFilter();
  }

  canFilter(): boolean {
    const filter = this.filter;
    if (!filter.paymentId
      && !filter.paymentReferenceCode
      && (!filter.updatedAt || filter.updatedAt.length < 2)
    ) {
      return false;
    }
    return true;
  }

  onFilter(): void {
    if (!this.canFilter()) {
      this.message.warning('Debes indicar un rango de fecha, un ID de Pago o una Referencia para realizar la búsqueda.');
      return;
    }
    this.pageNo = 1;
    this.loadTableData();
  }

  override loadTableDataParams(): GetPageParams<PaymentLog> {
    const filter = this.filter;
    // Build .where object from filter
    const params = super.loadTableDataParams();
    params.where = {};
    const where = params.where;
    if (filter.updatedAt && filter.updatedAt.length === 2) {
      /* Actualmente el backend espera un arreglo [isoStartDate, isoEndDate] */
      where.updatedAt = filter.updatedAt as any;
    }
    if (filter.paymentId || filter.paymentReferenceCode) {
      where.payment = {};
      if (filter.paymentId) {
        where.payment.id = filter.paymentId;
      }
      if (filter.paymentReferenceCode) {
        where.payment.referenceCode = filter.paymentReferenceCode;
      }
    }
    if (filter.status) {
      where.status = filter.status;
    }

    if (Object.keys(where).length === 0) {
      params.where = undefined;
    }

    return params;
  }

  override async getEditDetails(item: PaymentLog): Promise<PaymentLog> {
    this.itemLoading = true;
    let editableItem = await firstValueFrom(
      this.service.getOne(item.id, { relations: this.relations })
    );
    this.itemLoading = false;
    editableItem.payment = editableItem.payment?.referenceCode || '' as any;
    editableItem.status = PaymentLogStatusMap[String(editableItem.status)] || editableItem.status;
    if (editableItem?.meta && typeof editableItem.meta !== 'string' && typeof editableItem.meta['strError'] === 'string') {
      editableItem.meta['strError'] = JSON.parse(editableItem.meta['strError']);
    }
    editableItem.meta = JSON.stringify(editableItem.meta, null, 2);
    return editableItem;
  }

  copyMetaToClipboard(): void {
    const metaContent = this.currentItem.meta as string;
    navigator.clipboard.writeText(metaContent).then(() => {
      this.message.success('Metadatos copiados al portapapeles');
    }).catch((err) => {
      console.log('Error al copiar al portapapeles:', err);
      this.message.error('No se pudo copiar al portapapeles');
    });
  }

}

export const PaymentLogStatusOptions: Array<{ value?: string; label: string }> = [
  { value: undefined, label: 'Todos' },
  { value: 'pending', label: 'Pendiente' },
  { value: 'completed', label: 'Completado' },
  { value: 'failed', label: 'Fallido' },
];

export const PaymentLogStatusMap: Record<string, string> = PaymentLogStatusOptions.reduce((acc, option) => {
  if (option.value !== undefined) {
    acc[option.value] = option.label;
  } else {
    acc[String(option.value)] = '';
  }
  return acc;
}, {} as Record<string, string>);

export type PaymentLogFilter = {
  updatedAt?: Array<Date | string>;
  paymentId?: number;
  paymentReferenceCode?: string;
  status?: string;
};
