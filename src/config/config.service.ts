import { config, type DotenvConfigOutput, type DotenvParseOutput } from 'dotenv';
import type { IConfigService } from './config.service.interface.js';
import { inject, injectable } from 'inversify';
import { TYPES } from '../types.js';
import type { ILogger } from '../logger/logger.interface.js';

@injectable()
export class ConfigService implements IConfigService {
	private _config: DotenvParseOutput;

	constructor(@inject(TYPES.LoggerService) loggerService: ILogger) {
		const result: DotenvConfigOutput = config();

		if (result.error) {
			loggerService.error('Не удалось прочитать файл .env или он отсутствует');
		} else {
			loggerService.log(result.parsed ? 'Конфигурация загружена' : 'Файл пустой');
			this._config = result.parsed ?? {};
		}
	}

	get(key: string | number): string {
		return this._config[key] ?? '';
	}
}
