import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SideNavInterface } from './apap-side-nav.interface';

@Component({
  standalone: false,
  selector: 'apap-side-nav',
  templateUrl: './apap-side-nav.component.html',
})

export class ApapSideNav {

  @Input() dataMenu!: SideNavInterface[];
  @Input() isFolded!: boolean;
  @Input() isExpand!: boolean;
  @Input() isSideNavDark: boolean = true;

  @Output() isFoldedChange: EventEmitter<any> = new EventEmitter<boolean>();
  @Output() isExpandChange: EventEmitter<any> = new EventEmitter<boolean>();
  @Input() menuClick!: Function;
  private readonly MOBILE_SCREEN_WIDTH: number = 992;
  constructor() {
    //this is intentional
  }

  closeMobileMenu(): void {
    if (window.innerWidth < this.MOBILE_SCREEN_WIDTH) {
      this.isFolded = false;
      this.isExpand = !this.isExpand;
      this.isFoldedChange.emit(this.isFolded);
      this.isExpandChange.emit(this.isExpand);
    }
  }

  public getSideNavItemSpace(level: number) {
    return level == 1 ? 0 + 'px' : level * 12 + 'px';
  }
}
