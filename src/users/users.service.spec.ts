import { describe, beforeAll, it, jest, expect } from '@jest/globals';
import { Container } from 'inversify';
import type { IConfigService } from '../config/config.service.interface.js';
import type { IUsersRepository } from './users.repository.interface.js';
import type { IUsersService } from './users.service.interface.js';
import { TYPES } from '../types.js';
import { UsersService } from './users.service.js';
import type { User } from './user.entity.js';
import type { UserModel } from '../generated/prisma/client.js';
import type { UsersRepository } from './users.repository.js';

const ConfigServiceMock: IConfigService = {
	get: jest.fn<IConfigService['get']>(),
};

const UsersRepositoryMock: IUsersRepository = {
	create: jest.fn<IUsersRepository['create']>(),
	find: jest.fn<IUsersRepository['find']>(),
};

const container = new Container();
let configService: IConfigService;
let usersRepository: IUsersRepository;
let usersService: IUsersService;

beforeAll(() => {
	container.bind<IUsersService>(TYPES.UsersService).to(UsersService);
	container.bind<IConfigService>(TYPES.ConfigService).toConstantValue(ConfigServiceMock);
	container.bind<IUsersRepository>(TYPES.UsersRepository).toConstantValue(UsersRepositoryMock);

	configService = container.get<IConfigService>(TYPES.ConfigService);
	usersRepository = container.get<IUsersRepository>(TYPES.UsersRepository);
	usersService = container.get<IUsersService>(TYPES.UsersService);
});

let createdUser: UserModel | null;

describe('User Service', () => {
	it('createUser', async () => {
		configService.get = jest.fn<IConfigService['get']>().mockReturnValueOnce('1');
		usersRepository.create = jest.fn<IUsersRepository['create']>().mockImplementationOnce(
			(user: User): Promise<UserModel> =>
				Promise.resolve({
					id: 1,
					email: user.email,
					name: user.name,
					password: user.password,
				}),
		);

		createdUser = await usersService.createUser({
			email: 'a@a.ru',
			name: 'Max',
			password: '123',
		});

		expect(createdUser?.id).toEqual(1);
		expect(createdUser?.email).toEqual('a@a.ru');
		expect(createdUser?.name).toEqual('Max');
	});

	it('validateUser - success', async () => {
		usersRepository.find = jest
			.fn<UsersRepository['find']>()
			.mockReturnValueOnce(Promise.resolve(createdUser));

		const res = await usersService.validateUser({
			email: 'a@a.ru',
			password: '123',
		});

		expect(res).toBeTruthy();
	});

	it('validateUser - wrong password', async () => {
		usersRepository.find = jest
			.fn<UsersRepository['find']>()
			.mockReturnValueOnce(Promise.resolve(createdUser));

		const res = await usersService.validateUser({
			email: 'a@a.ru',
			password: '1234',
		});

		expect(res).toBeFalsy();
	});

	it('validateUser - wrong user', async () => {
		usersRepository.find = jest
			.fn<UsersRepository['find']>()
			.mockReturnValueOnce(Promise.resolve(null));

		const res = await usersService.validateUser({
			email: 'a2@a.ru',
			password: '1234',
		});

		expect(res).toBeFalsy();
	});
});
