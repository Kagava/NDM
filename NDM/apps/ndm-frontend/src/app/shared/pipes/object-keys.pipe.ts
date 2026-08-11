import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({
  name: 'appObjectKeysPipe',
})
export class ObjectKeysPipe implements PipeTransform {
  transform(value: Object): string[] {
    return Object.keys(value);
  }
}
