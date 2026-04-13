import type { NextFunction, Request, Response } from 'express';
import { BaseController } from '../common/base.controller.js';
import { HTTPError } from '../errors/http-error.class.js';
import { inject, injectable } from 'inversify';
import { TYPES } from '../types.js';
import type { ILogger } from '../logger/logger.interface.js';
import 'reflect-metadata';
import type { IUsersController } from './users.controller.interface.js';
import { UserLoginDto } from './dto/user-login.dto.js';
import { UserRegisterDto } from './dto/user-register.dto.js';
import type { IUsersService } from './users.service.interface.js';
import { ValidateMiddleware } from '../common/validate.middleware.js';
import jsonwebtoken from 'jsonwebtoken';
import type { IConfigService } from '../config/config.service.interface.js';
import { AuthGuard } from '../common/auth.guard.js';

@injectable()
export class UserController extends BaseController implements IUsersController {
	constructor(
		@inject(TYPES.LoggerService) loggerService: ILogger,
		@inject(TYPES.UsersService) private userService: IUsersService,
		@inject(TYPES.ConfigService) private configService: IConfigService,
	) {
		super(loggerService);

		this.bindRoutes([
			{
				path: '/login',
				method: 'post',
				cb: this.login,
				middleware: [new ValidateMiddleware(UserLoginDto)],
			},
			{
				path: '/register',
				method: 'post',
				cb: this.register,
				middleware: [new ValidateMiddleware(UserRegisterDto)],
			},
			{
				path: '/info',
				method: 'get',
				cb: this.info,
				middleware: [new AuthGuard()],
			},
		]);
	}

	async login(
		req: Request<object, object, UserLoginDto>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		const result = await this.userService.validateUser(req.body);

		if (!result) {
			return next(new HTTPError(401, 'Ошибка авторизации', 'UserController.login'));
		}

		const jwt = await this.signJWT(req.body.email, this.configService.get('JWT_SECRET'));

		this.ok(res, { token: jwt });
	}

	async register(
		{ body }: Request<object, object, UserRegisterDto>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		const result = await this.userService.createUser(body);

		if (!result) {
			return next(new HTTPError(422, 'Incorrect user'));
		}

		const { password, ...createdUser } = result;

		this.created(res).json(createdUser);
	}

	async info(
		{ user }: Request<object, object, UserRegisterDto>,
		res: Response,
		_next: NextFunction,
	): Promise<void> {
		const userInfo = await this.userService.getUserInfo(user);

		this.ok(res, { id: userInfo?.id, email: userInfo?.email });
	}

	private signJWT(email: string, secret: string): Promise<string> {
		return new Promise<string>((resolve, reject) => {
			jsonwebtoken.sign(
				{
					email,
					iat: Math.floor(Date.now() / 1000),
				},
				secret,
				{
					algorithm: 'HS256',
				},
				(err, token) => {
					if (err) {
						reject(err);
					}

					resolve(token as string);
				},
			);
		});
	}
}
