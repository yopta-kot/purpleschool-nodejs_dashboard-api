import type { Request, Response, NextFunction } from 'express';
import type { IMiddleware } from './middleware.interface.js';
import jsonwebtoken from 'jsonwebtoken';

export class AuthMiddleware implements IMiddleware {
	constructor(private jwtSecret: string) {}

	execute(req: Request, res: Response, next: NextFunction): void {
		if (req.headers.authorization) {
			const [, token] = req.headers.authorization.split(' ');

			jsonwebtoken.verify(token ?? '', this.jwtSecret, (err, payload) => {
				if (err) {
					next();
				} else if (payload && typeof payload !== 'string') {
					req.user = payload.email;

					next();
				}
			});
		} else {
			next();
		}
	}
}
