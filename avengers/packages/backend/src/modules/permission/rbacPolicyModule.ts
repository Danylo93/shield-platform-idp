import { createBackendModule } from '@backstage/backend-plugin-api';
import {
  AuthorizeResult,
  PolicyDecision,
  isReadPermission,
} from '@backstage/plugin-permission-common';
import {
  PermissionPolicy,
  PolicyQuery,
  PolicyQueryUser,
} from '@backstage/plugin-permission-node';
import { policyExtensionPoint } from '@backstage/plugin-permission-node/alpha';

const adminOwnershipRefs = new Set(['group:default/devops', 'user:default/admin']);

const developerAllowList = new Set([
  'catalog.entity.read',
  'catalog.location.read',
  'scaffolder.task.read',
  'scaffolder.template.parameter.read',
  'scaffolder.template.step.read',
]);

class ShieldRbacPermissionPolicy implements PermissionPolicy {
  async handle(request: PolicyQuery, user?: PolicyQueryUser): Promise<PolicyDecision> {
    if (this.isAdmin(user)) {
      return { result: AuthorizeResult.ALLOW };
    }

    if (!user) {
      return { result: AuthorizeResult.DENY };
    }

    if (isReadPermission(request.permission)) {
      return { result: AuthorizeResult.ALLOW };
    }

    if (developerAllowList.has(request.permission.name)) {
      return { result: AuthorizeResult.ALLOW };
    }

    return { result: AuthorizeResult.DENY };
  }

  private isAdmin(user?: PolicyQueryUser) {
    if (!user) {
      return false;
    }

    const ownershipRefs = [
      user.info.userEntityRef,
      ...(user.info.ownershipEntityRefs ?? []),
    ].filter(Boolean);

    return ownershipRefs.some(ref => adminOwnershipRefs.has(ref.toLowerCase()));
  }
}

const permissionModuleShieldRbacPolicy = createBackendModule({
  pluginId: 'permission',
  moduleId: 'shield-rbac-policy',
  register(reg) {
    reg.registerInit({
      deps: { policy: policyExtensionPoint },
      async init({ policy }) {
        policy.setPolicy(new ShieldRbacPermissionPolicy());
      },
    });
  },
});

export default permissionModuleShieldRbacPolicy;
