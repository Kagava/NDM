import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({
  name: 'appObjectValuePipe',
})
export class ObjectValuePipe implements PipeTransform {
  transform(value: Object): string[] {
    return Object.values(value);
  }
}
