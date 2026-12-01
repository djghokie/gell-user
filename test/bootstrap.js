const { default: DependencyContainer } = require('gell-dependency/container');
const { compile } = require('gell-domain/type/compiler');
const Store = require('gell-aws-dynamodb/mock/store');
const { Types } = require('gell-registry/types');

const application = require('gell-namespace/domain/application');
const tenant = require('gell-namespace/domain/tenant');

const user = require('../domain/user');
const member = require('../member/domain/member');

const operations = require('gell-session/dynamodb/operations');
const sessionQueries = require('gell-session/dynamodb/queries');
const userQueries = require('../dynamodb/queries');

exports.mochaGlobalSetup = z => {}

exports.mochaGlobalTeardown = z => {}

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

exports.mochaHooks = {
	beforeAll: [beforeAll],
	beforeEach: [setupContext]
}
