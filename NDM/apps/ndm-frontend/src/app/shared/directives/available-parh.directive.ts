import {
  createNgModule,
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';

@Directive({
  selector: '[appAvailableParhDirective]',
})
export class AvailableParhDirective {
  private templateRef = inject(TemplateRef);
  private viewConatinerRef = inject(ViewContainerRef);

  private hasView = false;
  public isAvailable = input<boolean | null>(false, { alias: 'appAvailableParhDirective' });

  constructor() {
    effect(() => {
      if (!this.isAvailable() && !this.hasView) {
        this.viewConatinerRef.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else {
        this.viewConatinerRef.clear();
        this.hasView = false;
      }
    });
  }
}
