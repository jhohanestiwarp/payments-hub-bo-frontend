import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { NzSafeAny } from 'ng-zorro-antd/core/types';
import { IEnvironment } from '../interfaces';

export type MyErrorsOptions = ValidationErrors & Record<string, NzSafeAny>;
export type MyValidationErrors = Record<string, ValidationErrors>;

@Injectable({ providedIn: 'root' })
export class CustomValidators extends Validators {
  static emailPattern: string = '^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$';
  static urlRegExp: RegExp = /^(https?:\/\/)?([\w-]+(\.[\w-]+)+)(:[0-9]{1,5})?(\/\S*)?$/;

  static setConfig(config: IEnvironment | null): void {
    if (config?.regexEmail) {
      CustomValidators.emailPattern = config.regexEmail;
    }
    if (config?.regexUrl) {
      CustomValidators.urlRegExp = new RegExp(config.regexUrl);
    }
  }

  static override required(control: AbstractControl): MyValidationErrors | null {
    const value = control.value;
    return isEmptyInputValue(value)
      ? {
        required: {
          es: `El campo es obligatorio`,
          en: `Field is required`,
        },
      }
      : null;
  }

  static override minLength(minLength: number): ValidatorFn {
    return (control: AbstractControl): MyValidationErrors | null => {
      if (Validators.minLength(minLength)(control) === null) {
        return null;
      }
      return {
        minlength: {
          es: `Debe tener ${minLength} caracteres `,
        },
      };
    };
  }

  static integerOnly(): ValidatorFn {
    return (control: AbstractControl): Record<string, any> | null => {
      if (Validators.required(control)) {
        return null; // If the field is empty, no validation is applied
      }
      const value = control.value;
      if (Number.isInteger(value)) {
        return null; // It's a valid integer
      } else {
        return { integerOnly: true }; // It's not an integer
      }
    };
  }

  static override maxLength(maxLength: number): ValidatorFn {
    return (control: AbstractControl): MyValidationErrors | null => {
      if (Validators.maxLength(maxLength)(control) === null) {
        return null;
      }
      return {
        maxlength: {
          es: `El l\u00EDmite es ${maxLength} caracteres`,
        },
      };
    };
  }

  static override min(min: number): ValidatorFn {
    return (control: AbstractControl): MyValidationErrors | null => {
      if (Validators.min(min)(control) === null) {
        return null;
      }
      return {
        min: {
          es: `El valor m\u00EDnimo permitido es ${min}`,
        },
      };
    };
  }

  static override max(max: number): ValidatorFn {
    return (control: AbstractControl): MyValidationErrors | null => {
      if (Validators.max(max)(control) === null) {
        return null;
      }
      return {
        max: {
          es: `El valor m\u00E1ximo permitido es ${max}`,
        },
      };
    };
  }

  static mobile(control: AbstractControl): MyValidationErrors | null {
    const value = control.value;

    if (isEmptyInputValue(value)) {
      return null;
    }
    return isMobile(value)
      ? null
      : {
        mobile: {
          es: `El tel\u00E9fono es inv\u00E1lido`,
        },
      };
  }

  static identity(control: AbstractControl): MyValidationErrors | null {
    const value = control.value;

    if (isEmptyInputValue(value)) {
      return null;
    }
    return isIdentity(value)
      ? null
      : {
        mobile: {
          es: `La identificaci\u00F3n no es inv\u00E1lida`,
        },
      };
  }

  static requiredTrueCheckBox(control: AbstractControl): MyValidationErrors | null {
    const value = control.value;
    let isValid: boolean = false;

    value.forEach((value: any) => {
      if (value.checked) {
        isValid = true;
        return;
      }
    });
    if (isValid) {
      return null;
    }

    return {
      maxlength: {
        es: `Debe tener uno seleccionado`,
      },
    };
  }

  static onlyNumber(control: AbstractControl): MyValidationErrors | null {
    const value = control.value;

    if (isEmptyInputValue(value)) {
      return null;
    }

    return isNumber(value)
      ? null
      : {
        onlyNumber: {
          es: `Valor num\u00E9rico invalido`,
        },
      };
  }

  static positiveDecimal({ maxDecimalPlaces = 2 } = {}): ValidatorFn {
    return (control: AbstractControl): MyValidationErrors | null => {
      const value = control.value;
      if (isEmptyInputValue(value)) {
        return null;
      }
      const context = {
        value,
        positiveDecimal: { es: '' },
      };
      const numericValue = Number(value);
      if (isNaN(numericValue)) {
        context.positiveDecimal = { es: `Valor no num\u00E9rico`, };
        return context;
      }
      const isPositive = numericValue >= 0;
      if (!isPositive) {
        context.positiveDecimal = { es: `No es positivo`, };
        return context;
      }
      const regex = new RegExp(`^\\d+(\\.\\d{1,${maxDecimalPlaces}})?$`);
      if (!regex.test(numericValue.toString())) {
        context.positiveDecimal = { es: `M\u00E1ximo ${maxDecimalPlaces} decimales`, };
        return context;
      }
      if (!regex.test(value)) {
        context.positiveDecimal = { es: `Car\u00E1cteres no num\u00E9ricos`, };
        return context;
      }
      return null;
    }
  }

  static urlPattern(control: AbstractControl): MyValidationErrors | null {
    const value = control.value;
    if (isEmptyInputValue(value)) {
      return null;
    }
    return CustomValidators.urlRegExp.test(value)
      ? null
      : {
        urlPattern: {
          es: `URL inv\u00E1lida`,
        },
      };
  }

  static regexp(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    const context = {
      value,
      invalidJson: { es: ``, en: ``, }
    };
    if (typeof value !== 'string') {
      context.invalidJson = {
        es: 'Valor no textual',
        en: 'Non-textual value'
      };
      return context;
    }
    try {
      new RegExp(value);
      return null; // válido
    } catch (error: any) {
      context.invalidJson = {
        es: `Valor no es v\u00E1lido como expresi\u00F3n regular: ${error.message}`,
        en: `Value not valid as regular expression: ${error.message}`,
      };
      return context; // inválido
    }
  }

  static requiredIfOthersHasValue(
    otherFormControlNames: string | string[],
    onlyTrushyValues: boolean = false,
  ): ValidatorFn {
    const formControlNames = Array.isArray(otherFormControlNames) ? otherFormControlNames : [otherFormControlNames];
    return (control: AbstractControl): ValidationErrors | null => {
      const parent = control.parent;
      if (!parent) return null;
      const otherValues = formControlNames
        .map(name => parent.get(name)?.value)
        .filter(value => {
          if (onlyTrushyValues) return !!value;
          return value !== null && value !== undefined && value !== '';
        });
      if (otherValues.length && !control.value && control.value !== 0 && control.value !== false) {
        return { required: true };
      }
      return null;
    };
  }
}

function isEmptyInputValue(value: NzSafeAny): boolean {
  return value == null || value.length === 0;
}

function isMobile(value: string): boolean {
  return typeof value === 'string' && /(^\d{10}$)/.test(value);
}

function isNumber(value: string): boolean {
  return /^[0-9]*$/.test(value);
}

function isPositiveDecimal(value: string): boolean {
  return /^[0-9]\d*(\.\d+)?$/.test(value);
}

function isIdentity(value: string): boolean {
  return /^((?:[\d]{9})|[\d]{11})$/.test(value);
}
