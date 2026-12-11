import { NgModule } from '@angular/core';

import { RefreshDirective } from './directive/refresh.directive';
import { AuthConfigModule } from './auth/auth.config.module';
import { AuthModule } from './auth/auth.module';

@NgModule({
  declarations: [RefreshDirective],
  imports: [AuthConfigModule, AuthModule],
  exports: [RefreshDirective],
})
export class SharedModule {}
