import * as javascript from 'gell-domain/binding/javascript';
import session from 'gell-session/domain/session.js';

import tenant from 'gell-namespace/domain/tenant.js';

const TYPE = 'WEB#MEMBER';

/**
 * Represents a USER's membership in a TENANT, and the USER's role in that TENANT
 *
 * NOTE: the USER is the identity (scoped to an APPLICATION); a USER can be a MEMBER of any number of TENANTs
 *  - parentId is the TENANT's id
 *  - userId is the USER's userId (typically email address)
 *  - one role per MEMBER; a USER can have a different role in each TENANT
 *  - the type is namespaced by the APPLICATION, so all MEMBERs of an APPLICATION share a partition
 *
 * WIP: no status workflow yet; a MEMBER is current while it is active (activeTs)
 *  - removing a MEMBER would deactivate it
 */
const model = {
    name: TYPE,
    extends: [session.model],
    parent: tenant,
    attributes: {
        type: {
            type: 'string',
            default: TYPE
        },
        role: {
            type: 'string',
            editable: true
        },
    }
}

export { TYPE, model };

export const materialize = member$ => javascript.materialize(member$, model);
