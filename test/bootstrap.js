import DependencyContainer from 'gell-dependency/container';
import { compile } from 'gell-domain/type/compiler';
import Store from 'gell-aws-dynamodb/mock/store.js';
import { Types } from 'gell-registry/types';

import application from 'gell-namespace/domain/application.js';
import tenant from 'gell-namespace/domain/tenant.js';

import * as user from '../domain/user.js';
import * as member from '../domain/member.js';

import operations from 'gell-session/dynamodb/operations.js';
import sessionQueries from 'gell-session/dynamodb/queries.js';
import * as userQueries from '../dynamodb/queries.js';

export const mochaGlobalSetup = z => {}

export const mochaGlobalTeardown = z => {}

function beforeAll() {
	const logger = { info() {}, debug() {}, warn() {}, error() {} };

	this.logger = logger;

	this.rootDeps = new DependencyContainer({
		logger,
		TYPES: compile(),
	});

	this.event = params => ({ source: {}, context: {}, params, deps: this.deps });
}

function setupTypes(deps) {
	const types = new Types();
	types.register(tenant.TYPE, tenant.model);
	types.register(application.TYPE, application.model);
	types.register(user.TYPE, user.model);
	types.register(member.TYPE, member.model, 'APPLICATION');

	deps.define('types', types);
}

function setupContext() {
	this.deps = this.rootDeps.branch();

	setupTypes(this.deps);

	const store = new Store('id', undefined, this.deps);
	store.operations.registerModule(operations);
	[sessionQueries, userQueries].forEach(mod => store.queries.registerModule(mod));

	this.store = store;

	this.deps.define('store', store);
}

export const mochaHooks = {
	beforeAll: [beforeAll],
	beforeEach: [setupContext]
}
