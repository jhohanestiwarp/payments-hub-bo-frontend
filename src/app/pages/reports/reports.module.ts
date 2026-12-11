import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CoreModule } from '../../shared/core/core.module';
import { CustomValidators } from '../../shared/core/validators/custom.validators';
import { ConciliationComponent } from './conciliation/conciliation.component';
import { ReportsRoutingModule } from './reports-routing.module';

@NgModule({
  declarations: [ConciliationComponent],
  imports: [CommonModule, ReportsRoutingModule, CoreModule, ReactiveFormsModule],
  providers: [CustomValidators],
})
export class ReportsModule {}
