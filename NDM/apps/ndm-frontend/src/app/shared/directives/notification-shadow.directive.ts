import { Directive, ElementRef, input, OnInit } from '@angular/core';

@Directive({
  selector: '[appNotificationShadow]',
})
export class NotificationShadowDirective implements OnInit {
  private errorCodes = ['401', '402', '403', '404', '409', '429', '500', '502', '503', '504'];

  public statusCode = input<string>();

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    const tempCode = this.statusCode();
    if (tempCode && this.errorCodes.includes(tempCode)) {
      this.el.nativeElement.style.boxShadow = '-6px 0px 11px 6px rgba(255,0,0,0.5)';
    } else {
      this.el.nativeElement.style.boxShadow = '-6px 0px 11px 6px rgba(0, 255, 34, 0.99)';
    }
  }
}
