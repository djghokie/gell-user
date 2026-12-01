import assert from 'assert';
import _ from 'lodash';

import * as role from '../domain/role.js';

export const __metadata = {
	name: 'role.assign',
	description: 'assigns a role to a user',
	triggers: {
		action: {
			params: {
				userId: 'uuid',
				roleId: 'string'
			},
			transaction: 'JOIN'
		}
	}
}

async function doAssign(userId, roleId, $txn, deps) {
	const { logger, store } = deps.resolve('logger', 'store');

	logger.info(`assigning role (roleId=${roleId}) to user (id=${userId})`);

	const assigned$ = await store.drain('roles.user', { userId });
	const existing$ = assigned$.find(role$ => role$.roleId === roleId);

	if (existing$?.enabled) return role.materialize(existing$);

	const role_ = role.materialize(existing$ || { roleId, userId });
	role_.set('enabled', true);
	role_.set('updatedTs', Date.now());

	$txn.next({ operation: 'put', item: role_ });

	return role_;
}

export async function action({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="role.assign")');

	const { userId, roleId } = params;

	return doAssign(userId, roleId, context.$txn, deps);
}
