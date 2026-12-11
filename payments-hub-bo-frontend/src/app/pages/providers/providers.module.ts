import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { CoreModule } from '../../shared/core/core.module';
import { ComponentsModule } from '../../shared/components/components.module';
import { ProvidersComponent } from './providers.component';
import { ProvidersRoutingModule } from './providers-routing.module';
import { BillerToProvidersModule } from '../biller-to-providers/biller-to-providers.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CoreModule,
    ComponentsModule,
    ProvidersRoutingModule,
    BillerToProvidersModule,
  ],
  providers: [DatePipe],
  declarations: [ProvidersComponent],
})
export class ProvidersModule { }
