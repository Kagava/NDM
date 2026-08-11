import { Controller, Get, Query } from '@nestjs/common';
import { LogService } from './log.service';

@Controller('log')
export class LogController {
  constructor(private logService: LogService) {}

  @Get()
  public getAll(
    @Query('search') search: string,
    @Query('ip') ip: string[],
    @Query('type') type: string[],
    @Query('date_start') date_start: string,
    @Query('date_end') date_end: string,
    @Query('take') take: number,
    @Query('skip') skip: number,
    @Query('sort') sort: string[],
  ) {
    return this.logService.findAll(
      search,
      ip || [],
      type || [],
      date_start || '',
      date_end || '',
      sort || [],
      Number(take) || 10,
      Number(skip) || 0,
    );
  }

  @Get('search')
  public getSearched(@Query('search') search: string) {
    return this.logService.findForSearch(search);
  }
}
