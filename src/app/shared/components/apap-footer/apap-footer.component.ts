import { Component, Input } from '@angular/core';

@Component({
  standalone: false,
  selector: 'apap-footer',
  templateUrl: './apap-footer.component.html'
})
export class ApapFooter {

  @Input() date!: string;

  title: string = "Asociación Popular de Ahorros y Préstamos - APAP";

}
