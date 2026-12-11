import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { DateRDPipe } from './date-rd.pipe';

@NgModule({
  declarations: [DateRDPipe],
  imports: [CommonModule],
  exports: [DatePipe, DateRDPipe],
})
export class PipesModule {}
