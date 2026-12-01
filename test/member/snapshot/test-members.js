const assert = require('assert');
const _ = require('lodash');

const { default: State } = require('gell-state');

const members = require('../../../member/snapshot/members');

const { memberFixture } = require('../fixture');

function caller(attributes) {
	const caller_ = new State();
	Object.entries(attributes).forEach(([k, v]) => caller_.set(k, v));

	return caller_;
}

describe('web.members', function() {
	memberFixture();

	it('returns MEMBERs of a TENANT', async function() {
		await this.createMember('one@test.com', 'administrator', this.bluehour);
		await this.createMember('two@test.com', 'user', this.bluehour);
		await this.createMember('three@test.com', 'user', this.peaktravel);

		const members$ = await members.effect({ params: { tenantId: 'UNITTEST:BLUEHOUR' }, deps: this.deps });

		assert.deepStrictEqual(_.map(members$, 'userId').sort(), ['one@test.com', 'two@test.com']);
	})

	it('api returns MEMBERs of the caller\'s TENANT only', async function() {
		await this.createMember('one@test.com', 'administrator', this.bluehour);
		await this.createMember('three@test.com', 'user', this.peaktravel);

		const caller_ = caller({ userId: 'one@test.com', tenantId: 'UNITTEST:PEAKTRAVEL', role: 'user' });

		const members$ = await members.api({ params: { tenantId: 'UNITTEST:BLUEHOUR' }, caller: caller_, deps: this.deps });

		assert.deepStrictEqual(_.map(members$, 'userId'), ['three@test.com']);
	})

	it('api requires a caller TENANT', async function() {
		const caller_ = caller({ userId: 'one@test.com' });

		await assert.rejects(members.api({ caller: caller_, deps: this.deps }), /caller tenantId is required/);
	})
})
