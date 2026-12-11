import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-textarea-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzInputModule],
  template: `
    <textarea
      nz-input
      [rows]="field().rows ?? 3"
      [formControl]="control()"
      [placeholder]="field().placeholder ?? ''"
      [readOnly]="field().readonly ?? false"
    ></textarea>
  `,
})
export class TextareaRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
}
