import session from 'gell-session/domain/session.js';
import * as javascript from 'gell-domain/binding/javascript';

const TYPE = "WEB#ROLE";

const model = {
    extends: [session.model],
    attributes: {
        type: {
            type: 'string',
            default: TYPE
        },
        roleId: 'string',
        enabled: {
            type: 'boolean'
        }
    }
}

export { TYPE, model };

export const materialize = session$ => javascript.materialize(session$, model);
