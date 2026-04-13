import { Logger, type ILogObj } from 'tslog';
import chalk from 'chalk';
import 'reflect-metadata';

import type { ILogger } from './logger.interface.js';
import { injectable } from 'inversify';

@injectable()
export class LoggerService implements ILogger {
	public logger: Logger<ILogObj>;

	constructor() {
		this.logger = new Logger({
			prettyLogTemplate:
				'{{yyyy}}.{{mm}}.{{dd}} {{hh}}:{{MM}}:{{ss}}:{{ms}} {{logLevelName}} {{name}}',
		});

		this.logger.settings.prettyLogStyles = {
			...this.logger.settings.prettyLogStyles,
			logLevelName: {
				'*': ['bold', 'black', 'bgWhiteBright', 'dim'],
				SILLY: ['bold', 'white'],
				TRACE: ['bold', 'whiteBright'],
				DEBUG: ['bold', 'green'],
				WARN: ['bold', 'yellow'],
				FATAL: ['bold', 'redBright'],
				INFO: ['bold', 'whiteBright', 'bgGreen'],
				ERROR: ['bold', 'whiteBright', 'bgRed'],
			},
		};
	}

	log(...args: unknown[]): void {
		this.logger.info(chalk.green(...args));
	}

	error(...args: unknown[]): void {
		// отправить в sentry
		this.logger.error(chalk.red(...args));
	}

	warn(...args: unknown[]): void {
		this.logger.warn(...args);
	}
}
