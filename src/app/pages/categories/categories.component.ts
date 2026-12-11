import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { BaseComponent } from '../../shared/components/base.component';
import { BaseEntityProperties } from '../../shared/constants';
import { EntityProperty } from '../../shared/types';
import { MODULE_NAME } from '../../shared/constants';
import { ResourceNames } from '../../shared/enums';
import { CustomValidators } from '../../shared/core/validators/custom.validators';
import { CategoriesService, Category } from '../../shared/service/categories.service';

type Entity = Category & { deleting?: boolean };
@Component({
  selector: 'app-categories',
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.scss'],
  standalone: false,
})
export class CategoriesComponent extends BaseComponent<Entity> implements OnInit {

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
    BaseEntityProperties.createdAt,
    BaseEntityProperties.createdBy,
    BaseEntityProperties.updatedAt,
    BaseEntityProperties.updatedBy,
  ];
  constructor(
    categoriesService: CategoriesService,
    message: NzMessageService,
    modal: NzModalService,
    formBuilder: FormBuilder,
    public authUserService: AuthUserService,
  ) {
    super(categoriesService, formBuilder, message, modal);
  }

  ngOnInit(): void {
    this.init();
    (window as any)[this.constructor.name] = this;
    this.permission = this.authUserService.permission.getMap(MODULE_NAME, ResourceNames.CATEGORIES);
  }
}
