import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { DynamicField } from '../models/dynamic-field.model';
import { DynamicFieldComponent } from './dynamic-field.component';
import { DynamicFormComponent } from './dynamic-form.component';

describe('DynamicFormComponent', () => {
  let fixture: ComponentFixture<DynamicFormComponent>;
  let component: DynamicFormComponent;

  const fields: DynamicField[] = [
    { type: 'input', name: 'input', label: 'Input', initialValue: 'initial' },
    { type: 'password', name: 'password', label: 'Password' },
    { type: 'textarea', name: 'textarea', label: 'Textarea' },
    { type: 'number', name: 'number', label: 'Number' },
    { type: 'select', name: 'select', label: 'Select', options: [{ label: 'One', value: 1 }] },
    { type: 'multiselect', name: 'multiselect', label: 'Multiselect', initialValue: [] },
    { type: 'date', name: 'date', label: 'Date' },
    { type: 'switch', name: 'switch', label: 'Switch', initialValue: false },
    { type: 'checkbox', name: 'checkbox', label: 'Checkbox', initialValue: false },
    { type: 'radio', name: 'radio', label: 'Radio', options: [{ label: 'Yes', value: true }] },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DynamicFormComponent, NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicFormComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('fields', fields);
    fixture.detectChanges();
  });

  it('renders a control for every supported field type', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('app-input-renderer')).not.toBeNull();
    expect(element.querySelector('app-password-renderer')).not.toBeNull();
    expect(element.querySelector('app-textarea-renderer')).not.toBeNull();
    expect(element.querySelector('app-number-renderer')).not.toBeNull();
    expect(element.querySelector('app-select-renderer')).not.toBeNull();
    expect(element.querySelector('app-multiselect-renderer')).not.toBeNull();
    expect(element.querySelector('app-date-renderer')).not.toBeNull();
    expect(element.querySelector('app-switch-renderer')).not.toBeNull();
    expect(element.querySelector('app-checkbox-renderer')).not.toBeNull();
    expect(element.querySelector('app-radio-renderer')).not.toBeNull();
  });

  it('exposes form operations and restores initial values on reset', () => {
    component.setFieldValue('input', 'changed');
    fixture.detectChanges();
    component.disableField('number');

    expect(component.getFieldValue('input')).toBe('changed');
    expect((fixture.nativeElement.querySelector('app-input-renderer input') as HTMLInputElement).value).toBe('changed');
    expect(component.getValue()['number']).toBeNull();

    component.reset();
    component.enableField('number');

    expect(component.getFieldValue('input')).toBe('initial');
  });

  it('executes onChange handlers and supports programmatic visibility', () => {
    const onChange = jest.fn();
    fixture.componentRef.setInput('fields', [
      ...fields,
      {
        type: 'input',
        name: 'dependent',
        label: 'Dependent',
        onChange,
        visibleWhen: { field: 'input', value: 'show' },
      },
    ]);
    fixture.detectChanges();

    component.setFieldValue('dependent', 'updated');

    expect(onChange).toHaveBeenCalledWith('updated', component.form());
    expect(component.isFieldVisible(component.fields()[10])).toBe(false);

    component.showField('dependent');
    expect(component.isFieldVisible(component.fields()[10])).toBe(true);
  });

  it('updates conditional visibility and validation messages under OnPush', () => {
    fixture.componentRef.setInput('fields', [
      {
        type: 'switch',
        name: 'enabled',
        label: 'Enabled',
        initialValue: false,
      },
      {
        type: 'input',
        name: 'description',
        label: 'Description',
        visibleWhen: { field: 'enabled', value: true },
        validators: [{ type: 'required', message: 'Description is required' }],
      },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-dynamic-field')).toHaveLength(1);

    component.setFieldValue('enabled', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('app-dynamic-field')).toHaveLength(2);

    component.markAllAsTouched();
    fixture.detectChanges();
    const renderedFields = fixture.debugElement.queryAll(By.directive(DynamicFieldComponent));
    const descriptionField = renderedFields[1].componentInstance as DynamicFieldComponent;

    expect(component.valid()).toBe(false);
    expect(descriptionField.errorMessage()).toBe('Description is required');
  });

  it('reflects external checkbox group value changes after a revision', () => {
    fixture.componentRef.setInput('fields', [
      {
        type: 'checkbox',
        name: 'roles',
        label: 'Roles',
        initialValue: ['reader'],
        options: [
          { label: 'Reader', value: 'reader' },
          { label: 'Admin', value: 'admin' },
        ],
      },
    ]);
    fixture.detectChanges();

    component.setFieldValue('roles', ['admin']);
    fixture.detectChanges();

    const labels = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('label.ant-checkbox-wrapper'));
    expect(labels[0].classList.contains('ant-checkbox-wrapper-checked')).toBe(false);
    expect(labels[1].classList.contains('ant-checkbox-wrapper-checked')).toBe(true);
  });

  it('uses vertical layout by default and supports an inline field override', () => {
    let form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    let renderedFields = fixture.debugElement.queryAll(By.directive(DynamicFieldComponent));

    expect(form.classList.contains('ant-form-vertical')).toBe(true);
    expect(renderedFields.every((field) => field.componentInstance.layout() === 'vertical')).toBe(true);

    fixture.componentRef.setInput('layout', 'inline');
    fixture.componentRef.setInput('fields', [
      { type: 'input', name: 'inline', label: 'Inline' },
      { type: 'input', name: 'vertical', label: 'Vertical', layout: 'vertical' },
    ]);
    fixture.detectChanges();

    form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    renderedFields = fixture.debugElement.queryAll(By.directive(DynamicFieldComponent));

    expect(form.classList.contains('ant-form-inline')).toBe(true);
    expect(renderedFields[0].componentInstance.layout()).toBe('inline');
    expect(renderedFields[1].componentInstance.layout()).toBe('vertical');
    expect(renderedFields[0].nativeElement.classList.contains('dynamic-layout-inline')).toBe(true);
    expect(renderedFields[1].nativeElement.classList.contains('dynamic-layout-vertical')).toBe(true);
  });

  it('inherits responsive column spans and uses 24 columns by default', () => {
    fixture.componentRef.setInput('fields', [
      { type: 'input', name: 'responsive', label: 'Responsive', colSpan: { md: 12, xl: 6 } },
      { type: 'input', name: 'full', label: 'Full' },
    ]);
    fixture.detectChanges();

    expect(component.getColumnSpan('responsive', 'xs')).toBe(24);
    expect(component.getColumnSpan('responsive', 'sm')).toBe(24);
    expect(component.getColumnSpan('responsive', 'md')).toBe(12);
    expect(component.getColumnSpan('responsive', 'lg')).toBe(12);
    expect(component.getColumnSpan('responsive', 'xl')).toBe(6);
    expect(component.getColumnSpan('full', 'md')).toBe(24);

    const columns = fixture.nativeElement.querySelectorAll('nz-col');
    expect(columns[0].classList.contains('ant-col-md-12')).toBe(true);
    expect(columns[0].classList.contains('ant-col-lg-12')).toBe(true);
    expect(columns[0].classList.contains('ant-col-xl-6')).toBe(true);
  });

  it.each([
    ['lower than 1', 0],
    ['greater than 24', 25],
    ['not an integer', 12.5],
  ])('rejects a column span that is %s', (_description, span) => {
    fixture.componentRef.setInput('fields', [
      { type: 'input', name: 'invalid', label: 'Invalid', colSpan: { md: span } },
    ]);

    expect(() => fixture.detectChanges()).toThrow(
      'Column span "md" for field "invalid" must be an integer between 1 and 24.'
    );
  });
});
