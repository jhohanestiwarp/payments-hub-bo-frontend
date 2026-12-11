import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-checkbox-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzCheckboxModule],
  template: `
    @if ((field().options?.length ?? 0) > 0) { @for (option of field().options ?? []; track option.value) {
    <label
      nz-checkbox
      [nzChecked]="isChecked(option.value)"
      [nzDisabled]="control().disabled"
      (nzCheckedChange)="toggleOption(option.value, $event)"
    >
      {{ option.label }}
    </label>
    } } @else {
    <label nz-checkbox [formControl]="control()">{{ field().label }}</label>
    }
  `,
})
export class CheckboxRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
  readonly revision = input(0);

  isChecked(value: unknown): boolean {
    this.revision();
    const currentValue = this.control().value;
    return Array.isArray(currentValue) && currentValue.includes(value);
  }

  toggleOption(value: unknown, checked: boolean): void {
    const currentValue = this.control().value;
    const selectedValues = Array.isArray(currentValue) ? [...currentValue] : [];
    this.control().setValue(
      checked
        ? [...selectedValues.filter((item) => item !== value), value]
        : selectedValues.filter((item) => item !== value)
    );
    this.control().markAsDirty();
    this.control().markAsTouched();
  }
}
