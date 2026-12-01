import assert from 'assert';
import _ from 'lodash';

import * as guest from '../domain/guest.js';

export const __metadata = {
	name: 'guest.initiate',
	description: 'initiates a new guest USER session',
	triggers: {
		effect: {
			transaction: 'JOIN'
		}
	}
}

export async function effect({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="guest.initiate")');

	const guest_ = guest.materialize();

	context.$txn.next({ operation: 'put', item: guest_ });

	return guest_;
}
