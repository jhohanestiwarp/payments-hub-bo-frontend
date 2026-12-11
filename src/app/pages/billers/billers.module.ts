import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CoreModule } from '../../shared/core/core.module';
import { ComponentsModule } from '../../shared/components/components.module';
import { BillerToProvidersModule } from '../biller-to-providers/biller-to-providers.module';
import { BillersRoutingModule } from './billers-routing.module';
import { BillersComponent } from './billers.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CoreModule,
    ComponentsModule,
    BillerToProvidersModule,
    BillersRoutingModule,
  ],
  providers: [DatePipe],
  declarations: [BillersComponent],
})
export class BillersModule { }
