import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
	verbose: true,
	preset: 'ts-jest',
	transform: {},
	moduleNameMapper: {
		'^(\\.\\.?/.*)\\.js$': '$1',
	},
	extensionsToTreatAsEsm: ['.ts'],
	// rootDir: './tests',
	testRegex: '.e2e-spec.ts$',
};

export default config;
