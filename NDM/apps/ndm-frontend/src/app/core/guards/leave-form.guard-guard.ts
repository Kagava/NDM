import type { CanDeactivateFn } from '@angular/router';
import { DeviceEditComponent } from '../../features/device-edit.component/device-edit.component';
import { UserEditComponent } from '../../features/user-edit.component/user-edit.component';

export const leaveFormGuard: CanDeactivateFn<DeviceEditComponent | UserEditComponent> = (
  component,
  currentRoute,
  currentState,
  nextState,
) => {
  return component.canDeactivate();
};
