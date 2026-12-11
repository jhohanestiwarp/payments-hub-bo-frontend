import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouteGuard } from './guards/route-guard.service';
import { AuthUserService } from './services/auth-user.service';

@NgModule({
  imports: [CommonModule],
  providers: [AuthUserService, RouteGuard],
  exports: [CommonModule],
})
export class AuthModule {}
