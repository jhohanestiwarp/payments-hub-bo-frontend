import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

export interface IHeaderUser {
  fullName: string,
  username: string,
  imageSrc: string,
  role: string
}

export interface IHeaderImages {
  logo: string,
  icon: string,
  menu: string,
  module: string,
}

@Component({
  standalone: false,
  selector: 'apap-header',
  templateUrl: './apap-header.component.html',
})
export class ApapHeader implements OnInit {

  @Input() user: IHeaderUser | undefined
  @Input() images: IHeaderImages | undefined
  @Output() onLogout: EventEmitter<boolean> = new EventEmitter<boolean>(false)
  @Output() onSetting: EventEmitter<boolean> = new EventEmitter<boolean>(false)

  onLogoutClick() {
    this.onLogout.emit(true)
  }

  onSettingClick() {
    this.onSetting.emit(true)
  }

  @Input() quickViewVisible!: boolean;
  @Input() isFolded!: boolean;
  @Input() isExpand!: boolean;

  @Output() isFoldedChange: EventEmitter<any> = new EventEmitter<boolean>(
    false
  );
  @Output() isExpandChange: EventEmitter<any> = new EventEmitter<boolean>(true);
  @Output() quickViewVisibleChange: EventEmitter<any> =
    new EventEmitter<boolean>(true);

  ngOnInit(): void {
    this.isExpandChange.emit(this.isExpand);
    this.isFoldedChange.emit(this.isFolded);
  }

  toggleFold() {
    this.isFolded = !this.isFolded;
    this.isFoldedChange.emit(this.isFolded);
  }

  toggleExpand() {
    this.isFolded = false;
    this.isExpand = !this.isExpand;
    this.isExpandChange.emit(this.isExpand);
    this.isFoldedChange.emit(this.isFolded);
  }

  quickViewToggle(): void {
    this.quickViewVisible = !this.quickViewVisible;
    this.quickViewVisibleChange.emit(this.quickViewVisible);
  }
}
