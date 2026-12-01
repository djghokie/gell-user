const assert = require('assert');

const update = require('../../../member/event/update');

const { memberFixture } = require('../fixture');

describe('web.member.update', function() {
	memberFixture();

	it('updates role', async function() {
		const member_ = await this.createMember();
		const id = member_.snapshotAttribute('id');

		const $txn = this.store.write();

		await update.action({
			params: {
				id,
				attribute: 'role',
				value: 'user'
			},
			context: { $txn },
			deps: this.deps
		});

		await $txn.return().value;

		const [member$] = this.store.select({ id });

		assert.strictEqual(member$.role, 'user');
	})
})
