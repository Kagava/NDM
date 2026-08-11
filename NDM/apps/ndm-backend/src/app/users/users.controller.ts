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
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create.user.dto';
import { UpdateUserDto } from './dto/update.user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/role.decorator';
import { UserRole } from './enums/user-role';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  public getAll(
    @Query('search') search: string,
    @Query('domain') domain: string[],
    @Query('login') login: string[],
    @Query('role') role: string[],
    @Query('take') take: number,
    @Query('skip') skip: number,
    @Query('sort') sort: string[],
  ) {
    return this.usersService.findAll(
      search,
      domain || [],
      login || [],
      role || [],
      sort || [],
      Number(take) || 10,
      Number(skip) || 0,
    );
  }

  @Get('search')
  public getSearched(@Query('search') search: string) {
    return this.usersService.findForSearch(search);
  }

  @Get('roles')
  public getRoles() {
    return this.usersService.findAllRoles();
  }

  @Get(':id')
  public getSingle(@Param('id') userId: string) {
    return this.usersService.findOneById(userId);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async register(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.registerUser(createUserDto);
    return {
      message: 'Пользователь успешно зарегистрирован',
      user: {
        id: user.id,
        login: user.login,
        role: user.role,
      },
    };
  }

  @Post('update/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    const user = await this.usersService.updateUser(id, updateUserDto);
    return {
      message: 'Пользователь успешно изменен',
      user: {
        id: user.id,
        login: user.login,
        role: user.role,
      },
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async deleteUser(@Param('id') userId: string): Promise<void> {
    await this.usersService.deleteUser(userId);
  }
}
