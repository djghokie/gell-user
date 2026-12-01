import assert from 'assert';
import _ from 'lodash';

import application from 'gell-namespace/domain/application.js';
import tenant from 'gell-namespace/domain/tenant.js';
import namespace from 'gell-namespace/snapshot/namespace.js';

import * as userCreate from '../../event/create.js';
import * as userLookup from '../../snapshot/lookup.js';

import * as memberCreate from './create.js';

/**
 * NOTE: the TENANT is the caller's (session) TENANT and the APPLICATION is the request's APPLICATION namespace (set by
 * the API middleware), so neither is a param
 */
export const __metadata = {
    name: 'web.member.add',
    description: 'adds a USER to the caller\'s TENANT: creates the USER (when missing) and its MEMBER',
    triggers: {
        action: {
            params: {
                email: 'string',
                role: 'string'
            },
            transaction: 'NEW'
        }
    }
}

/**
 * WIP: the APPLICATION comes from the types registry's APPLICATION namespace; the session doesn't carry it yet
 */
async function resolveApplication(deps) {
    const types = deps.resolveSingle({ name: 'types', optional: true });

    const applicationId = types?.snapshotAttribute('namespace', 'APPLICATION');

    assert(_.isString(applicationId), 'APPLICATION namespace is required');

    return namespace.effect({ params: { type: application.TYPE, id: applicationId }, deps });
}

async function findOrCreateUser(email, application$, $txn, deps) {
    const user_ = await userLookup.effect({
        params: { userId: email },
        context: { application: application$ },
        deps
    });

    if (user_) return user_;

    return userCreate.effect({
        params: { email },
        context: { application: application$, $txn },
        deps
    });
}

export async function action({ params={}, context={}, caller, deps }) {
    const { logger } = deps.resolve('logger');
    const { $txn } = context;

    logger.info('executing action (name="web.member.add")');

    const { email, role } = params;

    assert(_.isString(email) && email, 'email is required');
    assert(_.isString(role) && role, 'role is required');

    const tenantId = caller?.snapshotAttribute('tenantId');
    assert(tenantId, 'caller tenantId is required');

    const normalized = email.trim().toLowerCase();

    const application$ = await resolveApplication(deps);
    const tenant$ = await namespace.effect({ params: { type: tenant.TYPE, id: tenantId }, deps });

    const user_ = await findOrCreateUser(normalized, application$, $txn, deps);

    return memberCreate.effect({
        params: {
            userId: user_.snapshotAttribute('userId'),
            role
        },
        context: {
            parent_: tenant.materialize(tenant$),
            namespaceId: application$.id,
            $txn
        },
        deps
    });
}
