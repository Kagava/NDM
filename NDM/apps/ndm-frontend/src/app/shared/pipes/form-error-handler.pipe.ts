import { Pipe, type PipeTransform } from '@angular/core';
import { ValidationErrors } from '@angular/forms';
import { PasswordError } from '../models/types/password-error.type';

@Pipe({
  name: 'appFormErrorHandlerPipe',
})
export class FormErrorHandlerPipe implements PipeTransform {
  transform(errors: ValidationErrors | null | undefined): string {
    if (!errors) {
      return '';
    }
    if (errors['required']) {
      return 'Поле обязтельно для заполнения';
    }
    if (errors['minlength']) {
      const tempError = errors['minlength'];
      return `Нужно больше символов: ${tempError.requiredLength - tempError.actualLength} `;
    }
    if (errors['email']) {
      return 'Ваш email инвалид, милорд';
    }
    if (errors['addressValid']) {
      return 'Ваш IP Адресс инвалид, милорд';
    }
    if (errors['passwordStrength']) {
      const passwordErrors: PasswordError = errors['passwordStrength'];
      let resultErr = 'Ваш пароль слишком слаб, милорд';
      if (passwordErrors.lowerCase) {
        return resultErr + ' нужна строчная буква';
      } else if (passwordErrors.upperCase) {
        return resultErr + ' нужна заглавная буква';
      } else if (passwordErrors.numeric) {
        return resultErr + ' нужна цифра';
      } else {
        return resultErr + ' нужен спецсимвол(`~!@#$%^&*()_+-="№;:?';
      }
    }
    console.log(errors);
    return 'Неизвестная ошибка';
  }
}
