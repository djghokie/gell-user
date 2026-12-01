import assert from 'assert';
import _ from 'lodash';

import * as memberships from '../../../member/snapshot/memberships.js';

import { memberFixture } from '../fixture.js';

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
