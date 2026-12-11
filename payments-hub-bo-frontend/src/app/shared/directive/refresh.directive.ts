import { Directive, Input, OnChanges, SimpleChanges, TemplateRef, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[appHasRefresh]',
  standalone: false,
})
export class RefreshDirective implements OnChanges {
  @Input() appHasRefresh: boolean = false;
  constructor(private templateref: TemplateRef<any>, private viewContainerRef: ViewContainerRef) {
    this.viewContainerRef.createEmbeddedView(templateref);
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['appHasRefresh']) {
      this.viewContainerRef.clear();
      this.viewContainerRef.createEmbeddedView(this.templateref);
    }
  }
}
