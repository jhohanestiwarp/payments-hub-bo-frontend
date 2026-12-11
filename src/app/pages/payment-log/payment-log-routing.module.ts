import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PaymentLogComponent } from './payment-log.component';

const routes: Routes = [{ path: '', component: PaymentLogComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PaymentLogRoutingModule {}
