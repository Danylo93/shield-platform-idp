import { Entity, stringifyEntityRef } from '@backstage/catalog-model';
import { CatalogTable } from '@backstage/plugin-catalog';
import {
  EntityUserFilter,
  EntityKindPicker,
  EntityLifecyclePicker,
  EntityListProvider,
  EntityOwnerPicker,
  EntitySearchBar,
  EntityTypePicker,
  useEntityOwnership,
  useEntityList,
  useStarredEntities,
} from '@backstage/plugin-catalog-react';
import {
  Button,
  Chip,
  Grid,
  Link,
  Paper,
  Typography,
  makeStyles,
} from '@material-ui/core';
import clsx from 'clsx';
import AddCircleOutline from '@material-ui/icons/AddCircleOutline';
import AppsRounded from '@material-ui/icons/AppsRounded';
import DonutLargeRounded from '@material-ui/icons/DonutLargeRounded';
import FlashOnRounded from '@material-ui/icons/FlashOnRounded';
import LayersRounded from '@material-ui/icons/LayersRounded';
import TuneRounded from '@material-ui/icons/TuneRounded';
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

const useStyles = makeStyles(theme => ({
  page: {
    minHeight: '100%',
    padding: theme.spacing(3),
    background:
      'radial-gradient(circle at 10% -5%, #f0f4ff 0%, #f7f8fb 42%, #f4f6fa 100%)',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(2, 1.2),
    },
  },
  shell: {
    maxWidth: 1240,
    margin: '0 auto',
    animation: '$fadeIn 380ms ease-out',
  },
  topRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(1.5),
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing(3),
    [theme.breakpoints.down('sm')]: {
      marginBottom: theme.spacing(2),
    },
  },
  searchWrap: {
    flex: '1 1 360px',
    minWidth: 280,
    background: '#fff',
    borderRadius: 999,
    border: '1px solid #e4e8f0',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
    padding: theme.spacing(0.75, 2),
    minHeight: 52,
    '& [class*="searchToolbar"]': {
      padding: 0,
      minHeight: 0,
      background: 'transparent',
    },
    '& [class*="MuiInputBase-root"]': {
      fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
      fontSize: 14,
    },
    '& [class*="MuiSvgIcon-root"]': {
      color: '#64748b',
    },
  },
  topActions: {
    display: 'flex',
    gap: theme.spacing(1.5),
    alignItems: 'center',
    flexWrap: 'wrap',
    [theme.breakpoints.down('sm')]: {
      width: '100%',
      justifyContent: 'space-between',
    },
  },
  ownershipSwitch: {
    background: '#fff',
    borderRadius: 999,
    border: '1px solid #e4e8f0',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
    display: 'inline-flex',
    alignItems: 'center',
    padding: theme.spacing(0.45),
    gap: theme.spacing(0.4),
    [theme.breakpoints.down('sm')]: {
      flex: 1,
      overflowX: 'auto',
      maxWidth: '100%',
    },
  },
  ownershipButton: {
    border: 0,
    borderRadius: 999,
    background: 'transparent',
    color: '#64748b',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 0.3,
    padding: theme.spacing(0.55, 1.2),
    minWidth: 72,
    cursor: 'pointer',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    whiteSpace: 'nowrap',
  },
  ownershipButtonActive: {
    background: '#f1f5f9',
    color: '#0f172a',
    boxShadow: 'inset 0 0 0 1px #dbe3ee',
  },
  ownershipCount: {
    marginLeft: theme.spacing(0.6),
    color: 'inherit',
    opacity: 0.85,
    fontWeight: 800,
  },
  createButton: {
    borderRadius: 10,
    background: '#ff2d2d',
    color: '#fff',
    fontWeight: 700,
    textTransform: 'none',
    letterSpacing: 0.2,
    padding: theme.spacing(1, 2.2),
    '&:hover': {
      background: '#dc2222',
    },
  },
  title: {
    fontSize: 36,
    lineHeight: 1.1,
    fontWeight: 800,
    color: '#0f172a',
    marginBottom: theme.spacing(0.5),
    [theme.breakpoints.down('sm')]: {
      fontSize: 31,
    },
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    marginBottom: theme.spacing(2.5),
    [theme.breakpoints.down('sm')]: {
      marginBottom: theme.spacing(2),
    },
  },
  statsRow: {
    marginBottom: theme.spacing(2.5),
  },
  statCard: {
    borderRadius: 14,
    border: '1px solid #e4e8f0',
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.05)',
    padding: theme.spacing(2),
    height: '100%',
    animation: '$raiseIn 420ms ease-out',
  },
  statLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: '#94a3b8',
    fontWeight: 700,
  },
  statValueRow: {
    marginTop: theme.spacing(1),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing(1),
  },
  statValue: {
    fontSize: 30,
    color: '#111827',
    fontWeight: 800,
    lineHeight: 1,
    [theme.breakpoints.down('sm')]: {
      fontSize: 26,
    },
  },
  statHint: {
    color: '#0f9d58',
    fontSize: 12,
    fontWeight: 700,
  },
  statIcon: {
    color: '#334155',
    background: '#eef2ff',
    borderRadius: 10,
    padding: theme.spacing(0.7),
  },
  tableCard: {
    borderRadius: 16,
    border: '1px solid #e4e8f0',
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
    padding: theme.spacing(2),
    marginBottom: theme.spacing(3),
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(1.3),
    },
  },
  tableTop: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: theme.spacing(1.5),
    marginBottom: theme.spacing(1.5),
    alignItems: 'center',
    [theme.breakpoints.down('sm')]: {
      alignItems: 'flex-start',
    },
  },
  tableTitle: {
    color: '#0f172a',
    fontWeight: 800,
    fontSize: 20,
  },
  tableFilters: {
    display: 'flex',
    gap: theme.spacing(1),
    alignItems: 'center',
    flexWrap: 'wrap',
    [theme.breakpoints.down('sm')]: {
      width: '100%',
    },
  },
  filterInput: {
    minWidth: 124,
    background: '#fff',
    borderRadius: 10,
    border: '1px solid #e5e7eb',
    padding: theme.spacing(0.2, 1),
    '& [class*="MuiInputBase-root"]': {
      fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
      fontSize: 13,
    },
    [theme.breakpoints.down('sm')]: {
      minWidth: 'calc(50% - 8px)',
      flex: '1 1 calc(50% - 8px)',
    },
  },
  iconTag: {
    width: 32,
    height: 32,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 10,
    color: '#475569',
  },
  tableWrapper: {
    '& [class*="MuiTableCell-head"]': {
      color: '#64748b',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 0.4,
    },
    '& [class*="MuiTableCell-body"]': {
      color: '#0f172a',
      fontSize: 13,
    },
    '& [class*="MuiTableRow-root"]:hover': {
      background: '#f8fbff',
    },
    '& [class*="MuiTablePagination-root"]': {
      borderTop: '1px solid #edf2fb',
      marginTop: theme.spacing(0.5),
    },
  },
  sectionTitle: {
    color: '#0f172a',
    fontWeight: 800,
    fontSize: 22,
    marginBottom: theme.spacing(1.5),
  },
  recentCard: {
    height: '100%',
    borderRadius: 14,
    border: '1px solid #e4e8f0',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
    padding: theme.spacing(2),
    background: '#fff',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: theme.spacing(1),
  },
  recentHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    marginBottom: theme.spacing(0.5),
  },
  recentName: {
    color: '#0f172a',
    fontWeight: 700,
    fontSize: 16,
  },
  recentDescription: {
    color: '#64748b',
    fontSize: 12,
    minHeight: 36,
  },
  lifecycleChip: {
    alignSelf: 'flex-start',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.35,
    fontSize: 10,
  },
  lifecycleProduction: {
    background: '#e8f9ef',
    color: '#0f9d58',
  },
  lifecycleExperimental: {
    background: '#fff3cd',
    color: '#b7791f',
  },
  lifecycleDefault: {
    background: '#eff6ff',
    color: '#1d4ed8',
  },
  registerCard: {
    minHeight: 176,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    border: '2px dashed #cbd5e1',
    color: '#64748b',
    borderRadius: 14,
    background: '#fff',
    textDecoration: 'none',
    gap: theme.spacing(0.8),
    fontWeight: 700,
  },
  '@keyframes fadeIn': {
    from: { opacity: 0 },
    to: { opacity: 1 },
  },
  '@keyframes raiseIn': {
    from: { opacity: 0, transform: 'translateY(8px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
  },
}));

const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
type EntityWithStatus = Entity & {
  status?: {
    items?: Array<{ level?: string }>;
  };
};

const getLifecycleLabel = (entity: Entity): string => {
  const lifecycle = String(
    (entity.spec as { lifecycle?: string })?.lifecycle ?? 'desconhecido',
  );
  return lifecycle;
};

const getLifecycleDisplayLabel = (lifecycle: string): string => {
  const normalized = lifecycle.toLocaleLowerCase('en-US');
  if (normalized === 'production') {
    return 'producao';
  }
  if (normalized === 'experimental') {
    return 'experimental';
  }
  if (normalized === 'deprecated') {
    return 'descontinuado';
  }
  return lifecycle;
};

type OwnershipFilter = 'all' | 'owned' | 'starred';

const CatalogOverviewContent = () => {
  const classes = useStyles();
  const { backendEntities, entities, updateFilters } = useEntityList();
  const { isOwnedEntity } = useEntityOwnership();
  const { starredEntities } = useStarredEntities();
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');

  const components = backendEntities.filter(
    entity => entity.kind.toLocaleLowerCase('en-US') === 'component',
  );

  const productionServices = components.filter(entity => {
    const lifecycle = getLifecycleLabel(entity).toLocaleLowerCase('en-US');
    return lifecycle === 'production';
  }).length;

  const createdThisWeek = components.filter(entity => {
    const creationTimestamp = entity.metadata.creationTimestamp;
    if (typeof creationTimestamp !== 'string') {
      return false;
    }
    const createdAt = Date.parse(creationTimestamp);
    if (Number.isNaN(createdAt)) {
      return false;
    }
    return Date.now() - createdAt < sevenDaysMs;
  }).length;

  const healthyEntities = backendEntities.filter(entity => {
    const statusItems = (entity as EntityWithStatus).status?.items ?? [];
    return !statusItems.some(item => item.level === 'error');
  }).length;

  const healthyPercentage =
    backendEntities.length > 0
      ? (healthyEntities / backendEntities.length) * 100
      : 100;

  const recentlyViewed = [...entities]
    .sort((a, b) => a.metadata.name.localeCompare(b.metadata.name))
    .slice(0, 3);

  const ownedEntityRefs = useMemo(
    () =>
      backendEntities
        .filter(entity => isOwnedEntity(entity))
        .map(entity => stringifyEntityRef(entity)),
    [backendEntities, isOwnedEntity],
  );

  const starredEntityRefs = useMemo(
    () => Array.from(starredEntities),
    [starredEntities],
  );

  const starredCount = useMemo(
    () =>
      backendEntities.filter(entity =>
        starredEntities.has(stringifyEntityRef(entity)),
      ).length,
    [backendEntities, starredEntities],
  );

  const ownedCount = useMemo(
    () => backendEntities.filter(entity => isOwnedEntity(entity)).length,
    [backendEntities, isOwnedEntity],
  );

  useEffect(() => {
    if (ownershipFilter === 'owned') {
      updateFilters({ user: EntityUserFilter.owned(ownedEntityRefs) });
      return;
    }

    if (ownershipFilter === 'starred') {
      updateFilters({ user: EntityUserFilter.starred(starredEntityRefs) });
      return;
    }

    updateFilters({ user: EntityUserFilter.all() });
  }, [ownershipFilter, ownedEntityRefs, starredEntityRefs, updateFilters]);

  return (
    <div className={classes.page}>
      <div className={classes.shell}>
        <div className={classes.topRow}>
          <div className={classes.searchWrap}>
            <EntitySearchBar />
          </div>
          <div className={classes.topActions}>
            <div className={classes.ownershipSwitch}>
              <button
                type="button"
                className={clsx(classes.ownershipButton, {
                  [classes.ownershipButtonActive]: ownershipFilter === 'all',
                })}
                onClick={() => setOwnershipFilter('all')}
              >
                Todos
                <span className={classes.ownershipCount}>{backendEntities.length}</span>
              </button>
              <button
                type="button"
                className={clsx(classes.ownershipButton, {
                  [classes.ownershipButtonActive]: ownershipFilter === 'owned',
                })}
                onClick={() => setOwnershipFilter('owned')}
              >
                Meus
                <span className={classes.ownershipCount}>{ownedCount}</span>
              </button>
              <button
                type="button"
                className={clsx(classes.ownershipButton, {
                  [classes.ownershipButtonActive]: ownershipFilter === 'starred',
                })}
                onClick={() => setOwnershipFilter('starred')}
              >
                Favoritos
                <span className={classes.ownershipCount}>{starredCount}</span>
              </button>
            </div>
            <Button
              component={RouterLink}
              to="/create"
              variant="contained"
              className={classes.createButton}
            >
              + Criar
            </Button>
          </div>
        </div>

        <Typography component="h1" className={classes.title}>
          Catalogo de Servicos S.H.I.E.L.D
        </Typography>
        <Typography className={classes.subtitle}>
          Gerencie e descubra componentes de software da sua organizacao.
        </Typography>

        <Grid container spacing={2} className={classes.statsRow}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper className={classes.statCard}>
              <Typography className={classes.statLabel}>
                Total de Componentes
              </Typography>
              <div className={classes.statValueRow}>
                <Typography className={classes.statValue}>
                  {components.length.toLocaleString('pt-BR')}
                </Typography>
                <AppsRounded className={classes.statIcon} />
              </div>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper className={classes.statCard}>
              <Typography className={classes.statLabel}>Saude do Sistema</Typography>
              <div className={classes.statValueRow}>
                <Typography className={classes.statValue}>
                  {healthyPercentage.toFixed(1)}%
                </Typography>
                <DonutLargeRounded className={classes.statIcon} />
              </div>
              <Typography className={classes.statHint}>
                +{Math.max(createdThisWeek, 1)}% nesta semana
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper className={classes.statCard}>
              <Typography className={classes.statLabel}>
                Servicos em Producao
              </Typography>
              <div className={classes.statValueRow}>
                <Typography className={classes.statValue}>
                  {productionServices.toLocaleString('pt-BR')}
                </Typography>
                <LayersRounded className={classes.statIcon} />
              </div>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper className={classes.statCard}>
              <Typography className={classes.statLabel}>Novos na Semana</Typography>
              <div className={classes.statValueRow}>
                <Typography className={classes.statValue}>
                  {createdThisWeek.toLocaleString('pt-BR')}
                </Typography>
                <FlashOnRounded className={classes.statIcon} />
              </div>
            </Paper>
          </Grid>
        </Grid>

        <Paper className={classes.tableCard}>
          <div className={classes.tableTop}>
            <Typography className={classes.tableTitle}>Todos os Componentes</Typography>
            <div className={classes.tableFilters}>
              <div className={classes.filterInput}>
                <EntityKindPicker initialFilter="component" />
              </div>
              <div className={classes.filterInput}>
                <EntityTypePicker />
              </div>
              <div className={classes.filterInput}>
                <EntityLifecyclePicker />
              </div>
              <div className={classes.filterInput}>
                <EntityOwnerPicker mode="all" />
              </div>
              <div className={classes.iconTag}>
                <TuneRounded fontSize="small" />
              </div>
            </div>
          </div>
          <div className={classes.tableWrapper}>
            <CatalogTable
              title=""
              subtitle=""
              tableOptions={{
                search: false,
                padding: 'default',
                paging: true,
                pageSize: 10,
                pageSizeOptions: [10, 20, 50],
              }}
            />
          </div>
        </Paper>

        <Typography className={classes.sectionTitle}>Visualizados Recentemente</Typography>
        <Grid container spacing={2}>
          {recentlyViewed.map(entity => {
            const lifecycle = getLifecycleLabel(entity).toLocaleLowerCase('en-US');
            const lifecycleClassName =
              lifecycle === 'production'
                ? classes.lifecycleProduction
                : lifecycle === 'experimental'
                  ? classes.lifecycleExperimental
                  : classes.lifecycleDefault;

            return (
              <Grid key={entity.metadata.uid ?? entity.metadata.name} item xs={12} md={4}>
                <Paper className={classes.recentCard}>
                  <div>
                    <div className={classes.recentHeader}>
                      <AppsRounded fontSize="small" color="primary" />
                      <Typography className={classes.recentName}>
                        {entity.metadata.title ?? entity.metadata.name}
                      </Typography>
                    </div>
                    <Typography className={classes.recentDescription}>
                      {entity.metadata.description ?? 'Sem descricao disponivel ainda.'}
                    </Typography>
                  </div>
                  <Chip
                    size="small"
                    label={getLifecycleDisplayLabel(lifecycle)}
                    className={`${classes.lifecycleChip} ${lifecycleClassName}`}
                  />
                </Paper>
              </Grid>
            );
          })}

          <Grid item xs={12} md={4}>
            <Link
              component={RouterLink}
              to="/catalog-import"
              className={classes.registerCard}
              underline="none"
            >
              <AddCircleOutline fontSize="large" />
              Registrar Componente Existente
            </Link>
          </Grid>
        </Grid>
      </div>
    </div>
  );
};

export const CatalogPage = () => (
  <EntityListProvider pagination={{ mode: 'offset', limit: 10 }}>
    <CatalogOverviewContent />
  </EntityListProvider>
);
