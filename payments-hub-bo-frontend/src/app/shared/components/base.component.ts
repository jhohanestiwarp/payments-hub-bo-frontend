import { FormBuilder } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Subscription } from 'rxjs';
import { BaseService } from '../../shared/service/base/base.service';
import {
  BaseEntity,
  ObservableCallbacks,
} from '../types';
import { ProblemDetails } from '../utils/parse-api-error';
import { ReadOnlyBaseComponent } from './read-only-base.component';

export abstract class BaseComponent<ParamType extends BaseEntity>
  extends ReadOnlyBaseComponent<ParamType, BaseService<ParamType>> {
  autoTips: Record<string, Record<string, string>> = {
    default: {
      required: 'El campo es obligatorio',
      pattern: 'No cumple con los par\u00E1metros',
      onlyNumber: 'Valor num\u00E9rico inv\u00E1lido',
    },
  };

  constructor(
    pService: BaseService<ParamType>,
    pFormBuilder: FormBuilder,
    pMessage: NzMessageService,
    pModal: NzModalService
  ) {
    super(pService, pFormBuilder, pMessage, pModal);
  }

  onCreateClick(): void {
    this.currentItem = {} as ParamType;
    this.setFormData(this.currentItem);
    this.titleModal = this.getTitleModal();
    this.isModalVisible = true;
  }

  onSaveClick(callbacks: ObservableCallbacks<ParamType> = {}): Subscription {
    if (this.itemLoading) return Subscription.EMPTY;
    const item = this.getFormData();
    if (item.id) {
      return this.edit(item, callbacks);
    } else {
      return this.create(item, callbacks);
    }
  }

  create(newItem: ParamType, callbacks: ObservableCallbacks<ParamType> = {}): Subscription {
    if (!this.permission.CREATE) return Subscription.EMPTY;
    this.itemLoading = true;
    this.enabledForm.disable();
    const request = this.service.create(newItem);
    return request.subscribe({
      next:
        callbacks?.next ||
        (async (respData: any) => {
          this.isModalVisible = false;
          this.handleSuccess(`Registro #${respData.id} agregado correctamente.`);
          this.loadTableData();
          await callbacks.nextCallback?.(respData);
        }),
      error:
        callbacks.error ||
        (async (e: any) => {
          this.itemLoading = false;
          if (e && ('error' in e || 'message' in e)) {
            this.handleError(e.error?.message || e.message);
          } else {
            this.handleErrorRFC9457(e);
          }
          await callbacks.errorCallback?.(e);
        }),
      complete: callbacks.complete || callbacks.completeCallback,
    });
  }

  edit(item: ParamType, callbacks: ObservableCallbacks<ParamType> = {}): Subscription {
    if (!item.id || !this.permission.UPDATE) return Subscription.EMPTY;
    this.itemLoading = true;
    this.enabledForm.disable();
    const request = this.service.edit(item);
    return request.subscribe({
      next:
        callbacks.next ||
        (async (respData) => {
          this.isModalVisible = false;
          this.handleSuccess(`Registro ${respData.id} actualizado correctamente.`);
          this.loadTableData();
          await callbacks.nextCallback?.(respData);
        }),
      error:
        callbacks.error ||
        (async (e: any) => {
          if (e && ('error' in e || 'message' in e)) {
            this.handleError(e.error?.message || e.message);
          } else {
            this.handleErrorRFC9457(e);
          }
          await callbacks.errorCallback?.(e);
        }),
      complete: callbacks.complete || callbacks.completeCallback,
    });
  }

  onDeleteClick(item: ParamType, callbacks: ObservableCallbacks<ParamType> = {}) {
    const modalRef = this.modal.confirm({
      nzTitle: 'Eliminar ',
      nzContent: `¿Est\u00E1s seguro de que deseas eliminar este registro?`,
      nzOkText: 'Confirmar',
      nzOnOk: () => this.delete(item, callbacks),
    });
    return modalRef;
  }

  delete(item: ParamType & { deleting?: boolean }, callbacks: ObservableCallbacks<ParamType> = {}): Subscription {
    if (!item.id || !this.permission.DELETE) return Subscription.EMPTY;
    item.deleting = true;
    return this.service.delete(item.id).subscribe({
      next:
        callbacks.next ||
        (async (respData) => {
          this.handleSuccess(`Registro #${respData.id} eliminado correctamente.`);
          this.loadTableData();
          await callbacks.nextCallback?.(respData);
        }),
      error:
        callbacks.error ||
        (async (e: any) => {
          delete item.deleting;
          if (e && ('error' in e || 'message' in e)) {
            this.handleError(e.error?.message || e.message);
          } else if (e && 'detail' in e) {
            this.handleErrorRFC9457(e);
          }
          await callbacks.errorCallback?.(e);
        }),
      complete: callbacks.complete || callbacks.completeCallback,
    });
  }

  handleSuccess(message: string): void {
    this.itemLoading = false;
    this.enabledForm.enable();
    this.message.success(message, { nzDuration: 7000 });
  }

  handleError(message: string): void {
    this.itemLoading = false;
    this.enabledForm.enable();
    this.message.error(message, { nzDuration: 7000 });
  }

  handleErrorRFC9457(problem: ProblemDetails): void {
    this.itemLoading = false;
    this.enabledForm.enable();
    const errorListStr = problem.errors ? this.problemDetailErrorList(problem.errors) : '';
    this.message.error(
      `
        ${problem.detail}
        ${errorListStr ? `<br/>Detalles: <br/> ${errorListStr}` : ''}
      `,
      { nzDuration: 7000 }
    );
  }

  problemDetailErrorList(errors: Record<string, string[]>): string {
    let errorStr = '';
    for (const key in errors) {
      errorStr += `${key}: ${errors[key].join(', ')}; <br/>`;
    }
    return errorStr;
  }
}
