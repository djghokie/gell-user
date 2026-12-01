const assert = require('assert');
const _ = require('lodash');

const memberships = require('../../../member/snapshot/memberships');

const { memberFixture } = require('../fixture');

describe('web.memberships', function() {
	memberFixture();

	it('returns a USER\'s MEMBERs across TENANTs', async function() {
		await this.createMember('user@test.com', 'administrator', this.bluehour);
		await this.createMember('user@test.com', 'user', this.peaktravel);
		await this.createMember('other@test.com', 'user', this.peaktravel);

		const members$ = await memberships.effect({ params: { userId: 'user@test.com' }, deps: this.deps });

		assert.deepStrictEqual(_.map(members$, 'parentId').sort(), ['UNITTEST:BLUEHOUR', 'UNITTEST:PEAKTRAVEL']);
	})
})
