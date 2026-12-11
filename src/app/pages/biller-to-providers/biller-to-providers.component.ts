import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { BaseComponent } from '../../shared/components/base.component';
import { BaseEntityProperties } from '../../shared/constants';
import { EntityProperty } from '../../shared/types';
import { JsonStrValidators } from '../../shared/core/validators/json-str.validators';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { CustomValidators } from '../../shared/core/validators/custom.validators';
import { GetPageParams } from '../../shared/types';
import { BillerToProvider, BillerToProvidersService } from '../../shared/service/biller-to-providers.service';
import { Biller, BillersService } from '../../shared/service/billers.service';
import { Provider, ProvidersService } from '../../shared/service/providers.service';
import { AppConfigService } from '../../shared/auth/services/config/config.service';
import { IEnvironment } from '../../shared/core/interfaces/environment.interface';

type Entity = BillerToProvider;
@Component({
  selector: 'app-biller-to-providers',
  templateUrl: './biller-to-providers.component.html',
  styleUrls: ['./biller-to-providers.component.scss'],
  standalone: false,
})
export class BillerToProvidersComponent extends BaseComponent<Entity> implements OnInit {
  @Input() from: string = '';
  @Input() screenComponent: any = null;
  @Input() parentItem: Biller | Provider | null = null;

  commissionValueIcon: string = 'stop';
  commissionTypeOptions: Array<{ value: string | null; label: string; icon: string }> = [
    { value: 'none', label: 'Sin comisi\u00F3n', icon: 'stop' },
    { value: '%', label: 'Porcentaje', icon: 'percentage' },
    { value: 'DOP', label: 'RD$', icon: 'dollar' },
    { value: 'USD', label: 'US$', icon: 'dollar' },
  ];
  override entityColumns: Array<EntityProperty<Entity>> = [
    BaseEntityProperties.id,
    {
      key: 'billerId',
      label: 'Facturador',
      showInTable: true,
      cellValue: (item: Entity) => item.biller?.description,
      formControl: ['', [CustomValidators.required]],
    },
    {
      key: 'providerId',
      label: 'Proveedor',
      showInTable: true,
      cellValue: (item: Entity) => item.provider?.name,
      formControl: ['', [CustomValidators.required]],
    },
    {
      key: 'providerBillerCode',
      label: 'C\u00F3digo en Proveedor',
      showInTable: true,
      formControl: ['', [
        CustomValidators.required,
        CustomValidators.maxLength(100), 
      ]],
    },
    {
      key: 'orderNo',
      label: 'No. de Orden',
      showInTable: true,
      cellAlign: 'center',
      formControl: ['', [CustomValidators.required]],
    },
    {
      key: 'isActive',
      label: 'Disponible',
      cellValue: (item: Entity) => this.booleanOptions.find(option => option.value === item.isActive)?.label,
      showInTable: true,
      cellAlign: 'center',
      formControl: [false, [Validators.pattern('^(true|false)$')]],
    },
    {
      key: 'commissionType',
      label: 'Tipo de Comisi\u00F3n',
      formControl: ['none', [Validators.pattern('^none|%|DOP|USD$')]],
    },
    {
      key: 'commissionValue',
      label: 'Valor de Comisi\u00F3n',
      formControl: [0, [
        CustomValidators.requiredIfOthersHasValue('commissionType'),
        CustomValidators.positiveDecimal(),
      ]],
    },
    {
      key: 'allowPartialPayment',
      label: 'Permitir Pago Parcial',
      formControl: [false, [Validators.pattern('^(true|false)$')]],
    },
    {
      key: 'allowOverpayment',
      label: 'Permitir Sobrepago',
      formControl: [false, [Validators.pattern('^(true|false)$')]],
    },
    {
      key: 'refillMinValue',
      label: 'Valor M\u00EDnimo de Recarga',
      formControl: [0, [
        Validators.required,
        CustomValidators.positiveDecimal(),
      ]],
    },
    {
      key: 'refillMaxValue',
      label: 'Valor M\u00E1ximo de Recarga',
      formControl: [2000, [
        Validators.required,
        CustomValidators.positiveDecimal(),
        CustomValidators.max(this.configService.getConfigValue('refillMaxAmount') || 10_000)
      ]],
    },
    {
      key: 'meta',
      label: 'Metadatos',
      formControl: ['{}', [JsonStrValidators.object, CustomValidators.required]],
    },
    { ...BaseEntityProperties.createdAt },
    { ...BaseEntityProperties.createdBy },
    { ...BaseEntityProperties.updatedAt },
    { ...BaseEntityProperties.updatedBy },
  ];

  constructor(
    billerToProvidersService: BillerToProvidersService,
    message: NzMessageService,
    modal: NzModalService,
    formBuilder: FormBuilder,
    readonly authUserService: AuthUserService,
    readonly billersService: BillersService,
    readonly providersService: ProvidersService,
    readonly configService: AppConfigService<IEnvironment>
  ) {
    super(billerToProvidersService, formBuilder, message, modal);
  }

  ngOnInit(): void {
    this.init();
    (window as any)[this.constructor.name] = this;
    const billerPermissions = this.authUserService.permission.getMap(MODULE_NAME, ResourceNames.BILLERS);
    const providerPermissions = this.authUserService.permission.getMap(MODULE_NAME, ResourceNames.PROVIDERS);
    this.permission = {
      'CREATE': billerPermissions.CREATE && providerPermissions.CREATE,
      'READ': billerPermissions.READ && providerPermissions.READ,
      'UPDATE': billerPermissions.UPDATE && providerPermissions.UPDATE,
      'DELETE': billerPermissions.DELETE && providerPermissions.DELETE,
    };
    if (this.from != 'billers') {
      this.loadBillers();
    }
    if (this.from != 'providers') {
      this.loadProviders();
    }
  }

  override setEntityColumns(): void {
    /* No muestra la columna de la pantalla desde la cual se accede */
    if (this.from === 'billers') {
      this.entityColumns = this.entityColumns.filter(column => column.key !== 'billerId');
    } else if (this.from === 'providers') {
      this.entityColumns = this.entityColumns.filter(column => column.key !== 'providerId');
    }
    /* No muestra las columnas de auditoría de actualización */
    this.entityColumns.filter(column => String(column.key).startsWith('updated')).map(updatedColumn => {
      updatedColumn.showInTable = false;
    });
    super.setEntityColumns();
    const commissionTypeControl = this.enabledForm.controls['commissionType'];
    if (commissionTypeControl) {
      commissionTypeControl.valueChanges.subscribe(this.commissionTypeSubscriber.bind(this));
    }
  }

  commissionTypeSubscriber(newValue: Entity['commissionType']): void {
    const commissionValueControl = this.enabledForm.controls['commissionValue'];
    if (commissionValueControl) {
      const icon = this.commissionTypeOptions.find(option => option.value === newValue)?.icon || 'stop';
      this.commissionValueIcon = icon;
      if (newValue === 'none') {
        commissionValueControl.disable();
        commissionValueControl.setValue(0);
      } else {
        commissionValueControl.enable();
      }
      commissionValueControl.updateValueAndValidity();
    }
  }

  loadTableDataRelations(params: GetPageParams<Entity>) {
    if (!params.relations) params.relations = {};
    let { biller, provider, ...otherRelations } = params.relations;
    if (!biller || Object.keys(biller).length === 0) {
      biller = this.from !== 'billers';
    }
    if (!provider || Object.keys(provider).length === 0) {
      provider = this.from !== 'providers';
    }
    params.relations = {
      biller,
      provider,
      ...otherRelations,
    };
  }
  loadTableDataWhere(params: GetPageParams<Entity>) {
    if (!params.where) params.where = {};
    const addParentFilter = (where: GetPageParams<Entity>['where']) => {
      if (Array.isArray(where)) {
        where.map(w => addParentFilter(w));
      } else if (typeof where === 'object' && where !== null) {
        Object.assign(where, {
          ...where,
          billerId: this.from === 'billers' && this.parentItem ? this.parentItem.id : where.billerId,
          providerId: this.from === 'providers' && this.parentItem ? this.parentItem.id : where.providerId,
        });
      }
    };
    addParentFilter(params.where);
  }
  override loadTableDataParams(): GetPageParams<Entity> {
    const params = super.loadTableDataParams();
    this.loadTableDataRelations(params);
    this.loadTableDataWhere(params);
    params.order = {
      orderNo: this.from === 'billers' ? 'ASC' : undefined,
      biller: this.from === 'providers' ? { description: 'ASC' } : undefined,
      id: 'ASC',
    };
    return params;
  }

  billers: Biller[] = [];
  loadingBillers: boolean = false;
  loadBillers(): void {
    this.loadingBillers = true;
    this.billersService.getAll().subscribe({
      next: (respData: any) => {
        this.loadingBillers = false;
        this.billers = respData.result || [];
      },
      error: (e: any) => {
        this.loadingBillers = false;
        this.message.error(e.error?.message || e.message, { nzDuration: 7000 });
      },
    });
  }

  providers: Provider[] = [];
  loadingProviders: boolean = false;
  loadProviders(): void {
    this.loadingProviders = true;
    this.providersService.getAll().subscribe({
      next: (respData: any) => {
        this.loadingProviders = false;
        this.providers = respData.result || [];
      },
      error: (e: any) => {
        this.loadingProviders = false;
        this.message.error(e.error?.message || e.message, { nzDuration: 7000 });
      },
    });
  }

  override setFormData(item: Entity): void {
    if (!item.commissionType) item.commissionType = 'none';
    if (!item.commissionValue) item.commissionValue = 0;
    if (!item.meta) {
      item.meta = '{}';
    } else if (typeof item.meta !== 'string') {
      item.meta = JSON.stringify(item.meta, null, 2);
    }
    super.setFormData(item);
  }

  override getFormData(): Entity {
    const item = super.getFormData();
    if (item.commissionType === 'none') item.commissionType = null;
    if (!item.commissionValue) item.commissionValue = 0;

    if (!item.meta) {
      item.meta = {};
    } else if (typeof item.meta === 'string') {
      item.meta = JSON.parse(item.meta);
    }
    /* Asigna el ID del padre al campo oculto dependiendo de la pantalla desde 
      la que se invoca este componente de la relación Biller-Provider */
    if (!item.billerId && this.from === 'billers' && this.parentItem) {
      item.billerId = this.parentItem.id || 0;
    }
    if (!item.providerId && this.from === 'providers' && this.parentItem) {
      item.providerId = this.parentItem.id || 0;
    }
    return item;
  }

};
