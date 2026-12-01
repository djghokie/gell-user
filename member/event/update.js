import { createUpdate } from 'gell-session/util/event.js';

import * as member from '../../domain/member.js';

const __metadata = {
    name: 'web.member.update',
    description: 'updates a MEMBER attribute (role)',
    triggers: {
        action: {
            params: {
                id: 'string',
                attribute: 'string',
                value: 'any'
            },
            transaction: 'NEW'
        }
    }
}

export const { effect, action } = createUpdate(__metadata, member);

export { __metadata };
