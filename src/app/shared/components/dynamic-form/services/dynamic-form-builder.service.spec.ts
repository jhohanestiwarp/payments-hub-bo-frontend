import { TestBed } from '@angular/core/testing';
import { DynamicField } from '../models/dynamic-field.model';
import { DynamicFormBuilderService } from './dynamic-form-builder.service';

describe('DynamicFormBuilderService', () => {
  let service: DynamicFormBuilderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DynamicFormBuilderService);
  });

  it('builds controls with initial values, disabled state and validators', () => {
    const fields: DynamicField[] = [
      {
        type: 'input',
        name: 'email',
        label: 'Email',
        initialValue: 'invalid',
        validators: [
          { type: 'required', message: 'Required' },
          { type: 'email', message: 'Invalid email' },
        ],
      },
      {
        type: 'number',
        name: 'amount',
        label: 'Amount',
        disabled: true,
        initialValue: 25,
      },
    ];

    const built = service.build({ fields });

    expect(built.initialValues).toEqual({ email: 'invalid', amount: 25 });
    expect(built.form.get('email')?.hasError('email')).toBe(true);
    expect(built.form.get('amount')?.disabled).toBe(true);
    expect(built.form.getRawValue()).toEqual({ email: 'invalid', amount: 25 });
  });

  it('rejects duplicated field names and invalid validator configurations', () => {
    expect(() =>
      service.build({
        fields: [
          { type: 'input', name: 'name', label: 'Name' },
          { type: 'input', name: 'name', label: 'Other name' },
        ],
      })
    ).toThrow('duplicated');

    expect(() =>
      service.build({
        fields: [
          {
            type: 'input',
            name: 'name',
            label: 'Name',
            validators: [{ type: 'pattern', message: 'Invalid' }],
          },
        ],
      })
    ).toThrow('requires a string or RegExp');
  });
});
