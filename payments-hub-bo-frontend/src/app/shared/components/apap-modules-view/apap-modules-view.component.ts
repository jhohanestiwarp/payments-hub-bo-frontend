import { Component, Input } from '@angular/core';

import {
  IApapFrontendViewInterface,
  IApapModulesViewInterface,
} from './apap-modules-view.interface';

@Component({
  standalone: false,
  selector: 'apap-modules-view',
  templateUrl: './apap-modules-view.component.html',
})
export class ApapModulesView {
  @Input() modulesItems!: IApapModulesViewInterface[];
  @Input() monoFrontendItems!: IApapFrontendViewInterface[];
}
