import * as javascript from 'gell-domain/binding/javascript';
import session from 'gell-session/domain/session.js';

const TYPE = "WEB#USER";

/**
 * Represents a user of a web application, distinguished from a person or identity
 */
const model = {
	extends: [session.model],

	attributes: {
		type: {
			default: TYPE
		},
		roles: {
			type: 'set'
		},
		email: 'email',
		firstName: 'string',
		lastName: 'string',
		// fullName: format('%s, %s', 'lastName', 'firstName'), // WIP: no support yet for actor in gell-domain

		externalId: 'string',
		org: 'complex',

		notes: {
			type: 'text',
			description: 'general notes field'
		},
		suspendReason: 'string',
		activeSessions: 'complex'
	}
}

export { TYPE, model };

export const materialize = user$ => javascript.materialize(user$, model);
