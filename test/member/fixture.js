const tenant = require('gell-namespace/domain/tenant');

const create = require('../../member/event/create');

const APPLICATION_ID = 'UNITTEST:ADMIN';
const MEMBER_TYPE = `${APPLICATION_ID}::WEB#MEMBER`;

function memberFixture() {
	beforeEach(async function() {
		this.types = this.deps.resolveSingle('types');
		this.types.set('namespace', APPLICATION_ID, 'APPLICATION');

		this.bluehour = tenant.materialize({ id: 'UNITTEST:BLUEHOUR', name: 'Blue Hour' });
		this.peaktravel = tenant.materialize({ id: 'UNITTEST:PEAKTRAVEL', name: 'Peak Travel' });

		await this.store.save(this.bluehour);
		await this.store.save(this.peaktravel);

		this.createMember = async (userId='user@test.com', role='administrator', tenant_=this.bluehour) => {
			const $txn = this.store.write();

			const member_ = await create.action({
				params: {
					parentId: tenant_.snapshotAttribute('id'),
					userId,
					role
				},
				context: { $txn },
				deps: this.deps
			});

			await $txn.return().value;

			return member_;
		}
	})
}

module.exports = {
	APPLICATION_ID,
	MEMBER_TYPE,
	memberFixture
}
