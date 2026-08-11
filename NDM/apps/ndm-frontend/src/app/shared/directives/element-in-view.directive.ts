import {
  Directive,
  ElementRef,
  EventEmitter,
  input,
  NgZone,
  OnDestroy,
  OnInit,
  output,
} from '@angular/core';

@Directive({
  selector: '[appElementInView]',
})
export class ElementInViewDirective implements OnInit, OnDestroy {
  public threshold = input<number>(0.1);
  public visible = output<boolean>();
  private observer: IntersectionObserver | null = null;

  constructor(
    private el: ElementRef,
    private ngZone: NgZone,
  ) {}

  ngOnInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            this.ngZone.run(() => {
              this.visible.emit(entry.isIntersecting);
            });
          });
        },
        { threshold: this.threshold() },
      );

      this.observer.observe(this.el.nativeElement);
    });
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}
