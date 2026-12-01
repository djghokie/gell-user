const assert = require('assert');

const tenant = require('gell-namespace/domain/tenant');

const create = require('../../../member/event/create');

const { MEMBER_TYPE, memberFixture } = require('../fixture');

describe('web.member.create', function() {
	memberFixture();

	describe('action', function() {
		it('returns MEMBER', async function() {
			const member_ = await this.createMember();

			assert(member_);
		})

		it('saves MEMBER namespaced by the APPLICATION', async function() {
			const member_ = await this.createMember();

			const [member$] = this.store.select({ id: member_.snapshotAttribute('id') });

			assert.strictEqual(member$.type, MEMBER_TYPE);
			assert.strictEqual(member$.parentId, 'UNITTEST:BLUEHOUR');
			assert.strictEqual(member$.userId, 'user@test.com');
			assert.strictEqual(member$.role, 'administrator');
			assert(member$.activeTs);
		})

		it('ignores a type parameter', async function() {
			const $txn = this.store.write();

			const member_ = await create.action({
				params: {
					parentId: this.bluehour.snapshotAttribute('id'),
					userId: 'user@test.com',
					role: 'administrator',
					type: 'SOMETHING#ELSE'
				},
				context: { $txn },
				deps: this.deps
			});

			await $txn.return().value;

			assert.strictEqual(member_.snapshotAttribute('type'), MEMBER_TYPE);
		})

		it('same USER can be a MEMBER of multiple TENANTs', async function() {
			await this.createMember('user@test.com', 'administrator', this.bluehour);
			await this.createMember('user@test.com', 'user', this.peaktravel);

			const members$ = this.store.select({ type: MEMBER_TYPE, userId: 'user@test.com' });

			assert.strictEqual(members$.length, 2);
		})

		it('fails if MEMBER already exists', async function() {
			await this.createMember();

			await assert.rejects(z => this.createMember(), /member already exists/);
		})

		it('fails if TENANT does not exist', async function() {
			const missing_ = tenant.materialize({ id: 'UNITTEST:MISSING' });

			await assert.rejects(z => this.createMember('user@test.com', 'administrator', missing_));
		})

		it('requires role', async function() {
			await assert.rejects(z => this.createMember('user@test.com', ''), /role is required/);
		})
	})

	describe('effect', function() {
		beforeEach(function() {
			this.createMemberEffect = async (context={}) => {
				const $txn = this.store.write();

				const member_ = await create.effect({
					params: {
						userId: 'user@test.com',
						role: 'administrator'
					},
					context: Object.assign({ parent_: this.bluehour, $txn }, context),
					deps: this.deps
				});

				await $txn.return().value;

				return member_;
			}
		})

		it('saves MEMBER under the TENANT', async function() {
			const member_ = await this.createMemberEffect();

			const [member$] = this.store.select({ id: member_.snapshotAttribute('id') });

			assert.strictEqual(member$.type, MEMBER_TYPE);
			assert.strictEqual(member$.parentId, 'UNITTEST:BLUEHOUR');
		})

		it('namespaceId overrides the registered namespace', async function() {
			const member_ = await this.createMemberEffect({ namespaceId: 'UNITTEST:OTHER' });

			assert.strictEqual(member_.snapshotAttribute('type'), 'UNITTEST:OTHER::WEB#MEMBER');
		})
	})
})
