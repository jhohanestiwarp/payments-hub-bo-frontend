import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-range-date-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzDatePickerModule],
  template: ` <nz-range-picker style="width: 100%" [formControl]="control()" [nzPlaceHolder]="field().placeholder ?? ''"></nz-range-picker> `,
})
export class RangeDateRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
}
