import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { CoreModule } from '../../shared/core/core.module';
import { BillerToProvidersComponent } from './biller-to-providers.component';
import { ComponentsModule } from '../../shared/components/components.module';

@NgModule({
  imports: [
    CommonModule, 
    CoreModule, 
    ReactiveFormsModule,
    ComponentsModule,
  ],
  providers: [DatePipe],
  declarations: [BillerToProvidersComponent],
  exports: [BillerToProvidersComponent],
})
export class BillerToProvidersModule {}
