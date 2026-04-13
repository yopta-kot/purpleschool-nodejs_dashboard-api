import express, { type Express } from 'express';
import type { Server } from 'http';
import 'reflect-metadata';
import bodyParser from 'body-parser';

import type { UserController } from './users/users.controller.js';
import type { ExceptionFilter } from './errors/exception.filter.js';
import type { ILogger } from './logger/logger.interface.js';
import { inject, injectable } from 'inversify';
import { TYPES } from './types.js';
import type { PrismaService } from './database/prisma.service.js';
import type { IConfigService } from './config/config.service.interface.js';
import { AuthMiddleware } from './common/auth.middleware.js';

@injectable()
export class App {
	app: Express;
	port: number;
	server: Server;

	constructor(
		@inject(TYPES.LoggerService) private logger: ILogger,
		@inject(TYPES.UserController) private userController: UserController,
		@inject(TYPES.ExceptionFilter) private exceptionFilter: ExceptionFilter,
		@inject(TYPES.PrismaService) private prismaServer: PrismaService,
		@inject(TYPES.ConfigService) private configService: IConfigService,
	) {
		this.app = express();
		this.port = 8000;
	}

	useMiddleware(): void {
		const authMiddleware = new AuthMiddleware(this.configService.get('JWT_SECRET'));

		this.app.use(bodyParser.json());
		this.app.use(authMiddleware.execute.bind(authMiddleware));
	}

	useRoutes(): void {
		this.app.use('/users', this.userController.router);
	}

	useExceptionFilters(): void {
		this.app.use(this.exceptionFilter.catch.bind(this.exceptionFilter)); // проверить
	}

	public async init(): Promise<void> {
		this.useMiddleware();
		this.useRoutes();
		this.useExceptionFilters();

		await this.prismaServer.connect();

		this.server = this.app.listen(this.port);

		this.logger.log(`Server running on localhost:${this.port}`);
	}

	public close(): void {
		this.server.close();
	}
}
