import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnChanges,
  SimpleChanges,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { DynamicField, DynamicFieldColumnSpan, DynamicFormLayout } from '../models/dynamic-field.model';
import { DynamicFormBuilderService } from '../services/dynamic-form-builder.service';
import { DynamicFieldComponent } from './dynamic-field.component';

type Breakpoint = keyof DynamicFieldColumnSpan;
type ResolvedColumnSpan = Required<DynamicFieldColumnSpan>;

interface RenderedDynamicField {
  field: DynamicField;
  control: FormControl<unknown>;
  columnSpan: ResolvedColumnSpan;
}

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NzFormModule, NzGridModule, DynamicFieldComponent],
  template: `
    <form nz-form [formGroup]="form()" [nzLayout]="layout()" [nzVariant]="variant()">
      <nz-row [nzGutter]="gutter()">
        @for (item of renderedFields(); track item.field.name) {
        <nz-col
          [nzXs]="item.columnSpan.xs"
          [nzSm]="item.columnSpan.sm"
          [nzMd]="item.columnSpan.md"
          [nzLg]="item.columnSpan.lg"
          [nzXl]="item.columnSpan.xl"
        >
          <app-dynamic-field
            [field]="item.field"
            [control]="item.control"
            [layout]="item.field.layout ?? layout()"
            [revision]="formRevision()"
          ></app-dynamic-field>
        </nz-col>
        }
      </nz-row>
    </form>
  `,
})
export class DynamicFormComponent implements OnChanges {
  readonly fields = input.required<DynamicField[]>();
  readonly gutter = input(16);
  readonly layout = input<DynamicFormLayout>('vertical');
  readonly variant = input<'outlined' | 'filled' | 'borderless' | 'underlined'>('outlined');

  private readonly formBuilder = inject(DynamicFormBuilderService);
  private readonly destroyRef = inject(DestroyRef);
  private changeSubscriptions = new Subscription();

  readonly form = signal<FormGroup<Record<string, FormControl<unknown>>>>(this.formBuilder.createEmptyForm());
  readonly hiddenFields = signal<ReadonlySet<string>>(new Set());
  readonly visibleFields = signal<ReadonlySet<string>>(new Set());

  private initialValues: Record<string, unknown> = {};
  private readonly formRevisionState = signal(0);
  readonly formRevision = this.formRevisionState.asReadonly();
  private readonly columnSpans = signal<ReadonlyMap<string, ResolvedColumnSpan>>(new Map());

  readonly valid = computed(() => {
    this.formRevision();
    return this.form().valid;
  });
  readonly renderedFields = computed<readonly RenderedDynamicField[]>(() => {
    this.formRevision();
    return this.fields()
      .filter((field) => this.isFieldVisible(field))
      .map((field) => {
        return {
          field,
          control: this.getFieldControl(field.name),
          columnSpan: this.columnSpans().get(field.name) ?? this.defaultColumnSpan(),
        };
      });
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.changeSubscriptions.unsubscribe());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['fields']) {
      this.buildForm();
    }
  }

  getValue(): Record<string, unknown> {
    return this.form().getRawValue();
  }

  getFieldValue(field: string): unknown {
    return this.getControl(field).value;
  }

  patchValue(value: Partial<Record<string, unknown>>): void {
    this.form().patchValue(value);
    this.notifyFormChanged();
  }

  setFieldValue(field: string, value: unknown): void {
    this.getControl(field).setValue(value);
    this.notifyFormChanged();
  }

  reset(): void {
    this.form().reset(this.initialValues);
    this.notifyFormChanged();
  }

  validate(): boolean {
    this.form().updateValueAndValidity();
    this.notifyFormChanged();
    return this.form().valid;
  }

  markAllAsTouched(): void {
    this.form().markAllAsTouched();
    this.notifyFormChanged();
  }

  getColumnSpan(field: string, breakpoint: Breakpoint): number {
    return this.columnSpans().get(field)?.[breakpoint] ?? 24;
  }

  disableField(name: string): void {
    this.getControl(name).disable();
    this.notifyFormChanged();
  }

  enableField(name: string): void {
    this.getControl(name).enable();
    this.notifyFormChanged();
  }

  showField(name: string): void {
    this.assertFieldExists(name);
    this.updateFieldVisibility(name, false);
  }

  hideField(name: string): void {
    this.assertFieldExists(name);
    this.updateFieldVisibility(name, true);
  }

  isFieldVisible(field: DynamicField): boolean {
    if (this.visibleFields().has(field.name)) {
      return true;
    }

    if (this.hiddenFields().has(field.name)) {
      return false;
    }

    if (field.hidden) {
      return false;
    }

    return !field.visibleWhen || this.form().get(field.visibleWhen.field)?.value === field.visibleWhen.value;
  }

  getFieldControl(name: string): FormControl<unknown> {
    const control = this.form().get(name);

    if (!(control instanceof FormControl)) {
      throw new Error(`Field "${name}" does not have a form control.`);
    }

    return control;
  }

  private buildForm(): void {
    const fields = this.fields();
    const builtForm = this.formBuilder.build({ fields });

    this.changeSubscriptions.unsubscribe();
    this.changeSubscriptions = new Subscription();
    this.form.set(builtForm.form);
    this.initialValues = builtForm.initialValues;
    this.columnSpans.set(new Map(fields.map((field) => [field.name, this.resolveColumnSpan(field)])));
    this.hiddenFields.set(new Set());
    this.visibleFields.set(new Set());
    this.notifyFormChanged();
    this.bindOnChangeHandlers(fields);
  }

  private bindOnChangeHandlers(fields: DynamicField[]): void {
    this.changeSubscriptions.add(this.form().valueChanges.subscribe(() => this.notifyFormChanged()));
    this.changeSubscriptions.add(this.form().statusChanges.subscribe(() => this.notifyFormChanged()));

    for (const field of fields) {
      if (field.onChange) {
        this.changeSubscriptions.add(
          this.getFieldControl(field.name).valueChanges.subscribe((value) => field.onChange?.(value, this.form()))
        );
      }
    }
  }

  private resolveColumnSpan(field: DynamicField): ResolvedColumnSpan {
    const { colSpan } = field;
    const xs = this.validateColumnSpan(field.name, 'xs', colSpan?.xs ?? 24);
    const sm = this.validateColumnSpan(field.name, 'sm', colSpan?.sm ?? xs);
    const md = this.validateColumnSpan(field.name, 'md', colSpan?.md ?? sm);
    const lg = this.validateColumnSpan(field.name, 'lg', colSpan?.lg ?? md);
    const xl = this.validateColumnSpan(field.name, 'xl', colSpan?.xl ?? lg);

    return { xs, sm, md, lg, xl };
  }

  private validateColumnSpan(field: string, breakpoint: Breakpoint, value: number): number {
    if (!Number.isInteger(value) || value < 1 || value > 24) {
      throw new Error(`Column span "${breakpoint}" for field "${field}" must be an integer between 1 and 24.`);
    }

    return value;
  }

  private defaultColumnSpan(): ResolvedColumnSpan {
    return { xs: 24, sm: 24, md: 24, lg: 24, xl: 24 };
  }

  private getControl(name: string): AbstractControl {
    const control = this.form().get(name);

    if (!control) {
      throw new Error(`Field "${name}" does not exist in the dynamic form.`);
    }

    return control;
  }

  private assertFieldExists(name: string): void {
    if (!this.fields().some((field) => field.name === name)) {
      throw new Error(`Field "${name}" does not exist in the dynamic form.`);
    }
  }

  private notifyFormChanged(): void {
    this.formRevisionState.update((revision) => revision + 1);
  }

  private updateFieldVisibility(name: string, hidden: boolean): void {
    const hiddenFields = new Set(this.hiddenFields());
    const visibleFields = new Set(this.visibleFields());

    if (hidden) {
      hiddenFields.add(name);
      visibleFields.delete(name);
    } else {
      hiddenFields.delete(name);
      visibleFields.add(name);
    }

    this.hiddenFields.set(hiddenFields);
    this.visibleFields.set(visibleFields);
  }
}
