import { inject, injectable } from 'inversify';
import type { UserModel } from '../generated/prisma/client.js';
import type { User } from './user.entity.js';
import type { IUsersRepository } from './users.repository.interface.js';
import { TYPES } from '../types.js';
import type { PrismaService } from '../database/prisma.service.js';

@injectable()
export class UsersRepository implements IUsersRepository {
	constructor(@inject(TYPES.PrismaService) private prismaServer: PrismaService) {}

	async create({ email, name, password }: User): Promise<UserModel> {
		return this.prismaServer.client.userModel.create({
			data: {
				email,
				name,
				password,
			},
		});
	}

	async find(email: string): Promise<UserModel | null> {
		return this.prismaServer.client.userModel.findFirst({
			where: { email },
		});
	}
}
