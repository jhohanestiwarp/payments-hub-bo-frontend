import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NzSwitchModule } from 'ng-zorro-antd/switch';

@Component({
  selector: 'app-switch-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzSwitchModule],
  template: '<nz-switch [formControl]="control()"></nz-switch>',
})
export class SwitchRenderer {
  readonly control = input.required<FormControl<unknown>>();
}
