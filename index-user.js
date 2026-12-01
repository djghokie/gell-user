import assert from 'assert';

import State from 'gell-state';

import * as user from './snapshot/user.js';

export default function* userIndex(deps) {
	async function lookupUser(userId) {
		return user.effect({
			params: {
				id: userId
			},
			deps
		});
	}

	const config = new State();

	let key = yield config;
	
	while (true) {
		const { id } = key;

		key = yield id ? lookupUser(id) : undefined;
	}
}