import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { UserStorage } from '../services/auth/user-storage.service';

@Directive({
  selector: '[appRoleShowDirective]',
})
export class RoleShowDirective {
  private templateRef = inject(TemplateRef);
  private viewContainerRef = inject(ViewContainerRef);

  private user = inject(UserStorage);
  public roles = input<string[]>([], { alias: 'appRoleShowDirective' });
  private hasView: boolean = false;
  constructor() {
    effect(() => {
      const currentRoles = this.roles();
      const currentRole = this.user.currentUser()?.role;
      if (currentRole && currentRoles?.includes(currentRole) && !this.hasView) {
        this.viewContainerRef.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else {
        this.viewContainerRef.clear();
        this.hasView = false;
      }
    });
  }
}
