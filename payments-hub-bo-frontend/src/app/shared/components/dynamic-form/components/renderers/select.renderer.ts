import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-select-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzSelectModule],
  template: `
    <nz-select
      [formControl]="control()"
      [nzPlaceHolder]="field().placeholder ?? null"
      [nzMode]="field().type === 'multiselect' ? 'multiple' : 'default'"
      nzAllowClear
    >
      @for (option of field().options ?? []; track option.value) {
      <nz-option [nzLabel]="option.label" [nzValue]="option.value"></nz-option>
      }
    </nz-select>
  `,
})
export class SelectRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
}
