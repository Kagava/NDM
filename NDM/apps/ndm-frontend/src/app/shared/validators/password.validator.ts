import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { PasswordError } from '../models/types/password-error.type';

export function passwordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null;
    }
    const hasUpperCase = /[A-ZА-Я]+/.test(value);

    const hasLowerCase = /[a-zа-я]+/.test(value);

    const hasNumeric = /[0-9]+/.test(value);

    const hasSpecSymbol = /[`~!@#$%^&*()_+\-="№;:?']+/.test(value);

    const passwordValid = hasUpperCase && hasLowerCase && hasNumeric && hasSpecSymbol;

    const errors: PasswordError = {};
    if (!hasUpperCase) {
      errors.upperCase = true;
    }
    if (!hasLowerCase) {
      errors.lowerCase = true;
    }
    if (!hasNumeric) {
      errors.numeric = true;
    }
    if (!hasSpecSymbol) {
      errors.specSymbol = true;
    }

    return !passwordValid ? { passwordStrength: errors } : null;
  };
}
