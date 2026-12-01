const { default: DependencyContainer } = require('gell-dependency/container');
const { compile } = require('gell-domain/type/compiler');
const Store = require('gell-aws-dynamodb/mock/store');

const operations = require('gell-session/dynamodb/operations');
const sessionQueries = require('gell-session/dynamodb/queries');
const userQueries = require('../dynamodb/queries');

exports.mochaGlobalSetup = z => {}

exports.mochaGlobalTeardown = z => {}

function beforeAll() {
	const logger = { info() {}, debug() {}, warn() {}, error() {} };

	this.logger = logger;

	this.deps = new DependencyContainer({
		logger,
		TYPES: compile(),
	});

	this.event = params => ({ source: {}, context: {}, params, deps: this.deps });
}

function setupContext() {
	this.deps = this.deps.branch();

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
