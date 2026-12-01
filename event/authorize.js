import assert from 'assert';
import _ from 'lodash';

export const __metadata = {
	name: 'browser.authorize',
	description: 'authorizes a BROWSER session by associating an application USER',
	triggers: {
		effect: {
			params: {
				userId: 'string'
			},
			context: {
				browser_: 'state'
			}
		}
	}
}

async function doAuthorize(userId, browser_, deps) {
	const { $userIndex } = deps.resolve('$userIndex');

	assert(userId, 'userId is required');
	assert(browser_, 'browser_ is required');

	const user_ = await $userIndex.next({ id: userId }).value;
	assert(user_, `user (id=${userId}) not found`);

	browser_.set('userId', userId);
	browser_.set('roles', user_.snapshotAttribute('roles'));

	return user_;
}

export async function effect({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="browser.authorize")');

	return doAuthorize(params.userId, context.browser_, deps);
}
