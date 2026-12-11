import { signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Subscription } from 'rxjs';
import { ReadOnlyBaseService } from '../../shared/service/base/read-only-base.service';
import { IAuthPermissionAction } from '../auth/interfaces/auth-permission.interface';
import {
  BaseEntity,
  EntityProperty,
  FindOptionsOrder,
  FindOptionsRelations,
  FindOptionsSelect,
  FindOptionsWhere,
  GetPageParams,
  GetPageResponse,
  ObservableCallbacks,
} from '../types';
import { BaseEntityProperties, BooleanOptions, DateTimeColumnFormat, PageSizeOptions } from '../constants';
export abstract class ReadOnlyBaseComponent<
  ParamType extends BaseEntity,
  ServiceType extends ReadOnlyBaseService<ParamType> = ReadOnlyBaseService<ParamType>
> {
  loadingTable: boolean = false;
  tableData = signal<(ParamType & { deleting?: boolean })[]>([]);
  totalRow: number = 1;
  pageNo: number = 1;
  pageSize: number = PageSizeOptions[0];
  pageSizeOptions: number[] = PageSizeOptions;

  where?: FindOptionsWhere<ParamType>;
  relations?: FindOptionsRelations<ParamType>;
  order: FindOptionsOrder<ParamType> = { id: 'ASC' } as FindOptionsOrder<ParamType>;
  select?: FindOptionsSelect<ParamType>;

  isModalVisible: boolean = false;
  titleModal: string = '';
  currentItem: ParamType = {} as ParamType;
  itemLoading: boolean = false;

  datetimeFormat: string = DateTimeColumnFormat;
  booleanOptions = BooleanOptions;

  permission: Partial<Record<IAuthPermissionAction, boolean>> = {};

  message: NzMessageService;
  modal: NzModalService;
  service: ServiceType;

  entityColumns: Array<EntityProperty<ParamType>> = [
    BaseEntityProperties.id,
    BaseEntityProperties.createdAt,
    BaseEntityProperties.createdBy,
    BaseEntityProperties.updatedAt,
    BaseEntityProperties.updatedBy,
  ];
  tableColumns = this.entityColumns.filter((col) => col.showInTable);
  formBuilder: FormBuilder;
  modalForm: FormGroup<{ [K in keyof ParamType]: FormControl<ParamType[K] | null> }> = new FormGroup({} as any);
  disabledForm: FormGroup<{ [K in keyof ParamType]: FormControl<ParamType[K] | null> }> = new FormGroup({} as any);
  enabledForm: FormGroup<{ [K in keyof ParamType]: FormControl<ParamType[K] | null> }> = new FormGroup({} as any);

  constructor(
    pService: ServiceType,
    pFormBuilder: FormBuilder,
    pMessage: NzMessageService,
    pModal: NzModalService
  ) {
    this.service = pService;
    this.message = pMessage;
    this.modal = pModal;
    this.formBuilder = pFormBuilder;
  }

  init(): void {
    this.pageSize = this.getInitialPageSize();
    this.setEntityColumns();
    this.setDefaultFilters();
    setTimeout(() => this.loadTableData());
  }

  /** Inicializa todas las columnas de la tabla y todos los campos del formulario en
   * modalForm, disabledForm y enabledForm basado en la configuración en entityColumns
   */
  setEntityColumns(): void {
    this.tableColumns = this.entityColumns.filter((col) => col.showInTable);
    const disabledControls: { [K in keyof ParamType]: FormControl<ParamType[K] | null> } = {} as any;
    const enabledControls: { [K in keyof ParamType]: FormControl<ParamType[K] | null> } = {} as any;
    const sharedControls: { [K in keyof ParamType]: FormControl<ParamType[K] | null> } = {} as any;
    for (const { key, formControl } of this.entityColumns) {
      if (formControl) {
        const defaultControlValue = formControl[0] as ParamType[typeof key] | null;
        const controlValidators = formControl[1];
        sharedControls[key] = new FormControl(defaultControlValue, {
          validators: controlValidators || [],
          nonNullable: true,
        });
        const isDisabled = formControl[0] && (formControl[0] as any).disabled === true;
        if (isDisabled) {
          disabledControls[key] = sharedControls[key];
        } else {
          enabledControls[key] = sharedControls[key];
        }
      }
    }
    this.disabledForm = new FormGroup(disabledControls);
    this.enabledForm = new FormGroup(enabledControls);
    // debe configurar modalForm al final para que se actualice su valor junto al del campo
    this.modalForm = new FormGroup(sharedControls);
  }

  getInitialPageSize(): number {
    const height = window.innerHeight;
    if (height < 800) return 10;
    if (height >= 800 && height < 2000) return 25;
    return 50;
  }

  setDefaultFilters(): void {
  }
  cleanTableDataParams(params: GetPageParams<ParamType>): void {
    if (params.where) {
      for (const key in params.where) {
        this.cleanTableDataFilterParam(params.where, key);
      }
      if (Object.keys(params.where).length === 0) {
        params.where = undefined;
      }
    }
  }
  cleanTableDataFilterParam(where: FindOptionsWhere<ParamType>, key: keyof ParamType): void {
    if (where[key] === null || where[key] === undefined || where[key] === '') {
      delete where[key];
    }
  }

  loadTableDataParams(): GetPageParams<ParamType> {
    const { relations, where, order, pageNo, pageSize, select } = this;
    const params = { relations, where, order, pageNo, pageSize, select };
    this.cleanTableDataParams(params);
    return params;
  }
  loadTableData(callbacks: ObservableCallbacks<GetPageResponse<ParamType>> = {}): Subscription {
    this.loadingTable = true;
    const params = this.loadTableDataParams();
    return this.service.getPage(params).subscribe({
      next:
        callbacks.next ||
        ((respData: GetPageResponse<ParamType>) => {
          this.loadingTable = false;
          this.totalRow = respData.total || 1;
          if (respData.pageNo) this.pageNo = respData.pageNo;
          if (respData.pageSize) this.pageSize = respData.pageSize;
          this.tableData.set(respData.result || []);
          callbacks.nextCallback?.(respData);
        }),
      error:
        callbacks.error ||
        ((e: any) => {
          this.loadingTable = false;
          this.message.error(e.error?.message || e.message, { nzDuration: 7000 });
          callbacks.errorCallback?.(e);
        }),
      complete: callbacks.complete || callbacks.completeCallback,
    });
  }

  pageSizeChange(newPageSize: number): void {
    this.pageSize = newPageSize;
    this.pageNo = 1;
    this.loadTableData();
  }

  pageNoChange(newPageNo: number): void {
    this.pageNo = newPageNo;
    this.loadTableData();
  }

  getTitleModal(): string {
    if (this.currentItem?.id) {
      return `Detalles del registro #${this.currentItem.id}`;
    }
    return 'Crear nuevo registro';
  }

  async getEditDetails(item: ParamType): Promise<ParamType> {
    this.itemLoading = true;
    /* Realiza alguna carga de información en el servidor */
    const editableItem = { ...item };
    this.itemLoading = false;
    return editableItem;
  }

  async onEditClick(item: ParamType): Promise<void> {
    if (this.itemLoading) {
      this.message.error('Todav\u00EDa hay un proceso en curso.', { nzDuration: 7000 });
      this.isModalVisible = true;
      return;
    }
    this.currentItem = await this.getEditDetails(item);
    this.titleModal = this.getTitleModal();
    this.setFormData(this.currentItem);
    this.isModalVisible = true;
  }

  setFormData(item: ParamType): void {
    this.modalForm.reset();
    this.entityColumns.forEach(({ key }) => {
      const control = this.modalForm.get(key as string) as FormControl<ParamType[typeof key]>;
      if (control) {
        const controlValue = item[key] ?? control.defaultValue;
        control.setValue(controlValue as any);
      }
    });
  }

  getFormData(): ParamType {
    const data: ParamType = {
      ...(this.modalForm.value as ParamType),
      id: this.currentItem.id,
    };
    return data;
  }

  handleClose(): void {
    this.isModalVisible = false;
  }

}
