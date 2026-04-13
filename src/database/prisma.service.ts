import { PrismaBetterSQLite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client.js';
import { inject, injectable } from 'inversify';
import { TYPES } from '../types.js';
import type { IConfigService } from '../config/config.service.interface.js';
import type { ILogger } from '../logger/logger.interface.js';

@injectable()
export class PrismaService {
	client: PrismaClient;

	constructor(
		@inject(TYPES.ConfigService) configService: IConfigService,
		@inject(TYPES.LoggerService) private logger: ILogger,
	) {
		const adapter = new PrismaBetterSQLite3({ url: configService.get('DATABASE_URL') });

		this.client = new PrismaClient({ adapter });
	}

	async connect(): Promise<void> {
		try {
			await this.client.$connect();

			this.logger.log('Успешно подключились к БД');
		} catch (e) {
			if (e instanceof Error) {
				this.logger.error(`Ошибка подключения к БД: ${e.message}`);
			}
		}
	}

	async disconnect(): Promise<void> {
		await this.client.$disconnect();
	}
}
