import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function validateInitialDate(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const today = getDateWithoutTime(new Date());
    const initialDate: Date = dateTimeFormatter(control.value);
    return !(initialDate >= today) ? { invalidDate: { value: control.value } } : null;
  };
}

export function validateEndDate(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const today = getDateWithoutTime(new Date());
    const endDate: Date = dateTimeFormatter(control.value);
    return !(endDate > today) ? { invalidDate: { value: control.value } } : null;
  };
}

export function getDateWithoutTime(date: Date): Date {
  return new Date(`${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`);
}

export function dateTimeFormatter(unformatDate: string) {
  const formatDate: string[] = unformatDate.split('-');
  return new Date(`${formatDate[1]}/${formatDate[2]}/${formatDate[0]}`);
}
