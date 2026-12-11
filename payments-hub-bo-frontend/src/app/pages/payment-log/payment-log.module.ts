import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { CoreModule } from '../../shared/core/core.module';
import { ComponentsModule } from '../../shared/components/components.module';
import { PaymentLogComponent } from './payment-log.component';
import { PaymentLogRoutingModule } from './payment-log-routing.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    CoreModule,
    ComponentsModule,
    PaymentLogRoutingModule,
  ],
  providers: [DatePipe],
  declarations: [PaymentLogComponent],
})
export class PaymentLogModule { }
