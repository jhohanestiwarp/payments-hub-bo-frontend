import { FormControlState, ValidatorFn, } from '@angular/forms';

export type FormControlValue = string | number | boolean | bigint | symbol | undefined | null | Object;
export type EntityFormControlValue<T, V = FormControlValue> = V | FormControlState<V>;
export type EntityFormControlConfig<Entity, K extends keyof Entity = keyof Entity> = [EntityFormControlValue<Entity[K]>, ValidatorFn[]?];
export type EntityProperty<Entity> = {
  key: keyof Entity;
  label: string;
  cellValue?: (item: Entity) => Exclude<FormControlValue, boolean>;
  cellAlign?: 'left' | 'center' | 'right';
  showInTable?: boolean;
  formControl?: EntityFormControlConfig<Entity, keyof Entity>;
};

export type ObservableCallbacks<T> = {
  next?: (data: T) => void;
  nextCallback?: (data: T) => void;
  error?: (e: any) => void;
  errorCallback?: (e: any) => void;
  complete?: () => void;
  completeCallback?: () => void;
};
