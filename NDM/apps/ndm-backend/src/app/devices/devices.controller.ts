import {
  Controller,
  Post,
  Body,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/role.decorator';
import { DevicesService } from './devices.service';
import { DeviceCreateDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';
import { UserRole } from '../users/enums/user-role';

@Controller('devices')
export class DevicesController {
  constructor(private readonly devicessService: DevicesService) {}

  @Get()
  public getAll(
    @Query('search') search: string,
    @Query('ip') ip: string[],
    @Query('date_start') date_start: string,
    @Query('date_end') date_end: string,
    @Query('type') type: string[],
    @Query('status') status: string[],
    @Query('description') description: string,
    @Query('error') error: string,
    @Query('take') take: number,
    @Query('skip') skip: number,
    @Query('sort') sort: string[],
  ) {
    return this.devicessService.findAll(
      search,
      ip || [],
      type || [],
      status || [],
      description || '',
      error || '',
      date_start || '',
      date_end || '',
      sort || [],
      Number(take) || 10,
      Number(skip) || 0,
    );
  }

  @Get('search')
  public getSearched(@Query('search') search: string) {
    return this.devicessService.findForSearch(search);
  }

  @Get('status')
  public getRoles() {
    return this.devicessService.findAllStatuses();
  }

  @Get(':id')
  public getSingle(@Param('id') userId: string) {
    return this.devicessService.findOneById(userId);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPER)
  async register(@Body() createDeviceDto: DeviceCreateDto) {
    const device = await this.devicessService.registerDevice(createDeviceDto);
    return {
      message: 'Устройство успешно добавлено',
      device: {
        id: device.id,
        name: device.name,
      },
    };
  }

  @Post('update/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPER)
  async update(@Param('id') id: string, @Body() updateDeviceDto: UpdateDeviceDto) {
    const device = await this.devicessService.updateDevice(id, updateDeviceDto);
    return {
      message: 'Устройство успешно изменено',
      device: {
        id: device.id,
        name: device.name,
      },
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPER)
  async delete(@Param('id') deviceId: string): Promise<void> {
    await this.devicessService.deleteDevise(deviceId);
  }
}
