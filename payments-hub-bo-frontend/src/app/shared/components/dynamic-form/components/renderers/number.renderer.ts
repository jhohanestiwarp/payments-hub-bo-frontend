import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-number-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzInputNumberModule],
  template: `
    <nz-input-number [formControl]="control()" [nzPlaceHolder]="field().placeholder ?? null"></nz-input-number>
  `,
})
export class NumberRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
}
