import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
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
import { FindOptionsRelations } from '../../shared/types';
import { Biller, BillersService } from '../../shared/service/billers.service';
import { CategoriesService, Category } from '../../shared/service/categories.service';

type Entity = Biller & { deleting?: boolean };
@Component({
  selector: 'app-billers',
  templateUrl: './billers.component.html',
  styleUrls: ['./billers.component.scss'],
  standalone: false,

})
export class BillersComponent extends BaseComponent<Entity> implements OnInit {
  override relations?: FindOptionsRelations<Entity> = {
    category: true,
  };
  override entityColumns: Array<EntityProperty<Entity>> = [
    BaseEntityProperties.id,
    {
      key: 'code',
      label: 'C\u00F3digo',
      showInTable: true,
      formControl: ['', [Validators.maxLength(100), CustomValidators.required]],
    },
    {
      key: 'description',
      label: 'Descripci\u00F3n',
      showInTable: true,
      formControl: ['', [Validators.maxLength(100), CustomValidators.required]],
    },
    {
      key: 'categoryId',
      label: 'Categor\u00EDa',
      showInTable: true,
      cellValue: (item: Entity) => item.category?.description,
      cellAlign: 'center',
      formControl: ['', [Validators.pattern('^[0-9]+$'), CustomValidators.required]],
    },
    {
      key: 'orderNo',
      label: 'No. de Orden',
      showInTable: true,
      cellAlign: 'center',
      formControl: ['', [Validators.pattern('^[0-9]+$'), CustomValidators.required]],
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
      key: 'forIndividuals',
      label: 'Disponible Personas',
      cellValue: (item: Entity) => this.booleanOptions.find((option) => option.value === item.forIndividuals)?.label,
      formControl: [false, [Validators.pattern('^(true|false)$')]],
    },
    {
      key: 'forBusinesses',
      label: 'Disponible Empresas',
      cellValue: (item: Entity) => this.booleanOptions.find((option) => option.value === item.forBusinesses)?.label,
      formControl: [false, [Validators.pattern('^(true|false)$')]],
    },
    {
      key: 'contractLabel',
      label: 'Alias del Contrato',
      formControl: ['N\u00FAmero de contrato', [
        CustomValidators.required, 
        Validators.maxLength(100),
      ]],
    },
    {
      key: 'contractValidator',
      label: 'Regex de Validaci\u00F3n del Contrato',
      formControl: ['^[A-Za-z0-9]{3,}$', [
        CustomValidators.required,
        CustomValidators.regexp,
      ]],
    },
    {
      key: 'refillOnly',
      label: 'S\u00F3lo Recargas',
      cellValue: (item: Entity) => this.booleanOptions.find((option) => option.value === item.refillOnly)?.label,
      formControl: [false, [Validators.pattern('^(true|false)$')]],
    },
    {
      key: 'meta',
      label: 'Metadatos',
      formControl: ['{}', [JsonStrValidators.object, CustomValidators.required]],
    },
    BaseEntityProperties.createdAt,
    BaseEntityProperties.createdBy,
    BaseEntityProperties.updatedAt,
    BaseEntityProperties.updatedBy,
  ];

  constructor(
    billersService: BillersService,
    message: NzMessageService,
    modal: NzModalService,
    formBuilder: FormBuilder,
    public authUserService: AuthUserService,
    public categoriesService: CategoriesService
  ) {
    super(billersService, formBuilder, message, modal);
  }

  ngOnInit(): void {
    this.init();
    (window as any)[this.constructor.name] = this;
    this.permission = this.authUserService.permission.getMap(MODULE_NAME, ResourceNames.BILLERS);
    this.loadCategories();
  }

  categories= signal<Category[]>([]);
  loadingCategories: boolean = false;
  loadCategories(): void {
    this.loadingCategories = true;
    this.categoriesService.getAll().subscribe({
      next: (respData: any) => {
        this.loadingCategories = false;
        this.categories.set(respData.result || []);
      },
      error: (e: any) => {
        this.loadingCategories = false;
        this.message.error(e.error?.message || e.message, { nzDuration: 7000 });
      },
    });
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

  /** Redirige el mismo callback opcional de que se le pase envolviendo el next para mantener el 
   * modal abierto y actualizado */
  override onSaveClick(callbacks: ObservableCallbacks<Entity> = {}): Subscription {
    callbacks ||= {};
    const pNextCallback = callbacks.nextCallback;
    callbacks.nextCallback = async (respData: Entity) => {
      await this.onEditClick(respData);
      this.isModalVisible = true;
      await pNextCallback?.(respData);
    };
    return super.onSaveClick(callbacks);
  }

}
