import type { NextFunction, Request, Response } from 'express';
import 'reflect-metadata';

import type { IExceptionFilter } from './exception.filter.interface.js';
import { HTTPError } from './http-error.class.js';
import { inject, injectable } from 'inversify';
import { TYPES } from '../types.js';
import type { ILogger } from '../logger/logger.interface.js';

@injectable()
export class ExceptionFilter implements IExceptionFilter {
	constructor(@inject(TYPES.LoggerService) private logger: ILogger) {}

	catch(err: Error | HTTPError, req: Request, res: Response, _next: NextFunction): void {
		if (err instanceof HTTPError) {
			this.logger.error(`[${err.context}] Error ${err.statusCode} : ${err.message}`);

			res.status(err.statusCode).send({ err: err.message });
		} else {
			this.logger.error(`${err.message}`);

			res.status(500).send({ err: err.message });
		}
	}
}
