import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-password-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzInputModule],
  template: `
    <input
      nz-input
      type="password"
      [formControl]="control()"
      [placeholder]="field().placeholder ?? ''"
      [readOnly]="field().readonly ?? false"
      autocomplete="new-password"
    />
  `,
})
export class PasswordRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
}
