import { formatDate } from '@angular/common';
import { BaseEntity, EntityFormControlConfig, EntityProperty } from '../types';

export const MODULE_NAME = 'PAYMENTS-HUB-API';

export const PageSizeOptions: number[] = [10, 25, 50, 100];

export const BooleanOptions: Array<{ value: boolean | string; label: string }> = [
  { value: true, label: 'S\u00ED' },
  { value: false, label: 'No' },
];

export const DateTimeColumnFormat: string = "dd-MM-yyyy hh:mm:ss'\xA0'aa";
const formControl: EntityFormControlConfig<BaseEntity> = [{ value: '', disabled: true }];
export const BaseEntityProperties = {
  id: { key: 'id', label: 'ID', showInTable: true, cellAlign: 'center', formControl } as EntityProperty<BaseEntity>,
  createdAt: {
    key: 'createdAt',
    label: 'Fecha de Creaci\u00F3n',
    cellAlign: 'center',
    formControl,
  } as EntityProperty<BaseEntity>,
  createdBy: { key: 'createdBy', label: 'Usuario Creador', formControl } as EntityProperty<BaseEntity>,
  updatedAt: {
    key: 'updatedAt',
    label: 'Fecha de Modificaci\u00F3n',
    showInTable: true,
    cellValue: ({ updatedAt }) => {
      if (!updatedAt) return null;
      const parts = formatDate(updatedAt, DateTimeColumnFormat, 'es-DO').split(/[\xA0\s]/);
      return `${parts[0]} ${parts.slice(1).join('\xA0')}`;
    },
    cellAlign: 'center',
    formControl,
  } as EntityProperty<BaseEntity>,
  updatedBy: {
    key: 'updatedBy',
    label: 'Usuario Actualizador',
    showInTable: false,
    cellAlign: 'center',
    formControl,
  } as EntityProperty<BaseEntity>,
};
