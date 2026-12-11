import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dateRD',
  standalone: false,
})
export class DateRDPipe implements PipeTransform {
  transform(dateOrigin: string): String {
    const dateOriginDate = new Date(dateOrigin);
    return this.formatDateZone(dateOriginDate).toString();
  }

  private formatDateZone(date: Date): string {
    const opciones: Intl.DateTimeFormatOptions = {
      timeZone: 'America/Santo_Domingo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour12: false,
    };
    return Intl.DateTimeFormat('es-ES', opciones).format(date);
  }
}
