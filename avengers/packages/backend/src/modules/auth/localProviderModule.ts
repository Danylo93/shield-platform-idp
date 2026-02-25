import { createBackendModule } from '@backstage/backend-plugin-api';
import type { Config } from '@backstage/config';
import { NotAllowedError } from '@backstage/errors';
import {
  authProvidersExtensionPoint,
  createProxyAuthenticator,
  createProxyAuthProviderFactory,
} from '@backstage/plugin-auth-node';
import type { ProfileInfo } from '@backstage/plugin-auth-node';

type LocalUser = {
  username: string;
  password: string;
  userEntityRef: string;
  ownershipEntityRefs: string[];
  profile: ProfileInfo;
};

type LocalAuthResult = {
  username: string;
  userEntityRef: string;
  ownershipEntityRefs: string[];
  profile: ProfileInfo;
};

const defaultUsers = new Map<string, LocalUser>([
  [
    'admin',
    {
      username: 'admin',
      password: 'admin123',
      userEntityRef: 'user:default/admin',
      ownershipEntityRefs: ['user:default/admin', 'group:default/devops'],
      profile: {
        displayName: 'Administrador DevOps',
        email: 'admin@shield.local',
      },
    },
  ],
  [
    'user',
    {
      username: 'user',
      password: 'user123',
      userEntityRef: 'user:default/user',
      ownershipEntityRefs: ['user:default/user', 'group:default/developers'],
      profile: {
        displayName: 'Desenvolvedor',
        email: 'user@shield.local',
      },
    },
  ],
]);

function parseBasicAuthHeader(header: string | undefined) {
  if (!header || !header.toLowerCase().startsWith('basic ')) {
    throw new NotAllowedError('Credenciais ausentes.');
  }

  const base64Value = header.slice(6).trim();
  const decodedValue = Buffer.from(base64Value, 'base64').toString('utf8');
  const separatorIndex = decodedValue.indexOf(':');

  if (separatorIndex <= 0) {
    throw new NotAllowedError('Credenciais em formato invalido.');
  }

  return {
    username: decodedValue.slice(0, separatorIndex).trim().toLowerCase(),
    password: decodedValue.slice(separatorIndex + 1),
  };
}

function readConfiguredUsers(config: Config) {
  const users = new Map(defaultUsers);

  for (const usernameKey of config.keys()) {
    const userConfig = config.getConfig(usernameKey);
    const username = usernameKey.toLowerCase();
    const userEntityRef =
      userConfig.getOptionalString('userEntityRef') ?? `user:default/${username}`;
    const ownershipEntityRefs =
      userConfig.getOptionalStringArray('ownershipEntityRefs') ?? [userEntityRef];

    const profileConfig = userConfig.getOptionalConfig('profile');
    const profile: ProfileInfo = {
      displayName: profileConfig?.getOptionalString('displayName') ?? usernameKey,
      email: profileConfig?.getOptionalString('email'),
      picture: profileConfig?.getOptionalString('picture'),
    };

    users.set(username, {
      username,
      password: userConfig.getString('password'),
      userEntityRef,
      ownershipEntityRefs,
      profile,
    });
  }

  return users;
}

const localAuthenticator = createProxyAuthenticator<
  { users: Map<string, LocalUser> },
  LocalAuthResult,
  undefined
>({
  defaultProfileTransform: async result => ({ profile: result.profile }),
  initialize({ config }) {
    const usersConfig = config.getOptionalConfig('users');

    if (!usersConfig) {
      return { users: new Map(defaultUsers) };
    }

    return { users: readConfiguredUsers(usersConfig) };
  },
  async authenticate({ req }, ctx): Promise<{ result: LocalAuthResult }> {
    const { username, password } = parseBasicAuthHeader(
      req.header('authorization') ?? undefined,
    );

    const localUser = ctx.users.get(username);

    if (!localUser || localUser.password !== password) {
      throw new NotAllowedError('Usuario ou senha invalidos.');
    }

    return {
      result: {
        username: localUser.username,
        userEntityRef: localUser.userEntityRef,
        ownershipEntityRefs: localUser.ownershipEntityRefs,
        profile: localUser.profile,
      },
    };
  },
});

const authModuleLocalProvider = createBackendModule({
  pluginId: 'auth',
  moduleId: 'local-provider',
  register(reg) {
    reg.registerInit({
      deps: { providers: authProvidersExtensionPoint },
      async init({ providers }) {
        providers.registerProvider({
          providerId: 'local',
          factory: createProxyAuthProviderFactory<LocalAuthResult>({
            authenticator: localAuthenticator,
            signInResolver: async (info, ctx) =>
              ctx.issueToken({
                claims: {
                  sub: info.result.userEntityRef,
                  ent: info.result.ownershipEntityRefs,
                },
              }),
          }),
        });
      },
    });
  },
});

export default authModuleLocalProvider;

