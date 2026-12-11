import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { DynamicField, DynamicFormLayout, DynamicValidator } from '../models/dynamic-field.model';
import { CheckboxRenderer } from './renderers/checkbox.renderer';
import { DateRenderer } from './renderers/date.renderer';
import { RangeDateRenderer } from './renderers/range-date.renderer';
import { InputRenderer } from './renderers/input.renderer';
import { MultiselectRenderer } from './renderers/multiselect.renderer';
import { NumberRenderer } from './renderers/number.renderer';
import { PasswordRenderer } from './renderers/password.renderer';
import { RadioRenderer } from './renderers/radio.renderer';
import { SelectRenderer } from './renderers/select.renderer';
import { SwitchRenderer } from './renderers/switch.renderer';
import { TextareaRenderer } from './renderers/textarea.renderer';

@Component({
  selector: 'app-dynamic-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.dynamic-layout-inline]': 'layout() === "inline"',
    '[class.dynamic-layout-vertical]': 'layout() === "vertical"',
  },
  imports: [
    NzFormModule,
    InputRenderer,
    PasswordRenderer,
    TextareaRenderer,
    NumberRenderer,
    SelectRenderer,
    MultiselectRenderer,
    DateRenderer,
    RangeDateRenderer,
    SwitchRenderer,
    CheckboxRenderer,
    RadioRenderer,
  ],
  template: `
    <nz-form-item>
      <nz-form-label [nzRequired]="required()" [nzFor]="field().name">
        {{ field().label }}
      </nz-form-label>
      <nz-form-control [nzValidateStatus]="control()" [nzErrorTip]="errorMessage()">
        @switch (field().type) { @case ('input') {
        <app-input-renderer [field]="field()" [control]="control()"></app-input-renderer>
        } @case ('password') {
        <app-password-renderer [field]="field()" [control]="control()"></app-password-renderer>
        } @case ('textarea') {
        <app-textarea-renderer [field]="field()" [control]="control()"></app-textarea-renderer>
        } @case ('number') {
        <app-number-renderer [field]="field()" [control]="control()"></app-number-renderer>
        } @case ('select') {
        <app-select-renderer [field]="field()" [control]="control()"></app-select-renderer>
        } @case ('multiselect') {
        <app-multiselect-renderer [field]="field()" [control]="control()"></app-multiselect-renderer>
        } @case ('date') {
        <app-date-renderer [field]="field()" [control]="control()"></app-date-renderer>
         } @case ('range-date') {
        <app-range-date-renderer [field]="field()" [control]="control()"></app-range-date-renderer>
        } @case ('switch') {
        <app-switch-renderer [control]="control()"></app-switch-renderer>
        } @case ('checkbox') {
        <app-checkbox-renderer [field]="field()" [control]="control()" [revision]="revision()"></app-checkbox-renderer>
        } @case ('radio') {
        <app-radio-renderer [field]="field()" [control]="control()"></app-radio-renderer>
        } } @if (field().extra) {
        <span class="ant-form-item-extra">{{ field().extra }}</span>
        }
      </nz-form-control>
    </nz-form-item>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class DynamicFieldComponent {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
  readonly layout = input<DynamicFormLayout>('vertical');
  readonly revision = input(0);

  readonly required = computed(
    () => this.field().validators?.some((validator) => validator.type === 'required') ?? false
  );

  readonly errorMessage = computed(() => {
    this.revision();
    if (!this.control().errors || (!this.control().dirty && !this.control().touched)) {
      return '';
    }

    const validator = this.field().validators?.find((item) => this.hasError(item));
    return validator?.message ?? '';
  });

  private hasError(validator: DynamicValidator): boolean {
    const errorNames: Record<DynamicValidator['type'], string> = {
      required: 'required',
      email: 'email',
      min: 'min',
      max: 'max',
      minLength: 'minlength',
      maxLength: 'maxlength',
      pattern: 'pattern',
      numeric: 'pattern',
    };

    return this.control().hasError(errorNames[validator.type]);
  }
}
