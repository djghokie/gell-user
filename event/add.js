import assert from 'assert';
import _ from 'lodash';

import activate from 'gell-session/event/activate.js';

import * as user from '../domain/user.js';

export const __metadata = {
	name: 'user.add',
	description: 'adds an active USER',
	triggers: {
		action: {
			transaction: 'JOIN'
		}
	}
}

async function doAdd($txn, deps) {
	const user_ = user.materialize();

	await activate.effect({
		context: {
			session_: user_
		},
		deps
	});

	$txn.next({ operation: 'put', item: user_ });

	return user_;
}

export async function action({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="user.add")');

	return doAdd(context.$txn, deps);
}
