const assert = require('assert');

const { default: State } = require('gell-state');

const application = require('gell-namespace/domain/application');

const add = require('../../../member/event/add');
const memberships = require('../../../member/snapshot/memberships');

const { APPLICATION_ID, MEMBER_TYPE, memberFixture } = require('../fixture');

describe('web.member.add', function() {
	memberFixture();

	let caller;

	beforeEach(async function() {
		await this.store.save(application.materialize({ id: APPLICATION_ID, name: 'Unit Test Admin' }));

		caller = new State();
		caller.set('userId', 'admin@test.com');
		caller.set('tenantId', 'UNITTEST:BLUEHOUR');
		caller.set('role', 'administrator');

		this.addMember = async (email, role='user') => {
			const $txn = this.store.write();

			const member_ = await add.action({ params: { email, role }, context: { $txn }, caller, deps: this.deps });

			await $txn.return().value;

			return member_;
		}
	})

	it('creates the USER and its MEMBER in the caller\'s TENANT', async function() {
		const member_ = await this.addMember('New@Test.com');

		const [member$] = this.store.select({ id: member_.snapshotAttribute('id') });
		assert.strictEqual(member$.type, MEMBER_TYPE);
		assert.strictEqual(member$.parentId, 'UNITTEST:BLUEHOUR');
		assert.strictEqual(member$.userId, 'new@test.com');
		assert.strictEqual(member$.role, 'user');

		const users$ = this.store.select({ userId: 'new@test.com', parentId: APPLICATION_ID });
		assert.strictEqual(users$.length, 1);
	})

	it('reuses an existing USER', async function() {
		await this.addMember('user@test.com');

		caller.set('tenantId', 'UNITTEST:PEAKTRAVEL');
		await this.addMember('user@test.com', 'administrator');

		const users$ = this.store.select({ userId: 'user@test.com', parentId: APPLICATION_ID });
		assert.strictEqual(users$.length, 1);

		const members$ = await memberships.effect({ params: { userId: 'user@test.com' }, deps: this.deps });
		assert.strictEqual(members$.length, 2);
	})

	it('rejects a duplicate MEMBER', async function() {
		await this.addMember('user@test.com');

		await assert.rejects(this.addMember('user@test.com'), /member already exists/);
	})
})
