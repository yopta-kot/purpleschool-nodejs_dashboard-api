import type { UserModel } from '../generated/prisma/client.js';
import type { User } from './user.entity.js';

export interface IUsersRepository {
	create: (user: User) => Promise<UserModel>;
	find: (email: string) => Promise<UserModel | null>;
}
