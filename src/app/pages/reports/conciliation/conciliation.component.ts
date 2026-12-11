import { animate, state, style, transition, trigger } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidatorFn } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { IAuthPermissionAction } from '../../../shared/auth/interfaces/auth-permission.interface';
import { AuthUserService } from '../../../shared/auth/services/auth-user.service';
import { DateTimeColumnFormat, MODULE_NAME, PageSizeOptions } from '../../../shared/constants';
import { ResourceNames } from '../../../shared/enums';
import { CustomValidators } from '../../../shared/core/validators/custom.validators';
import { BillersService } from '../../../shared/service/billers.service';
import { CategoriesService, Category } from '../../../shared/service/categories.service';
import { getCurrentDateYYYYMMDD } from '../../../shared/utils/date-utils';
import { Conciliation, ConciliationService, ReportFormat } from '../services/conciliation.service';
import { ProblemDetails } from 'src/app/shared/utils/parse-api-error';

@Component({
  selector: 'app-conciliation',
  templateUrl: './conciliation.component.html',
  styleUrl: './conciliation.component.scss',
  animations: [
    trigger('collapseAnimation', [
      state('expanded', style({ height: '*', opacity: 1 })),
      state('collapsed', style({ height: '0px', opacity: 0 })),
      transition('expanded <=> collapsed', [animate('300ms cubic-bezier(0.4, 0.0, 0.2, 1)')]),
    ]),
  ],
  standalone: false,
})
export class ConciliationComponent implements OnInit {
  loadingData: boolean = false;
  tableData: Conciliation[] = [];
  totalRow: number = 1;
  pageNo: number = 1;
  pageSize: number = PageSizeOptions[0];
  pageSizeOptions: number[] = PageSizeOptions;
  order: { [key in keyof Conciliation]: 'asc' | 'desc' } = { id: 'asc' };
  permission: Partial<Record<IAuthPermissionAction, boolean>> = {};
  billers: any[] = [];
  categories: Category[] = [];
  isCollapse = true;
  dateFormat: string = DateTimeColumnFormat;

  filterForm?: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly message: NzMessageService,
    public authUserService: AuthUserService,
    private readonly conciliationService: ConciliationService,
    private readonly billersService: BillersService,
    private readonly categoriesService: CategoriesService
  ) {
    const now = new Date();
    this.filterForm = this.fb.group({
      rangeDate: new FormControl(
        [
          new Date(now.getFullYear(), now.getMonth(), now.getDate()),
          new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        ],
        {
          validators: [CustomValidators.required, this.rangeDateValidator],
          nonNullable: true,
        }
      ),
      billerId: new FormControl('all', {
        validators: [CustomValidators.required],
        nonNullable: true,
      }),
      categoryId: new FormControl<number[]>([], {
        nonNullable: true,
      }),
    });
  }

  rangeDateValidator: ValidatorFn = (control: AbstractControl) => {
    const value = control.value;
    if (!!value && !!value[0] && !!value[1]) {
      const startDate: Date = value[0];
      const endDate: Date = value[1];
      const diffInMs: number = endDate.getTime() - startDate.getTime();
      const diffInDays: number = diffInMs / (1000 * 60 * 60 * 24);
      if (diffInDays > 92) {
        return {
          rangeDate: {
            es: 'Debe de ser un rango de fechas no mayor a 3 meses.',
            en: 'Must be a date range not exceeding 3 months.',
          },
        };
      }
    }
    return null;
  };

  ngOnInit(): void {
    (window as any)[this.constructor.name] = this;
    this.permission = this.authUserService.permission.getMap(MODULE_NAME, ResourceNames.REPORT_CONCILIATIONS);
    this.pageSize = this.getInitialPageSize();
    this.getListBillers();
    this.getListCategories();
    const payload = this.getFilter();
    this.loadTableData(payload);
  }

  getListBillers(): void {
    this.billersService.getAll().subscribe({
      next: (res: any) => {
        this.billers = res.result;
      },
      error: (e: any) => {
        this.message.error(e.error.message, { nzDuration: 7000 });
      },
    });
  }

  getListCategories(): void {
    this.categoriesService.getAll().subscribe({
      next: (res: any) => {
        this.categories = res.result;
        this.onAllCategoriesCheckedChange(true)
      },
      error: (e: any) => {
        this.message.error(e.error.message, { nzDuration: 7000 });
      },
    });
  }

  getInitialPageSize(): number {
    const height = window.innerHeight;
    if (height < 800) return 10;
    if (height >= 800 && height < 2000) return 25;
    return 50;
  }

  getFilter() {
    const { rangeDate, billerId, categoryId } = this.filterForm?.getRawValue() || {};
    const [startDate, endDate] = rangeDate || [null, null];
    const payload = {
      startDate: startDate ? startDate.toISOString().split('T')[0] : null,
      endDate: endDate ? endDate.toISOString().split('T')[0] : null,
      billerId: billerId !== 'all' ? billerId : null,
      categoryId: categoryId && categoryId.length > 0 && !this.areAllCategoriesSelected() ? categoryId.map(Number) : null,
    };
    return payload;
  }

  submitFilterForm(): void {
    const payload = this.getFilter();
    this.loadTableData(payload);
  }

  clearFilterForm(): void {
    const now = new Date();
    this.filterForm?.reset();
    this.tableData = [];
    this.totalRow = 1;
    this.pageNo = 1;
    this.onAllCategoriesCheckedChange(true);
  }

  loadTableData({
    billerId,
    categoryId,
    startDate,
    endDate,
  }: {
    billerId?: number;
    categoryId?: number[];
    startDate?: string;
    endDate?: string;
  }): void {
    if (!this.filterForm || this.filterForm.invalid || this.loadingData) {
      return;
    }
    this.loadingData = true;
    const { pageNo, pageSize } = this;
    this.conciliationService
      .getPaginated({
        pageNo,
        pageSize,
        billerId,
        categoryId,
        startDate,
        endDate,
      })
      .subscribe({
        next: (res: any) => {
          this.loadingData = false;
          this.totalRow = res.total || 1;
          this.pageNo = res.pageNo;
          this.pageSize = res.pageSize;
          this.tableData = res.result;
        },
        error: (e: any) => {
          this.loadingData = false;
          this.message.error(e.error.message, { nzDuration: 7000 });
        },
      });
  }

  pageSizeChange(newPageSize: number): void {
    this.pageSize = newPageSize;
    this.pageNo = 1;
    const payload = this.getFilter();
    if (payload) {
      this.loadTableData(payload);
    }
  }

  pageNoChange(newPageNo: number): void {
    this.pageNo = newPageNo;
    const payload = this.getFilter();
    this.loadTableData(payload);
  }

  toggleFilter(): void {
    this.isCollapse = !this.isCollapse;
  }

  exportReport(format: ReportFormat): void {
    this.loadingData = true;
    const payload = this.getFilter();

    if (!payload?.endDate || !payload?.startDate) {
      const rangeDateControl = this.filterForm?.get('rangeDate');
      const message =
        'El campo rango de fechas es requerido, si no se selecciona un rango de fechas, no se podr\u00E1 exportar el reporte.';
      if (rangeDateControl) {
        rangeDateControl.markAsDirty();
        rangeDateControl.setErrors({
          required: true,
          updateValueAndValidity: true,
          message,
        });
        this.loadingData = false;

        return;
      }
      this.message.error(message, { nzDuration: 10000 });
      this.loadingData = false;

      return;
    }

    this.conciliationService.exportReport({ ...payload, format }).subscribe({
      next: (res: any) => {
        let dateStr = getCurrentDateYYYYMMDD();
        let filename = `reporte_conciliacion${dateStr ? `_${dateStr}` : ''}.` + (format === 'csv' ? 'csv' : 'xlsx');
        const blob = new Blob([res], { type: res.type });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.loadingData = false;
      },
      error: (e: any) => {
       this.handleError(e.error);
      },
    });
  }

  handleError(problem: ProblemDetails): void {
   this.loadingData = false;
    const errorListStr = problem.errors ? this.problemDetailErrorList(problem.errors) : '';
    this.message.error(
      `
          ${problem.detail}
          ${errorListStr ? `<br/>Detalles: <br/> ${errorListStr}` : ''}
        `,
      { nzDuration: 7000 }
    );
  }

  problemDetailErrorList(errors: Record<string, string[]>): string {
    let errorStr = '';
    for (const key in errors) {
      errorStr += `${key}: ${errors[key].join(', ')}; <br/>`;
    }
    return errorStr;
  }

  getCategoryFilterLabel(): string {
    const selectedCategories = (this.filterForm?.get('categoryId')?.value as number[] | undefined) || [];

    if (this.categories.length == 0 || selectedCategories.length == this.categories.length) {
      return 'Todas';
    }

    if (selectedCategories.length == 0) {
      return 'Ninguna';
    }

    if (selectedCategories.length == 1) {
      return this.getCategoryDescriptionById(selectedCategories[0]);
    }

    return `${this.getCategoryDescriptionById(selectedCategories[0])} +${selectedCategories.length - 1}`;
  }

  onCategoryCheckedChange(categoryValue: number | undefined, checked: boolean): void {
    if (categoryValue == null) {
      return;
    }
    const categoriesControl = this.filterForm?.get('categoryId') as FormControl<number[]> | null;
    if (!categoriesControl) {
      return;
    }

    const current = categoriesControl.value || [];
    const next = checked ? [...current, categoryValue] : current.filter(item => item != categoryValue);
    categoriesControl.setValue(Array.from(new Set(next)));
    categoriesControl.markAsDirty();
  }

  onAllCategoriesCheckedChange(checked: boolean): void {
    const categoriesControl = this.filterForm?.get('categoryId') as FormControl<number[]> | null;
    if (!categoriesControl) {
      return;
    }

    categoriesControl.setValue(checked ? this.getAllCategoryIds() : []);
    categoriesControl.markAsDirty();
  }

  areAllCategoriesSelected(): boolean {
    if (this.categories.length == 0) {
      return false;
    }

    const selectedCategories = (this.filterForm?.get('categoryId')?.value as number[] | undefined) || [];
    return selectedCategories.length == this.categories.length;
  }

  private getAllCategoryIds(): number[] {
    return this.categories
      .map(category => category.id)
      .filter((id): id is number => id != null);
  }

  isCategorySelected(categoryValue: number | undefined): boolean {
    if (categoryValue == null) {
      return false;
    }
    const selectedCategories = this.filterForm?.get('categoryId')?.value as number[] | undefined;
    return !!selectedCategories?.includes(categoryValue);
  }

  private getCategoryDescriptionById(categoryId: number): string {
    return this.categories.find(category => category.id == categoryId)?.description || '';
  }

}
