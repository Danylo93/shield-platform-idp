import { Button, Chip, Grid, Link, Paper, Typography, makeStyles } from '@material-ui/core';
import {
  EntityApiDefinitionCard,
  EntityConsumedApisCard,
  EntityConsumingComponentsCard,
  EntityHasApisCard,
  EntityProvidedApisCard,
  EntityProvidingComponentsCard,
} from '@backstage/plugin-api-docs';
import {
  EntityAboutCard,
  EntityDependsOnComponentsCard,
  EntityDependsOnResourcesCard,
  EntityHasComponentsCard,
  EntityHasResourcesCard,
  EntityHasSubcomponentsCard,
  EntityHasSystemsCard,
  EntityLayout,
  EntityLinksCard,
  EntitySwitch,
  EntityOrphanWarning,
  EntityProcessingErrorsPanel,
  isKind,
  hasCatalogProcessingErrors,
  isOrphan,
  hasRelationWarnings,
  EntityRelationWarning,
} from '@backstage/plugin-catalog';
import {
  EntityUserProfileCard,
  EntityGroupProfileCard,
  EntityMembersListCard,
  EntityOwnershipCard,
} from '@backstage/plugin-org';
import { EntityTechdocsContent } from '@backstage/plugin-techdocs';
import { EmptyState } from '@backstage/core-components';
import {
  Direction,
  EntityCatalogGraphCard,
} from '@backstage/plugin-catalog-graph';
import {
  RELATION_API_CONSUMED_BY,
  RELATION_API_PROVIDED_BY,
  RELATION_CONSUMES_API,
  RELATION_DEPENDENCY_OF,
  RELATION_DEPENDS_ON,
  RELATION_HAS_PART,
  RELATION_PART_OF,
  RELATION_PROVIDES_API,
} from '@backstage/catalog-model';

import { TechDocsAddons } from '@backstage/plugin-techdocs-react';
import { ReportIssue } from '@backstage/plugin-techdocs-module-addons-contrib';

import {
  EntityKubernetesContent,
  isKubernetesAvailable,
} from '@backstage/plugin-kubernetes';
import { useEntity } from '@backstage/plugin-catalog-react';
import { PropsWithChildren } from 'react';
import CheckCircleOutline from '@material-ui/icons/CheckCircleOutline';
import FlashOnOutlined from '@material-ui/icons/FlashOnOutlined';
import ErrorOutline from '@material-ui/icons/ErrorOutline';
import HistoryOutlined from '@material-ui/icons/HistoryOutlined';
import InfoOutlined from '@material-ui/icons/InfoOutlined';
import LaunchOutlined from '@material-ui/icons/LaunchOutlined';
import SecurityOutlined from '@material-ui/icons/SecurityOutlined';

const useEntityShellStyles = makeStyles(theme => ({
  root: {
    minHeight: '100%',
    background:
      'radial-gradient(circle at 10% -5%, #eef3ff 0%, #f6f8fc 36%, #f3f6fb 100%)',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    '& [class*="BackstageHeader-root"]': {
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f3',
      boxShadow: 'none',
    },
    '& [class*="BackstageHeader-title"]': {
      color: '#0f172a',
      fontWeight: 800,
      fontSize: 34,
      lineHeight: 1.08,
      [theme.breakpoints.down('sm')]: {
        fontSize: 28,
      },
    },
    '& [class*="BackstageHeader-type"]': {
      color: '#68758f',
    },
    '& [class*="BackstageHeader-subtitle"]': {
      color: '#64748b',
      fontWeight: 600,
    },
    '& [class*="MuiTabs-root"]': {
      background: '#ffffff',
      borderBottom: '1px solid #e3e9f3',
      paddingLeft: theme.spacing(1.3),
    },
    '& [class*="MuiTab-root"]': {
      color: '#8391a9',
      fontWeight: 700,
      textTransform: 'none',
      minHeight: 48,
      fontSize: 13,
    },
    '& [class*="MuiTab-textColorPrimary"][class*="Mui-selected"]': {
      color: '#ef1010',
      fontWeight: 800,
    },
    '& [class*="MuiTabs-indicator"]': {
      background: '#ef1010',
      height: 3,
      borderRadius: 2,
    },
    '& [class*="BackstageContent-content"]': {
      maxWidth: 1240,
      margin: '0 auto',
      padding: theme.spacing(3, 2, 4),
      [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(2, 1.2, 3),
      },
    },
    '& [class*="MuiPaper-root"]': {
      borderRadius: 12,
      border: '1px solid #e2e8f3',
      boxShadow: '0 8px 22px rgba(15, 23, 42, 0.05)',
    },
  },
}));

const EntityPageShell = ({ children }: PropsWithChildren<{}>) => {
  const classes = useEntityShellStyles();
  return <div className={classes.root}>{children}</div>;
};

const techdocsContent = (
  <EntityTechdocsContent>
    <TechDocsAddons>
      <ReportIssue />
    </TechDocsAddons>
  </EntityTechdocsContent>
);

const useComponentPageStyles = makeStyles(theme => ({
  wrapper: {
    background: '#f4f6fb',
    border: '1px solid #e3e8f0',
    borderRadius: 16,
    padding: theme.spacing(3),
    marginBottom: theme.spacing(2),
    boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)',
    animation: '$fadeIn 320ms ease-out',
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(2),
    },
  },
  breadcrumb: {
    color: '#8b94a7',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 11,
    fontWeight: 700,
    marginBottom: theme.spacing(1),
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: theme.spacing(2),
    flexWrap: 'wrap',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    flexWrap: 'wrap',
    marginBottom: theme.spacing(0.5),
  },
  title: {
    color: '#111827',
    fontSize: 34,
    lineHeight: 1.1,
    fontWeight: 800,
    [theme.breakpoints.down('sm')]: {
      fontSize: 28,
    },
  },
  statusChip: {
    background: '#e9f8ef',
    color: '#0f9d58',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: 800,
    height: 24,
  },
  versionChip: {
    background: '#eef2ff',
    color: '#334155',
    fontSize: 11,
    fontWeight: 700,
    height: 24,
  },
  description: {
    maxWidth: 760,
    color: '#5b6477',
    fontSize: 14,
    [theme.breakpoints.down('sm')]: {
      maxWidth: '100%',
      fontSize: 13,
    },
  },
  actionRow: {
    display: 'flex',
    gap: theme.spacing(1.2),
    flexWrap: 'wrap',
  },
  sourceButton: {
    borderRadius: 10,
    textTransform: 'none',
    borderColor: '#cfd6e4',
    color: '#1f2937',
    fontWeight: 700,
  },
  consoleButton: {
    borderRadius: 10,
    textTransform: 'none',
    background: '#ff2d2d',
    color: '#fff',
    fontWeight: 700,
    '&:hover': {
      background: '#db2222',
    },
  },
  metricCard: {
    height: '100%',
    borderRadius: 12,
    border: '1px solid #e2e8f0',
    boxShadow: '0 8px 22px rgba(15, 23, 42, 0.05)',
    padding: theme.spacing(1.8),
    background: '#fff',
  },
  metricLabel: {
    textTransform: 'uppercase',
    fontSize: 11,
    letterSpacing: 0.5,
    color: '#8b94a7',
    fontWeight: 700,
  },
  metricValueRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing(0.8),
  },
  metricValue: {
    fontSize: 28,
    lineHeight: 1,
    color: '#111827',
    fontWeight: 800,
    [theme.breakpoints.down('sm')]: {
      fontSize: 24,
    },
  },
  metricIcon: {
    color: '#64748b',
  },
  sectionCard: {
    borderRadius: 12,
    border: '1px solid #e2e8f0',
    boxShadow: '0 8px 22px rgba(15, 23, 42, 0.05)',
    padding: theme.spacing(2),
    background: '#fff',
    height: '100%',
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(1.4),
    },
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(0.8),
    color: '#1f2937',
    fontWeight: 800,
    fontSize: 15,
    marginBottom: theme.spacing(1.6),
    textTransform: 'none',
  },
  infoItem: {
    marginBottom: theme.spacing(1.4),
  },
  infoLabel: {
    color: '#8b94a7',
    textTransform: 'uppercase',
    fontSize: 11,
    fontWeight: 700,
    marginBottom: theme.spacing(0.2),
  },
  infoValue: {
    color: '#111827',
    fontSize: 13,
    fontWeight: 600,
  },
  activityItem: {
    borderBottom: '1px solid #edf2f7',
    paddingBottom: theme.spacing(1.2),
    marginBottom: theme.spacing(1.2),
  },
  activityTitle: {
    color: '#1f2937',
    fontSize: 13,
    fontWeight: 700,
  },
  activityMeta: {
    color: '#64748b',
    fontSize: 11,
    marginTop: theme.spacing(0.2),
  },
  readmeText: {
    color: '#4b5563',
    fontSize: 13,
    marginBottom: theme.spacing(1),
  },
  codeBlock: {
    background: '#f8fafc',
    borderRadius: 10,
    border: '1px solid #e2e8f0',
    margin: 0,
    padding: theme.spacing(1.2),
    fontFamily: 'Consolas, Monaco, monospace',
    fontSize: 12,
    color: '#111827',
    whiteSpace: 'pre-wrap',
  },
  quickLink: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing(1),
    borderRadius: 10,
    border: '1px solid #edf2f7',
    marginBottom: theme.spacing(0.9),
    color: '#1f2937',
    textDecoration: 'none',
    fontSize: 13,
    fontWeight: 600,
    '&:hover': {
      background: '#f8fafc',
      textDecoration: 'none',
    },
  },
  onCallBox: {
    marginTop: theme.spacing(1.4),
    borderRadius: 10,
    border: '1px solid #ffd4d4',
    background: '#fff1f1',
    padding: theme.spacing(1.2),
  },
  onCallLabel: {
    color: '#d32f2f',
    textTransform: 'uppercase',
    fontWeight: 800,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  onCallText: {
    marginTop: theme.spacing(0.4),
    color: '#7f1d1d',
    fontSize: 12,
    fontWeight: 700,
  },
  '@keyframes fadeIn': {
    from: { opacity: 0, transform: 'translateY(6px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
  },
}));

const asString = (value: unknown, fallback: string): string => {
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return fallback;
};

const getSpecString = (entity: { spec?: unknown }, key: string, fallback: string) => {
  const spec = entity.spec as Record<string, unknown> | undefined;
  return asString(spec?.[key], fallback);
};

const toPtLifecycle = (value: string): string => {
  const normalized = value.toLocaleLowerCase('en-US');
  if (normalized === 'production') {
    return 'producao';
  }
  if (normalized === 'experimental') {
    return 'experimental';
  }
  if (normalized === 'deprecated') {
    return 'descontinuado';
  }
  return value;
};

const toPtServiceType = (value: string): string => {
  const normalized = value.toLocaleLowerCase('en-US');
  if (normalized === 'service') {
    return 'servico';
  }
  if (normalized === 'website') {
    return 'site';
  }
  if (normalized === 'library') {
    return 'biblioteca';
  }
  return value;
};

const getSourceUrl = (sourceLocation?: string): string | undefined => {
  if (!sourceLocation) {
    return undefined;
  }
  if (sourceLocation.startsWith('url:')) {
    return sourceLocation.slice(4);
  }
  if (sourceLocation.startsWith('https://') || sourceLocation.startsWith('http://')) {
    return sourceLocation;
  }
  return undefined;
};

const getPlatformAnnotation = (
  annotations: Record<string, string>,
  key: string,
): string | undefined =>
  annotations[`platform.shield.io/${key}`] ??
  annotations[`platform.mayday.io/${key}`];

const ComponentOverviewDashboard = () => {
  const classes = useComponentPageStyles();
  const { entity } = useEntity();

  const annotations = entity.metadata.annotations ?? {};
  const sourceUrl = getSourceUrl(annotations['backstage.io/source-location']);
  const consoleUrl = getPlatformAnnotation(annotations, 'console-url') ?? '#';
  const lifecycle = toPtLifecycle(getSpecString(entity, 'lifecycle', 'production'));
  const version = asString(annotations['backstage.io/version'], 'v2.4.1');
  const owner = getSpecString(entity, 'owner', 'platform-team');
  const serviceType = toPtServiceType(getSpecString(entity, 'type', 'service'));
  const language = asString(
    getPlatformAnnotation(annotations, 'language'),
    'Java / Spring Boot 3.2',
  );
  const deploymentStrategy = asString(
    getPlatformAnnotation(annotations, 'deployment-strategy'),
    'Blue-Green (Kubernetes)',
  );
  const securityAudit = asString(
    getPlatformAnnotation(annotations, 'last-security-audit'),
    '14 out 2023 (APROVADO)',
  );
  const availability = asString(
    getPlatformAnnotation(annotations, 'availability'),
    '99.99%',
  );
  const p95Latency = asString(getPlatformAnnotation(annotations, 'p95-latency'), '124ms');
  const incidents = asString(getPlatformAnnotation(annotations, 'open-incidents'), '0');
  const onCallTeam = asString(
    getPlatformAnnotation(annotations, 'oncall-team'),
    'Time DevOps Prime',
  );
  const onCallUrl = getPlatformAnnotation(annotations, 'oncall-url') ?? '#';
  const readmeSnippet = asString(
    getPlatformAnnotation(annotations, 'readme-snippet'),
    `curl -X POST https://api.${entity.metadata.name}.com/v1/payments \\\n  -H "Authorization: Bearer {TOKEN}" \\\n  -d '{"amount":100,"currency":"USD"}'`,
  );
  const description = asString(
    entity.metadata.description,
    'Microsservico central de alta performance responsavel pela orquestracao de negocio.',
  );

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <div className={classes.wrapper}>
          <Typography className={classes.breadcrumb}>
            Catalogo &gt; Servicos &gt; {entity.metadata.name}
          </Typography>
          <div className={classes.topRow}>
            <div>
              <div className={classes.titleRow}>
                <Typography className={classes.title}>
                  {entity.metadata.name}
                </Typography>
                <Chip label={lifecycle} className={classes.statusChip} size="small" />
                <Chip label={version} className={classes.versionChip} size="small" />
              </div>
              <Typography className={classes.description}>{description}</Typography>
            </div>
            <div className={classes.actionRow}>
              {sourceUrl ? (
                <Button
                  className={classes.sourceButton}
                  variant="outlined"
                  startIcon={<LaunchOutlined fontSize="small" />}
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ver Codigo
                </Button>
              ) : (
                <Button
                  className={classes.sourceButton}
                  variant="outlined"
                  startIcon={<LaunchOutlined fontSize="small" />}
                  disabled
                >
                  Ver Codigo
                </Button>
              )}
              <Button
                className={classes.consoleButton}
                variant="contained"
                startIcon={<LaunchOutlined fontSize="small" />}
                href={consoleUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir Console
              </Button>
            </div>
          </div>
        </div>
      </Grid>

      <Grid item xs={12} md={3}>
        <Paper className={classes.metricCard}>
          <Typography className={classes.metricLabel}>Disponibilidade</Typography>
          <div className={classes.metricValueRow}>
            <Typography className={classes.metricValue}>{availability}</Typography>
            <CheckCircleOutline className={classes.metricIcon} />
          </div>
        </Paper>
      </Grid>
      <Grid item xs={12} md={3}>
        <Paper className={classes.metricCard}>
          <Typography className={classes.metricLabel}>Latencia P95</Typography>
          <div className={classes.metricValueRow}>
            <Typography className={classes.metricValue}>{p95Latency}</Typography>
            <FlashOnOutlined className={classes.metricIcon} />
          </div>
        </Paper>
      </Grid>
      <Grid item xs={12} md={3}>
        <Paper className={classes.metricCard}>
          <Typography className={classes.metricLabel}>Incidentes</Typography>
          <div className={classes.metricValueRow}>
            <Typography className={classes.metricValue}>{incidents}</Typography>
            <ErrorOutline className={classes.metricIcon} />
          </div>
        </Paper>
      </Grid>
      <Grid item xs={12} md={3}>
        <Paper className={classes.metricCard}>
          <Typography className={classes.metricLabel}>Seguranca</Typography>
          <div className={classes.metricValueRow}>
            <Typography className={classes.metricValue}>OK</Typography>
            <SecurityOutlined className={classes.metricIcon} />
          </div>
        </Paper>
      </Grid>

      <Grid item xs={12} md={8}>
        <Paper className={classes.sectionCard}>
          <Typography className={classes.sectionTitle}>
            <InfoOutlined fontSize="small" />
            Informacoes Tecnicas
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={12} md={6} className={classes.infoItem}>
              <Typography className={classes.infoLabel}>Dono / Time</Typography>
              <Typography className={classes.infoValue}>{owner}</Typography>
            </Grid>
            <Grid item xs={12} md={6} className={classes.infoItem}>
              <Typography className={classes.infoLabel}>Linguagem</Typography>
              <Typography className={classes.infoValue}>{language}</Typography>
            </Grid>
            <Grid item xs={12} md={6} className={classes.infoItem}>
              <Typography className={classes.infoLabel}>Tipo de Servico</Typography>
              <Typography className={classes.infoValue}>{serviceType}</Typography>
            </Grid>
            <Grid item xs={12} md={6} className={classes.infoItem}>
              <Typography className={classes.infoLabel}>Estrategia de Deploy</Typography>
              <Typography className={classes.infoValue}>
                {deploymentStrategy}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6} className={classes.infoItem}>
              <Typography className={classes.infoLabel}>Repositorio</Typography>
              <Typography className={classes.infoValue}>
                {sourceUrl ? (
                  <Link href={sourceUrl} target="_blank" rel="noopener noreferrer">
                    {sourceUrl}
                  </Link>
                ) : (
                  'Nao configurado'
                )}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6} className={classes.infoItem}>
              <Typography className={classes.infoLabel}>Ultima Auditoria de Seguranca</Typography>
              <Typography className={classes.infoValue}>{securityAudit}</Typography>
            </Grid>
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper className={classes.sectionCard}>
          <Typography className={classes.sectionTitle}>
            <HistoryOutlined fontSize="small" />
            Atividade Recente
          </Typography>
          <div className={classes.activityItem}>
            <Typography className={classes.activityTitle}>
              Deploy bem-sucedido
            </Typography>
            <Typography className={classes.activityMeta}>v2.4.1 para prod-us-east-1</Typography>
          </div>
          <div className={classes.activityItem}>
            <Typography className={classes.activityTitle}>
              Especificacao de API atualizada
            </Typography>
            <Typography className={classes.activityMeta}>Campo de idempotencia adicionado</Typography>
          </div>
          <div>
            <Typography className={classes.activityTitle}>Nova vulnerabilidade critica</Typography>
            <Typography className={classes.activityMeta}>CVE-2025-4152 detectada em dependencia</Typography>
          </div>
        </Paper>
      </Grid>

      <Grid item xs={12} md={8}>
        <Paper className={classes.sectionCard}>
          <Typography className={classes.sectionTitle}>Pre-visualizacao README</Typography>
          <Typography className={classes.readmeText}>
            Primeiros passos
          </Typography>
          <Typography className={classes.readmeText}>
            Esta API permite processamento seguro entre ambientes e regioes.
          </Typography>
          <pre className={classes.codeBlock}>{readmeSnippet}</pre>
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper className={classes.sectionCard}>
          <Typography className={classes.sectionTitle}>Recursos Rapidos</Typography>
          <a
            className={classes.quickLink}
            href={getPlatformAnnotation(annotations, 'grafana-url') ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
          >
            Painel Grafana <LaunchOutlined fontSize="small" />
          </a>
          <a
            className={classes.quickLink}
            href={getPlatformAnnotation(annotations, 'sentry-url') ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
          >
            Rastreamento de Erros Sentry <LaunchOutlined fontSize="small" />
          </a>
          <a
            className={classes.quickLink}
            href={getPlatformAnnotation(annotations, 'argocd-url') ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
          >
            Aplicacao ArgoCD <LaunchOutlined fontSize="small" />
          </a>
          <div className={classes.onCallBox}>
            <Typography className={classes.onCallLabel}>Suporte de plantao</Typography>
            <Typography className={classes.onCallText}>{onCallTeam}</Typography>
            <Button
              variant="outlined"
              size="small"
              href={onCallUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginTop: 8 }}
            >
              Acionar Plantao
            </Button>
          </div>
        </Paper>
      </Grid>
    </Grid>
  );
};

const cicdContent = (
  // Exemplo de area para integrar provedores reais de CI/CD da plataforma.
  <EntitySwitch>
    <EntitySwitch.Case>
      <EmptyState
        title="Nenhum CI/CD disponivel para esta entidade"
        missing="info"
        description="Adicione uma anotacao no componente para habilitar CI/CD. Saiba mais sobre anotacoes da plataforma clicando no botao abaixo."
        action={
          <Button
            variant="contained"
            color="primary"
            href="/docs"
          >
            Abrir guia da plataforma
          </Button>
        }
      />
    </EntitySwitch.Case>
  </EntitySwitch>
);

const entityWarningContent = (
  <>
    <EntitySwitch>
      <EntitySwitch.Case if={isOrphan}>
        <Grid item xs={12}>
          <EntityOrphanWarning />
        </Grid>
      </EntitySwitch.Case>
    </EntitySwitch>

    <EntitySwitch>
      <EntitySwitch.Case if={hasRelationWarnings}>
        <Grid item xs={12}>
          <EntityRelationWarning />
        </Grid>
      </EntitySwitch.Case>
    </EntitySwitch>

    <EntitySwitch>
      <EntitySwitch.Case if={hasCatalogProcessingErrors}>
        <Grid item xs={12}>
          <EntityProcessingErrorsPanel />
        </Grid>
      </EntitySwitch.Case>
    </EntitySwitch>
  </>
);

const overviewContent = (
  <Grid container spacing={3} alignItems="stretch">
    {entityWarningContent}
    <Grid item md={6}>
      <EntityAboutCard variant="gridItem" />
    </Grid>
    <Grid item md={6} xs={12}>
      <EntityCatalogGraphCard variant="gridItem" height={400} />
    </Grid>

    <Grid item md={4} xs={12}>
      <EntityLinksCard />
    </Grid>
    <Grid item md={8} xs={12}>
      <EntityHasSubcomponentsCard variant="gridItem" />
    </Grid>
  </Grid>
);

const infrastructureContent = (
  <Grid container spacing={3} alignItems="stretch">
    <Grid item xs={12}>
      {entityWarningContent}
    </Grid>
    <Grid item xs={12} md={6}>
      <EntityDependsOnComponentsCard variant="gridItem" />
    </Grid>
    <Grid item xs={12} md={6}>
      <EntityDependsOnResourcesCard variant="gridItem" />
    </Grid>
    <Grid item xs={12} md={6}>
      <EntityCatalogGraphCard variant="gridItem" height={360} />
    </Grid>
    <Grid item xs={12} md={6}>
      <EntityHasSubcomponentsCard variant="gridItem" />
    </Grid>
    <EntitySwitch>
      <EntitySwitch.Case if={isKubernetesAvailable}>
        <Grid item xs={12}>
          <EntityKubernetesContent />
        </Grid>
      </EntitySwitch.Case>
    </EntitySwitch>
  </Grid>
);

const securityContent = (
  <Grid container spacing={3} alignItems="stretch">
    <Grid item xs={12} md={6}>
      <EntityAboutCard variant="gridItem" />
    </Grid>
    <Grid item xs={12} md={6}>
      <EntityLinksCard />
    </Grid>
    <Grid item xs={12}>
      <EmptyState
        title="Extensao de dashboard de seguranca"
        missing="data"
        description="Adicione provedores de seguranca (SAST, SCA, DAST, secrets scanning) e exponha os links via anotacoes da entidade."
      />
    </Grid>
  </Grid>
);

/**
 * NOTE: This page is designed to work on small screens such as mobile devices.
 * This is based on Material UI Grid. If breakpoints are used, each grid item must set the `xs` prop to a column size or to `true`,
 * since this does not default. If no breakpoints are used, the items will equitably share the available space.
 * https://material-ui.com/components/grid/#basic-grid.
 */

const defaultEntityPage = (
  <EntityPageShell>
    <EntityLayout>
      <EntityLayout.Route path="/" title="Visao Geral">
        {overviewContent}
      </EntityLayout.Route>

      <EntityLayout.Route path="/docs" title="Documentacao">
        {techdocsContent}
      </EntityLayout.Route>
    </EntityLayout>
  </EntityPageShell>
);

const componentPage = (
  <EntityPageShell>
    <EntityLayout>
      <EntityLayout.Route path="/" title="Visao Geral">
        <ComponentOverviewDashboard />
      </EntityLayout.Route>

      <EntityLayout.Route path="/api" title="Referencia de API">
        <Grid container spacing={3} alignItems="stretch">
          <Grid item xs={12} md={6}>
            <EntityProvidedApisCard />
          </Grid>
          <Grid item xs={12} md={6}>
            <EntityConsumedApisCard />
          </Grid>
        </Grid>
      </EntityLayout.Route>

      <EntityLayout.Route path="/docs" title="Documentacao">
        {techdocsContent}
      </EntityLayout.Route>

      <EntityLayout.Route path="/ci-cd" title="Pipelines CI/CD">
        {cicdContent}
      </EntityLayout.Route>

      <EntityLayout.Route path="/infrastructure" title="Infraestrutura">
        {infrastructureContent}
      </EntityLayout.Route>

      <EntityLayout.Route path="/security" title="Seguranca">
        {securityContent}
      </EntityLayout.Route>
    </EntityLayout>
  </EntityPageShell>
);

const apiPage = (
  <EntityPageShell>
    <EntityLayout>
      <EntityLayout.Route path="/" title="Visao Geral">
        <Grid container spacing={3}>
          {entityWarningContent}
          <Grid item md={6}>
            <EntityAboutCard />
          </Grid>
          <Grid item md={6} xs={12}>
            <EntityCatalogGraphCard variant="gridItem" height={400} />
          </Grid>
          <Grid item md={4} xs={12}>
            <EntityLinksCard />
          </Grid>
          <Grid container item md={12}>
            <Grid item md={6}>
              <EntityProvidingComponentsCard />
            </Grid>
            <Grid item md={6}>
              <EntityConsumingComponentsCard />
            </Grid>
          </Grid>
        </Grid>
      </EntityLayout.Route>

      <EntityLayout.Route path="/definition" title="Definicao">
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <EntityApiDefinitionCard />
          </Grid>
        </Grid>
      </EntityLayout.Route>
    </EntityLayout>
  </EntityPageShell>
);

const userPage = (
  <EntityPageShell>
    <EntityLayout>
      <EntityLayout.Route path="/" title="Visao Geral">
        <Grid container spacing={3}>
          {entityWarningContent}
          <Grid item xs={12} md={6}>
            <EntityUserProfileCard variant="gridItem" />
          </Grid>
          <Grid item xs={12} md={6}>
            <EntityOwnershipCard variant="gridItem" />
          </Grid>
        </Grid>
      </EntityLayout.Route>
    </EntityLayout>
  </EntityPageShell>
);

const groupPage = (
  <EntityPageShell>
    <EntityLayout>
      <EntityLayout.Route path="/" title="Visao Geral">
        <Grid container spacing={3}>
          {entityWarningContent}
          <Grid item xs={12} md={6}>
            <EntityGroupProfileCard variant="gridItem" />
          </Grid>
          <Grid item xs={12} md={6}>
            <EntityOwnershipCard variant="gridItem" />
          </Grid>
          <Grid item xs={12} md={6}>
            <EntityMembersListCard />
          </Grid>
          <Grid item xs={12} md={6}>
            <EntityLinksCard />
          </Grid>
        </Grid>
      </EntityLayout.Route>
    </EntityLayout>
  </EntityPageShell>
);

const systemPage = (
  <EntityPageShell>
    <EntityLayout>
      <EntityLayout.Route path="/" title="Visao Geral">
        <Grid container spacing={3} alignItems="stretch">
          {entityWarningContent}
          <Grid item md={6}>
            <EntityAboutCard variant="gridItem" />
          </Grid>
          <Grid item md={6} xs={12}>
            <EntityCatalogGraphCard variant="gridItem" height={400} />
          </Grid>
          <Grid item md={4} xs={12}>
            <EntityLinksCard />
          </Grid>
          <Grid item md={8}>
            <EntityHasComponentsCard variant="gridItem" />
          </Grid>
          <Grid item md={6}>
            <EntityHasApisCard variant="gridItem" />
          </Grid>
          <Grid item md={6}>
            <EntityHasResourcesCard variant="gridItem" />
          </Grid>
        </Grid>
      </EntityLayout.Route>
      <EntityLayout.Route path="/diagram" title="Diagrama">
        <EntityCatalogGraphCard
          variant="gridItem"
          direction={Direction.TOP_BOTTOM}
          title="Diagrama do Sistema"
          height={700}
          relations={[
            RELATION_PART_OF,
            RELATION_HAS_PART,
            RELATION_API_CONSUMED_BY,
            RELATION_API_PROVIDED_BY,
            RELATION_CONSUMES_API,
            RELATION_PROVIDES_API,
            RELATION_DEPENDENCY_OF,
            RELATION_DEPENDS_ON,
          ]}
          unidirectional={false}
        />
      </EntityLayout.Route>
    </EntityLayout>
  </EntityPageShell>
);

const domainPage = (
  <EntityPageShell>
    <EntityLayout>
      <EntityLayout.Route path="/" title="Visao Geral">
        <Grid container spacing={3} alignItems="stretch">
          {entityWarningContent}
          <Grid item md={6}>
            <EntityAboutCard variant="gridItem" />
          </Grid>
          <Grid item md={6} xs={12}>
            <EntityCatalogGraphCard variant="gridItem" height={400} />
          </Grid>
          <Grid item md={6}>
            <EntityHasSystemsCard variant="gridItem" />
          </Grid>
        </Grid>
      </EntityLayout.Route>
    </EntityLayout>
  </EntityPageShell>
);

export const entityPage = (
  <EntitySwitch>
    <EntitySwitch.Case if={isKind('component')} children={componentPage} />
    <EntitySwitch.Case if={isKind('api')} children={apiPage} />
    <EntitySwitch.Case if={isKind('group')} children={groupPage} />
    <EntitySwitch.Case if={isKind('user')} children={userPage} />
    <EntitySwitch.Case if={isKind('system')} children={systemPage} />
    <EntitySwitch.Case if={isKind('domain')} children={domainPage} />

    <EntitySwitch.Case>{defaultEntityPage}</EntitySwitch.Case>
  </EntitySwitch>
);
