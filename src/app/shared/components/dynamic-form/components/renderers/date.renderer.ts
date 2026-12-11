import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-date-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzDatePickerModule],
  template: ` <nz-date-picker style="width: 100%" [formControl]="control()" [nzPlaceHolder]="field().placeholder ?? ''"></nz-date-picker> `,
})
export class DateRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
}
