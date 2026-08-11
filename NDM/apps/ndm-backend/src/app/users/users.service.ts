import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, In, Repository } from 'typeorm';
import { hash } from 'bcrypt';
import { User } from './data/user.entity';
import { CreateUserDto } from './dto/create.user.dto';
import { UpdateUserDto } from './dto/update.user.dto';
import { RefreshToken } from './data/refresh-token.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  async registerUser(createUserDto: CreateUserDto): Promise<User> {
    const { login, email, password } = createUserDto;
    const existingUser = await this.usersRepository.findOne({
      where: [{ login }, { email }],
    });
    if (existingUser) {
      throw new ConflictException('Пользователь с таким именем или email уже существует');
    }
    const saltRounds = 10;
    const hashedPassword = await hash(password, saltRounds);
    const user = this.usersRepository.create({ ...createUserDto, password: hashedPassword });
    return this.usersRepository.save(user);
  }

  async findAll(
    search: string,
    domain: string[],
    login: string[],
    role: string[],
    sort: string[],
    take: number,
    skip: number,
  ): Promise<User[]> {
    const qb = this.usersRepository.createQueryBuilder('user');
    const conditionsSerch: string[] = [];
    const parametersSearch: Record<string, string> = {};
    if (search) {
      const paramNameLog = `login_search`;
      const paramNameEmail = `email__search`;
      conditionsSerch.push(`user.login LIKE :${paramNameLog}`);
      conditionsSerch.push(`user.email LIKE :${paramNameEmail}`);
      parametersSearch[paramNameLog] = `%${search}%`;
      parametersSearch[paramNameEmail] = `%${search}%`;
    }
    qb.where(conditionsSerch.join(' OR '), parametersSearch);

    const logins = Array.isArray(login) ? login : [login];
    const conditionsLogin: string[] = [];
    const parametersLogin: Record<string, string> = {};
    logins.forEach((item, index) => {
      const paramName = `login_${index}`;
      conditionsLogin.push(`user.login LIKE :${paramName}`);
      parametersLogin[paramName] = `%${item}%`;
    });
    if (conditionsLogin.length > 0) {
      qb.andWhere(`(${conditionsLogin.join(' OR ')})`, parametersLogin);
    }

    const domains = Array.isArray(domain) ? domain : [domain];
    const conditionsDomain: string[] = [];
    const parametersDomain: Record<string, string> = {};
    domains.forEach((item, index) => {
      const paramName = `email_${index}`;
      conditionsDomain.push(`user.email LIKE :${paramName}`);
      parametersDomain[paramName] = `%${item}%`;
    });
    if (conditionsDomain.length > 0) {
      qb.andWhere(`(${conditionsDomain.join(' OR ')})`, parametersDomain);
    }
    const roles = Array.isArray(role) ? role : [role];
    const conditionsRoles: string[] = [];
    const parametersRoles: Record<string, string> = {};
    roles.forEach((item, index) => {
      const paramName = `role_${index}`;
      conditionsRoles.push(`user.role = :${paramName}`);
      parametersRoles[paramName] = item;
    });
    if (conditionsRoles.length > 0) {
      qb.andWhere(`(${conditionsRoles.join(' OR ')})`, parametersRoles);
    }
    const sortingKeys = Array.isArray(sort) ? sort : [sort];
    const allowedSort = ['id', 'login', 'email', 'role'];
    sortingKeys.forEach((item, index) => {
      const devidedItem = item.split(':');
      const devided2 = devidedItem[1] as 'ASC' | 'DESC';
      if (allowedSort.includes(devidedItem[0])) {
        if (index === 0) {
          qb.orderBy(`user.${devidedItem[0]}`, `${devided2}`);
        } else {
          qb.addOrderBy(`user.${devidedItem[0]}`, `${devided2}`);
        }
      }
    });
    qb.select(['user.id', 'user.login', 'user.email', 'user.role']);
    qb.skip(skip);
    qb.take(take);
    return qb.getMany();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOneBy({ id: id });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    await this.usersRepository.update(id, updateUserDto);
    return this.findOne(id);
  }

  async deleteUser(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }

  async findOneById(userId: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    let resultUser = null;
    if (user) {
      resultUser = {
        id: user.id,
        login: user.login,
        email: user.email,
        role: user.role,
      } as User;
    }
    return resultUser;
  }

  async findOneByLogin(login: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: [{ login: login }, { email: login }],
    });
  }

  async findForSearch(search: string): Promise<Record<string, string>[] | null> {
    if (!search) {
      return new Promise((resolve) => {
        resolve(null);
      });
    }
    const whereCondition =
      search && search.trim() !== ''
        ? [{ login: ILike(`%${search}%`) }, { email: ILike(`%${search}%`) }]
        : {};

    const users = await this.usersRepository.find({
      select: { login: true, email: true },
      where: whereCondition,
    });
    const lowerSearch = search.toLowerCase();

    return users.flatMap((user) => {
      const matches: Record<string, string>[] = [];
      if (user.login?.toLowerCase().includes(lowerSearch)) matches.push({ login: user.login });
      if (user.email?.toLowerCase().includes(lowerSearch)) matches.push({ email: user.email });
      return matches;
    });
  }

  async findAllRoles(): Promise<number[]> {
    return await this.usersRepository
      .createQueryBuilder('user')
      .select('user.role', 'role')
      .addSelect('COUNT(user.role)', 'count')
      .groupBy('user.role')
      .getRawMany();
  }

  async createRefreshToken(refreshToken: RefreshToken): Promise<RefreshToken> {
    return this.refreshTokenRepository.save(refreshToken);
  }

  async findRefreshTokenByToken(token: string): Promise<RefreshToken | null> {
    return this.refreshTokenRepository.findOne({ where: { token } });
  }

  async revokeRefreshToken(tokenId: string): Promise<void> {
    await this.refreshTokenRepository.update(tokenId, { isRevoked: true });
  }

  async findRefreshTokensByUserId(userId: string): Promise<RefreshToken[]> {
    return this.refreshTokenRepository.find({ where: { userId, isRevoked: false } });
  }
}
