import type { NextFunction, Request, Response, Router } from 'express';
import type { IMiddleware } from './middleware.interface.js';

export interface IControllerRoute {
	path: string;
	method: keyof Pick<Router, 'get' | 'post' | 'patch' | 'put' | 'delete'>;
	cb: (req: Request, res: Response, next: NextFunction) => void;
	middleware?: IMiddleware[];
}
