import { createBackendModule, coreServices } from '@backstage/backend-plugin-api';
import { InputError } from '@backstage/errors';
import {
  DefaultAzureDevOpsCredentialsProvider,
  ScmIntegrations,
} from '@backstage/integration';
import {
  createTemplateAction,
  parseRepoUrl,
  scaffolderActionsExtensionPoint,
} from '@backstage/plugin-scaffolder-node';

const ZERO_OBJECT_ID = '0000000000000000000000000000000000000000';

type AzureCredentials = {
  type: 'pat' | 'bearer';
  token: string;
};

type AzureRef = {
  name: string;
  objectId: string;
};

type AzureRefUpdateResult = {
  name?: string;
  success?: boolean;
  updateStatus?: string;
  customMessage?: string;
};

function normalizeBranch(branch: string): string {
  return branch.replace(/^refs\/heads\//, '').trim();
}

function buildAuthHeader(credentials: AzureCredentials | undefined, token?: string) {
  if (token) {
    return `Basic ${Buffer.from(`:${token}`).toString('base64')}`;
  }

  if (!credentials) {
    throw new InputError(
      'Nenhuma credencial Azure foi encontrada. Configure AZURE_TOKEN no app-config.',
    );
  }

  if (credentials.type === 'pat') {
    return `Basic ${Buffer.from(`:${credentials.token}`).toString('base64')}`;
  }

  return `Bearer ${credentials.token}`;
}

async function azureRequest<T>(options: {
  url: string;
  method?: 'GET' | 'POST';
  authHeader: string;
  body?: unknown;
}): Promise<T> {
  const response = await fetch(options.url, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: options.authHeader,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const payload = await response.text();
    throw new Error(
      `Azure DevOps API falhou (${response.status} ${response.statusText}): ${payload}`,
    );
  }

  return (await response.json()) as T;
}

export const createAzureRepoBranchesAction = (integrations: ScmIntegrations) =>
  createTemplateAction({
    id: 'azure:repo:branches:create',
    description:
      'Cria branches padrao no Azure Repos a partir da branch base (ex: main).',
    schema: {
      input: {
        repoUrl: z =>
          z.string({
            description:
              'Formato: dev.azure.com?organization=<org>&project=<project>&repo=<repo>',
          }),
        baseBranch: z =>
          z
            .string({
              description: 'Branch base usada para derivar as novas branches.',
            })
            .optional(),
        branches: z =>
          z
            .array(
              z.string({
                description: 'Branch a ser criada (sem refs/heads/).',
              }),
            )
            .optional(),
        token: z =>
          z
            .string({
              description:
                'PAT opcional para sobrescrever o token configurado na integracao.',
            })
            .optional(),
      },
      output: {
        createdBranches: z =>
          z.array(
            z.string({
              description: 'Branches criadas com sucesso.',
            }),
          ),
      },
    },
    async handler(ctx) {
      const { repoUrl, token } = ctx.input;
      const baseBranch = normalizeBranch(ctx.input.baseBranch ?? 'main');
      const requestedBranches = (ctx.input.branches ?? [
        'main',
        'develop',
        'release/v1.0',
      ]).map(normalizeBranch);
      ctx.logger.info(
        `Iniciando criacao de branches no Azure Repos: base='${baseBranch}', solicitadas='${requestedBranches.join(', ')}'`,
      );

      const uniqueBranches = [...new Set(requestedBranches)].filter(Boolean);
      const branchesToCreate = uniqueBranches.filter(
        branch => branch !== baseBranch,
      );

      const { host, organization, project, repo } = parseRepoUrl(
        repoUrl,
        integrations,
      );

      if (!organization || !project || !repo) {
        throw new InputError(
          `repoUrl invalido: ${repoUrl}. Esperado organization, project e repo.`,
        );
      }
      ctx.logger.info(
        `Repositorio alvo: organization='${organization}', project='${project}', repo='${repo}'`,
      );

      const orgUrl = `https://${host}/${organization}`;
      const credentialsProvider =
        DefaultAzureDevOpsCredentialsProvider.fromIntegrations(integrations);
      const credentials = (await credentialsProvider.getCredentials({
        url: orgUrl,
      })) as AzureCredentials | undefined;
      const authHeader = buildAuthHeader(credentials, token);

      const refsUrl = `${orgUrl}/${encodeURIComponent(project)}/_apis/git/repositories/${encodeURIComponent(repo)}/refs?filter=${encodeURIComponent(`heads/${baseBranch}`)}&api-version=7.1`;

      let baseRef: AzureRef | undefined;
      for (let attempt = 1; attempt <= 10; attempt += 1) {
        ctx.logger.info(
          `Buscando branch base '${baseBranch}' (tentativa ${attempt}/10)`,
        );
        const refsResponse = await azureRequest<{ value?: AzureRef[] }>({
          url: refsUrl,
          authHeader,
        });
        baseRef = refsResponse.value?.[0];

        if (baseRef?.objectId) {
          ctx.logger.info(
            `Branch base '${baseBranch}' encontrada com objectId '${baseRef.objectId}'`,
          );
          break;
        }

        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      if (!baseRef?.objectId) {
        throw new Error(
          `Nao foi possivel localizar a branch base '${baseBranch}' no repo ${repo}.`,
        );
      }

      if (branchesToCreate.length === 0) {
        ctx.logger.info(
          'Nenhuma branch adicional para criar (somente branch base informada).',
        );
        ctx.output('createdBranches', []);
        return;
      }
      ctx.logger.info(
        `Criando branches derivadas de '${baseBranch}': ${branchesToCreate.join(', ')}`,
      );

      const createRefsUrl = `${orgUrl}/${encodeURIComponent(project)}/_apis/git/repositories/${encodeURIComponent(repo)}/refs?api-version=7.1`;
      const createBody = branchesToCreate.map(branch => ({
        name: `refs/heads/${branch}`,
        oldObjectId: ZERO_OBJECT_ID,
        newObjectId: baseRef!.objectId,
      }));

      const createResponse = await azureRequest<{ value?: AzureRefUpdateResult[] }>(
        {
          url: createRefsUrl,
          method: 'POST',
          authHeader,
          body: createBody,
        },
      );

      const results = createResponse.value ?? [];
      const failed = results.filter(result => {
        const status = (result.updateStatus ?? '').toLowerCase();
        return (
          result.success !== true &&
          status !== 'succeeded' &&
          status !== 'nameconflict'
        );
      });

      if (failed.length > 0) {
        throw new Error(
          `Falha ao criar branches: ${failed
            .map(
              result =>
                `${result.name ?? 'desconhecida'} (${result.updateStatus ?? 'sem status'}) ${result.customMessage ?? ''}`.trim(),
            )
            .join(' | ')}`,
        );
      }

      const createdBranches = branchesToCreate.filter(branch => {
        const result = results.find(
          item => normalizeBranch(item.name ?? '') === branch,
        );
        const status = (result?.updateStatus ?? '').toLowerCase();
        return result?.success === true || status === 'succeeded';
      });
      createdBranches.forEach(branch =>
        ctx.logger.info(`Branch criada com sucesso: ${branch}`),
      );
      const alreadyExists = branchesToCreate.filter(branch => {
        const result = results.find(
          item => normalizeBranch(item.name ?? '') === branch,
        );
        return (result?.updateStatus ?? '').toLowerCase() === 'nameconflict';
      });
      alreadyExists.forEach(branch =>
        ctx.logger.info(`Branch ja existente (sem erro): ${branch}`),
      );

      ctx.output('createdBranches', createdBranches);
    },
  });

const azureRepoBranchesModule = createBackendModule({
  pluginId: 'scaffolder',
  moduleId: 'azure-repo-branches',
  register(env) {
    env.registerInit({
      deps: {
        config: coreServices.rootConfig,
        scaffolderActions: scaffolderActionsExtensionPoint,
      },
      async init({ config, scaffolderActions }) {
        const integrations = ScmIntegrations.fromConfig(config);
        scaffolderActions.addActions(createAzureRepoBranchesAction(integrations));
      },
    });
  },
});

export default azureRepoBranchesModule;
