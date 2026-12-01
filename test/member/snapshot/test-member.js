const assert = require('assert');

const application = require('gell-namespace/domain/application');

const lookup = require('../../../member/snapshot/member');

const { APPLICATION_ID, MEMBER_TYPE, memberFixture } = require('../fixture');

describe('web.member.lookup', function() {
	memberFixture();

	beforeEach(async function() {
		await this.createMember('user@test.com', 'administrator', this.bluehour);
	})

	it('returns MEMBER for TENANT and USER', async function() {
		const member_ = await lookup.effect({
			params: { tenantId: 'UNITTEST:BLUEHOUR', userId: 'user@test.com' },
			deps: this.deps
		});

		assert.strictEqual(member_.snapshotAttribute('role'), 'administrator');
	})

	it('returns nothing for a TENANT the USER is not a MEMBER of', async function() {
		const member_ = await lookup.effect({
			params: { tenantId: 'UNITTEST:PEAKTRAVEL', userId: 'user@test.com' },
			deps: this.deps
		});

		assert.strictEqual(member_, undefined);
	})

	it('application (context) namespaces the lookup', async function() {
		this.types.set('namespace', undefined, 'APPLICATION');

		const member_ = await lookup.effect({
			params: { tenantId: 'UNITTEST:BLUEHOUR', userId: 'user@test.com' },
			context: { application: application.materialize({ id: APPLICATION_ID }).snapshot() },
			deps: this.deps
		});

		assert(member_);
		assert.strictEqual(member_.snapshotAttribute('type'), MEMBER_TYPE);
	})
})
