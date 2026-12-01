import assert from 'assert';
import _ from 'lodash';

import lookup from 'gell-session/snapshot/lookup.js';
import update from 'gell-session/event/update.js';

import * as user from '../domain/user.js';

export const __metadata = {
	name: 'user.update',
	description: 'updates a single USER attribute',
	triggers: {
		action: {
			params: {
				id: 'uuid',
				attribute: 'string',
				value: 'any'
			},
			transaction: 'JOIN'
		}
	}
}

async function doUpdate(id, attribute, value, $txn, deps) {
	const user_ = await lookup.effect({
		params: {
			key: {
				type: user.TYPE,
				id
			},
			failIfNotFound: true,
			materialize: true
		},
		context: {
			materialize: user.materialize
		},
		deps
	});

	return update.effect({
		params: {
			attribute,
			value
		},
		context: {
			session_: user_,
			$txn
		},
		deps
	});
}

export async function action({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="user.update")');

	const { id, attribute, value } = params;

	return doUpdate(id, attribute, value, context.$txn, deps);
}
