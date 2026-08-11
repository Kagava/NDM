import { Directive, ElementRef, input } from '@angular/core';

@Directive({
  selector: '[appTrHighlightDirective]',
})
export class TrHighlightDirective {
  public index = input<number>();

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    if (this.index()! % 2 === 0) {
      this.el.nativeElement.style.backgroundColor = 'rgba(206, 206, 206, 0.99)';
    } else {
      this.el.nativeElement.style.backgroundColor = 'rgba(255, 255, 255, 0.99)';
    }
  }
}
