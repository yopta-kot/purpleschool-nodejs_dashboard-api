import { inject, injectable } from 'inversify';
import type { UserLoginDto } from './dto/user-login.dto.js';
import type { UserRegisterDto } from './dto/user-register.dto.js';
import { User } from './user.entity.js';
import type { IUsersService } from './users.service.interface.js';
import { TYPES } from '../types.js';
import type { IConfigService } from '../config/config.service.interface.js';
import type { IUsersRepository } from './users.repository.interface.js';
import type { UserModel } from '../generated/prisma/client.js';

@injectable()
export class UsersService implements IUsersService {
	constructor(
		@inject(TYPES.ConfigService) private configService: IConfigService,
		@inject(TYPES.UsersRepository) private userRepository: IUsersRepository,
	) {}

	async createUser({ email, name, password }: UserRegisterDto): Promise<UserModel | null> {
		const newUser = new User(email, name);
		const salt = this.configService.get('SALT');

		await newUser.setPassword(password, Number(salt));

		const existedUser = await this.userRepository.find(email);
		if (existedUser) {
			return null;
		}

		return this.userRepository.create(newUser);
	}

	async validateUser({ email, password }: UserLoginDto): Promise<boolean> {
		const existedUser = await this.userRepository.find(email);

		if (!existedUser) {
			return false;
		}

		const user = new User(existedUser.email, existedUser.name, existedUser.password);

		return user.comparePassword(password);
	}

	getUserInfo(email: string): Promise<UserModel | null> {
		return this.userRepository.find(email);
	}
}
