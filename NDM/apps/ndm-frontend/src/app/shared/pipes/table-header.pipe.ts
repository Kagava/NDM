import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({
  name: 'appTableHeaderPipe',
})
export class TableHeaderPipeTsPipe implements PipeTransform {
  transform(value: string): string {
    switch (value) {
      case 'id':
        return 'ID';
      case 'login':
        return 'Логин';
      case 'email':
        return 'Почта';
      case 'role':
        return 'Роль';
      case 'name':
        return 'Имя';
      case 'ipAddress':
        return 'IP-Adress';
      case 'type':
        return 'Тип';
      case 'status':
        return 'Статус';
      case 'description':
        return 'Описание';
      case 'lastActivity':
        return 'Обновлено';
      case 'error':
        return 'Ошибка';
      case 'date':
        return 'Дата';
      default:
        return value;
    }
  }
}
