import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-radio-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzRadioModule],
  template: `
    <nz-radio-group [formControl]="control()">
      @for (option of field().options ?? []; track option.value) {
      <label nz-radio [nzValue]="option.value">{{ option.label }}</label>
      }
    </nz-radio-group>
  `,
})
export class RadioRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
}
