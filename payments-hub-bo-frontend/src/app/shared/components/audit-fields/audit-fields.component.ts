import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DateTimeColumnFormat } from '../../constants';

@Component({
  selector: 'app-audit-fields',
  templateUrl: './audit-fields.component.html',
  standalone: false,
})
export class AuditFieldsComponent {
  @Input() auditForm!: FormGroup;
  @Input() datetimeFormat: string = DateTimeColumnFormat;
}
