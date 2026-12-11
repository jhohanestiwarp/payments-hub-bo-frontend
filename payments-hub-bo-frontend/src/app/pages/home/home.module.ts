import { NgModule } from '@angular/core';

import { HomeRoutingModule } from './home-routing.module';
import { HomeComponent } from './home.component';
import { SharedModule } from '../../shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';
import { CoreModule } from '../../shared/core/core.module';

CoreModule;
@NgModule({
  declarations: [HomeComponent],
  imports: [SharedModule, HomeRoutingModule, ReactiveFormsModule, CoreModule, NzInputModule],
})
export class HomeModule {}
