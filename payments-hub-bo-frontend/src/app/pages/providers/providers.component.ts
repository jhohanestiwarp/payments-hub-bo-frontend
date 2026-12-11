import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Subscription } from 'rxjs';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { BaseComponent } from '../../shared/components/base.component';
import { BaseEntityProperties } from '../../shared/constants';
import { EntityProperty, ObservableCallbacks } from '../../shared/types';
import { JsonStrValidators } from '../../shared/core/validators/json-str.validators';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { CustomValidators } from '../../shared/core/validators/custom.validators';
import { Provider, ProvidersService } from '../../shared/service/providers.service';

type Entity = Provider & { deleting?: boolean };
@Component({
  selector: 'app-providers',
  templateUrl: './providers.component.html',
  styleUrls: ['./providers.component.scss'],
  standalone: false,
})
export class ProvidersComponent extends BaseComponent<Entity> implements OnInit {
  override entityColumns: Array<EntityProperty<Entity>> = [
    BaseEntityProperties.id,
    {
      key: 'code',
      label: 'C\u00F3digo',
      showInTable: true,
      formControl: ['', [Validators.maxLength(100), CustomValidators.required]],
    },
    {
      key: 'name',
      label: 'Nombre',
      showInTable: true,
      formControl: ['', [Validators.maxLength(100), CustomValidators.required]],
    },
    {
      key: 'transactionalAccount',
      label: 'Cuenta Transaccional',
      showInTable: true,
      cellAlign: 'center',
      formControl: ['', [Validators.maxLength(100)]],
    },
    {
      key: 'isActive',
      label: 'Disponible para Pagos',
      cellValue: (item: Entity) => this.booleanOptions.find((option) => option.value === item.isActive)?.label,
      showInTable: true,
      cellAlign: 'center',
      formControl: [false, [Validators.pattern('^(true|false)$')]],
    },
    {
      key: 'adapterEndpointUrl',
      label: 'URL',
      formControl: ['', [
        CustomValidators.urlPattern,
      ]],
    },
    {
      key: 'meta',
      label: 'Metadatos',
      formControl: ['{}', [
        CustomValidators.required,
        JsonStrValidators.object, 
      ]],
    },
    BaseEntityProperties.createdAt,
    BaseEntityProperties.createdBy,
    BaseEntityProperties.updatedAt,
    BaseEntityProperties.updatedBy,
  ];

  constructor(
    providersService: ProvidersService,
    message: NzMessageService,
    modal: NzModalService,
    formBuilder: FormBuilder,
    public authUserService: AuthUserService,
  ) {
    super(providersService, formBuilder, message, modal);
  }

  ngOnInit(): void {
    this.init();
    (window as any)[this.constructor.name] = this;
    this.permission = this.authUserService.permission.getMap(MODULE_NAME, ResourceNames.PROVIDERS);
  }

  override setEntityColumns(): void {
    super.setEntityColumns();
    const isActiveControl = this.enabledForm.controls['isActive'];
    if (isActiveControl) {
      isActiveControl.valueChanges.subscribe(this.isActiveSubscriber.bind(this));
    }
  }

  isActiveSubscriber(newIsActive: Entity['isActive'] | null): void {
    const adapterEndpointUrlControl = this.enabledForm.controls['adapterEndpointUrl'];
    if (adapterEndpointUrlControl) {
      if (newIsActive === true) {
        adapterEndpointUrlControl.addValidators([CustomValidators.required]);
      } else {
        adapterEndpointUrlControl.removeValidators([CustomValidators.required]);
      }
      adapterEndpointUrlControl.updateValueAndValidity();
    }
  }

  override setFormData(item: Entity): void {
    item.meta = item.meta ? JSON.stringify(item.meta, null, 2) : '{}';
    super.setFormData(item);
  }
  override getFormData(): Entity {
    const item = super.getFormData();
    item.meta = typeof item.meta === 'string' ? JSON.parse(item.meta) : {};
    return item;
  }

  override onSaveClick(callbacks: ObservableCallbacks<Entity> = {}): Subscription {
    const pNextCallback = callbacks.nextCallback;
    callbacks.nextCallback = async (respData: Entity) => {
      await this.onEditClick(respData);
      this.isModalVisible = true;
      pNextCallback?.(respData);
    };
    return super.onSaveClick(callbacks);
  }
}
