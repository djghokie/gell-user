const assert = require('assert');

const { default: State } = require('gell-state');

const ecosystem = require('gell-namespace/domain/ecosystem');
const application = require('gell-namespace/domain/application');
const createApplication = require('gell-namespace/action/create');

const create = require('../../event/create');

describe('web.user.create', function() {
	let app, caller;

	beforeEach(async function() {
		this.createApplication = async id => {
			const app_ = await createApplication.effect({
				params: {
					relativeId: id
				},
				context: {
					type: application.TYPE,
					parent_: ecosystem.materialize({ id: 'UNITTEST' })
				},
				deps: this.deps
			});

			await this.store.save(app_);

			return app_;
		}

		app = await this.createApplication('ADMIN');

		caller = new State();
		caller.set('parentId', app.snapshotAttribute('id'));
		caller.set('namespaceId', 'UNITTEST:BLUEHOUR');
	})

	describe('action', function() {
		describe('application parameter', function() {
			beforeEach(function() {
				this.createUser = async (email, role, applicationId) => {
					const $txn = this.store.write();

					const user_ = await create.action({
						caller,
						params: {
							email,
							role,
							applicationId
						},
						context: {
							$txn
						},
						deps: this.deps
					});

					await $txn.return().value;

					return user_;
				}
			})

			it('returns created user', async function() {
				const user_ = await this.createUser('user@test.com', 'admin', 'UNITTEST:ADMIN');

				assert(user_);
			})

			it('fails if application does not exist', function() {
				return assert.rejects(z => this.createUser('user@test.com', 'admin', 'UNITTEST:WEB'));
			})

			it('saves user namespaced by the application', async function() {
				const user_ = await this.createUser('user@test.com', 'admin', 'UNITTEST:ADMIN');

				const [user$] = this.store.select({ id: user_.snapshotAttribute('id') });

				assert.strictEqual(user$.type, 'UNITTEST:ADMIN::WEB#USER');
				assert.strictEqual(user$.parentId, 'UNITTEST:ADMIN');
			})

			it('saves user without roles', async function() {
				const user_ = await this.createUser('user@test.com', 'admin', 'UNITTEST:ADMIN');

				const [user$] = this.store.select({ id: user_.snapshotAttribute('id') });

				assert.strictEqual(user$.roles, undefined);
				assert.strictEqual(user$.namespaceId, undefined);
			})
		})

		describe('caller', function() {
			beforeEach(function() {
				this.createUser = (email, role) => create.action({
					params: {
						email,
						role
					},
					caller,
					deps: this.deps
				});
			})

			it('returns created user', async function() {
				const user$ = (await this.createUser('user@test.com', 'admin')).snapshot();

				assert.strictEqual(user$.type, 'UNITTEST:ADMIN::WEB#USER');
				assert.strictEqual(user$.parentId, 'UNITTEST:ADMIN');
			})

			it('without types', async function() {
				delete this.deps._dependencies.types;

				const user$ = (await this.createUser('user@test.com', 'admin')).snapshot();

				assert.strictEqual(user$.type, 'WEB#USER');
				assert.strictEqual(user$.parentId, 'UNITTEST:ADMIN');
			})
		})

		describe('context', function() {
			let ops;

			beforeEach(async function() {
				ops = await this.createApplication('OPS');

				caller.remove('parentId');

				this.createUser = (email, role) => create.action({
					params: {
						email,
						role
					},
					context: {
						application: ops
					},
					caller,
					deps: this.deps
				});
			})

			it('returns created user', async function() {
				const user$ = (await this.createUser('user@test.com', 'admin')).snapshot();

				assert.strictEqual(user$.type, 'UNITTEST:OPS::WEB#USER');
				assert.strictEqual(user$.parentId, 'UNITTEST:OPS');
			})
		})
	})
})
