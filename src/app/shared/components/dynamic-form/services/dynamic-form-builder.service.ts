import { Injectable, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { DynamicField, DynamicValidator } from '../models/dynamic-field.model';
import { DynamicFormConfig } from '../models/dynamic-form-config.model';

export interface BuiltDynamicForm {
  form: FormGroup<Record<string, FormControl<unknown>>>;
  initialValues: Record<string, unknown>;
}

@Injectable({ providedIn: 'root' })
export class DynamicFormBuilderService {
  private readonly formBuilder = inject(FormBuilder);

  build(config: DynamicFormConfig): BuiltDynamicForm {
    const controls: Record<string, FormControl<unknown>> = {};
    const initialValues: Record<string, unknown> = {};
    const fieldNames = new Set<string>();

    for (const field of config.fields) {
      if (fieldNames.has(field.name)) {
        throw new Error(`Field "${field.name}" is duplicated in the dynamic form.`);
      }

      fieldNames.add(field.name);
      const initialValue = field.initialValue ?? null;
      const validators = (field.validators ?? []).map((validator) => this.buildValidator(field, validator));

      controls[field.name] = new FormControl({ value: initialValue, disabled: field.disabled ?? false }, validators);
      initialValues[field.name] = initialValue;
    }

    return {
      form: this.formBuilder.group(controls),
      initialValues,
    };
  }

  createEmptyForm(): FormGroup<Record<string, FormControl<unknown>>> {
    return this.formBuilder.group<Record<string, FormControl<unknown>>>({});
  }

  private buildValidator(field: DynamicField, validator: DynamicValidator): ValidatorFn {
    switch (validator.type) {
      case 'required':
        return Validators.required;
      case 'email':
        return Validators.email;
      case 'min':
        return Validators.min(this.requireNumericValue(field, validator));
      case 'max':
        return Validators.max(this.requireNumericValue(field, validator));
      case 'minLength':
        return Validators.minLength(this.requireNumericValue(field, validator));
      case 'maxLength':
        return Validators.maxLength(this.requireNumericValue(field, validator));
      case 'pattern':
        if (typeof validator.value !== 'string' && !(validator.value instanceof RegExp)) {
          throw new Error(`The "pattern" validator for "${field.name}" requires a string or RegExp value.`);
        }
        return Validators.pattern(validator.value);
      case 'numeric':
        return Validators.pattern(/^\d+$/);
    }
  }

  private requireNumericValue(field: DynamicField, validator: DynamicValidator): number {
    const value = Number(validator.value);

    if (validator.value === undefined || validator.value === null || !Number.isFinite(value)) {
      throw new Error(`The "${validator.type}" validator for "${field.name}" requires a numeric value.`);
    }

    return value;
  }
}
