import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { SelectRenderer } from './select.renderer';
import { DynamicField } from '../../models/dynamic-field.model';

@Component({
  selector: 'app-multiselect-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SelectRenderer],
  template: '<app-select-renderer [field]="field()" [control]="control()"></app-select-renderer>',
})
export class MultiselectRenderer {
  readonly field = input.required<DynamicField>();
  readonly control = input.required<FormControl<unknown>>();
}
