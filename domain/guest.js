import session from 'gell-session/domain/session.js';
import * as javascript from 'gell-domain/binding/javascript';

const TYPE = "WEB#GUEST";

/**
 * Represents a "guest" visiting a website
 * 
 * WIP: this might not be necessary
 *  - USER could maybe be used instead
 */
const model = {
    extends: [session.model],
    attributes: {
        type: {
            type: 'string',
            default: TYPE
        },
    }
}

export { TYPE, model };

export const materialize = session$ => javascript.materialize(session$, model);
