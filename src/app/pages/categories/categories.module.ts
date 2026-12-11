import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { CoreModule } from '../../shared/core/core.module';
import { ComponentsModule } from '../../shared/components/components.module';
import { CategoriesRoutingModule } from './categories-routing.module';
import { CategoriesComponent } from './categories.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CoreModule,
    ComponentsModule,
    CategoriesRoutingModule,
  ],
  declarations: [CategoriesComponent],
})
export class CategoriesModule { }
