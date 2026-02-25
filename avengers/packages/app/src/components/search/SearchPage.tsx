import { makeStyles, Theme, Grid, Paper, Typography } from '@material-ui/core';
import { CatalogSearchResultListItem } from '@backstage/plugin-catalog';
import {
  catalogApiRef,
  CATALOG_FILTER_EXISTS,
} from '@backstage/plugin-catalog-react';
import { TechDocsSearchResultListItem } from '@backstage/plugin-techdocs';
import { SearchType } from '@backstage/plugin-search';
import {
  SearchBar,
  SearchFilter,
  SearchResult,
  SearchPagination,
  useSearch,
} from '@backstage/plugin-search-react';
import {
  CatalogIcon,
  Content,
  DocsIcon,
  Header,
  Page,
} from '@backstage/core-components';
import { useApi } from '@backstage/core-plugin-api';

const useStyles = makeStyles((theme: Theme) => ({
  page: {
    minHeight: '100%',
    background:
      'radial-gradient(circle at 5% -5%, #edf3ff 0%, #f6f8fc 38%, #f3f6fb 100%)',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
  },
  headerWrap: {
    '& [class*="MuiPaper-root"]': {
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f3',
      boxShadow: 'none',
    },
    '& h1': {
      color: '#0f172a',
      fontWeight: 800,
      fontSize: 36,
      lineHeight: 1.1,
    },
    '& h2': {
      color: '#64748b',
      fontSize: 14,
      maxWidth: 760,
    },
  },
  shell: {
    maxWidth: 1240,
    margin: '0 auto',
    padding: theme.spacing(3, 2, 4),
  },
  searchBarCard: {
    borderRadius: 12,
    border: '1px solid #e1e8f3',
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.05)',
    background: '#fff',
    marginBottom: theme.spacing(2),
    '& [class*="SearchBar"]': {
      padding: theme.spacing(0.6, 1),
    },
    '& input': {
      fontSize: 14,
    },
  },
  filtersColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1.6),
  },
  typeCard: {
    borderRadius: 12,
    border: '1px solid #e1e8f3',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)',
    background: '#fff',
    padding: theme.spacing(1.2),
    '& [class*="MuiAccordion-root"]': {
      boxShadow: 'none',
    },
  },
  filtersCard: {
    borderRadius: 12,
    border: '1px solid #e1e8f3',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)',
    background: '#fff',
    padding: theme.spacing(2),
    position: 'sticky',
    top: theme.spacing(2),
    [theme.breakpoints.down('sm')]: {
      position: 'static',
    },
  },
  filterTitle: {
    color: '#0f172a',
    fontWeight: 800,
    fontSize: 16,
    marginBottom: theme.spacing(1.5),
  },
  filter: {
    '& + &': {
      marginTop: theme.spacing(1.8),
      paddingTop: theme.spacing(1.8),
      borderTop: '1px solid #edf2fb',
    },
    '& [class*="MuiFormLabel-root"]': {
      color: '#64748b',
      fontWeight: 700,
      fontSize: 12,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
      marginBottom: theme.spacing(0.7),
    },
    '& [class*="MuiInputBase-root"]': {
      borderRadius: 9,
      background: '#fbfdff',
    },
  },
  resultsCard: {
    borderRadius: 14,
    border: '1px solid #dde6f3',
    boxShadow: '0 12px 28px rgba(15, 23, 42, 0.07)',
    background: '#fff',
    padding: theme.spacing(1, 2, 2),
    minHeight: 520,
  },
  resultsTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing(1.4),
    gap: theme.spacing(1),
    flexWrap: 'wrap',
  },
  resultsTitle: {
    color: '#0f172a',
    fontWeight: 800,
    fontSize: 20,
  },
  paginationWrap: {
    '& [class*="MuiTablePagination-root"]': {
      color: '#475569',
    },
  },
  resultsList: {
    '& [class*="MuiListItem-root"]': {
      border: '1px solid #e7edf8',
      borderRadius: 10,
      marginBottom: theme.spacing(1),
      background: '#ffffff',
    },
    '& [class*="MuiListItem-root"]:hover': {
      background: '#f8fbff',
    },
    '& [class*="MuiTypography-root"]': {
      color: '#1e293b',
    },
  },
}));

const SearchPage = () => {
  const classes = useStyles();
  const { types } = useSearch();
  const catalogApi = useApi(catalogApiRef);

  return (
    <Page themeId="home" className={classes.page}>
      <div className={classes.headerWrap}>
        <Header
          title="Busca"
          subtitle="Pesquise componentes, templates e documentacao tecnica da S.H.I.E.L.D Platform."
          pageTitleOverride="Busca"
        />
      </div>
      <Content>
        <div className={classes.shell}>
          <Paper className={classes.searchBarCard}>
            <SearchBar placeholder="Buscar por componente, API, dono ou documento..." />
          </Paper>

          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <div className={classes.filtersColumn}>
                <Paper className={classes.typeCard}>
                  <SearchType.Accordion
                    name="Tipo de Resultado"
                    defaultValue="software-catalog"
                    types={[
                      {
                        value: 'software-catalog',
                        name: 'Catalogo de Software',
                        icon: <CatalogIcon />,
                      },
                      {
                        value: 'techdocs',
                        name: 'Documentacao',
                        icon: <DocsIcon />,
                      },
                    ]}
                  />
                </Paper>

                <Paper className={classes.filtersCard}>
                  <Typography className={classes.filterTitle}>Filtros</Typography>
                  {types.includes('techdocs') && (
                    <SearchFilter.Select
                      className={classes.filter}
                      label="Entidade"
                      name="name"
                      values={async () => {
                        const { items } = await catalogApi.getEntities({
                          fields: ['metadata.name'],
                          filter: {
                            'metadata.annotations.backstage.io/techdocs-ref':
                              CATALOG_FILTER_EXISTS,
                          },
                        });

                        const names = items.map(entity => entity.metadata.name);
                        names.sort();
                        return names;
                      }}
                    />
                  )}
                  <SearchFilter.Select
                    className={classes.filter}
                    label="Tipo"
                    name="kind"
                    values={[
                      { value: 'Component', label: 'Componente' },
                      { value: 'Template', label: 'Template' },
                      { value: 'API', label: 'API' },
                    ]}
                  />
                  <SearchFilter.Checkbox
                    className={classes.filter}
                    label="Ciclo de Vida"
                    name="lifecycle"
                    values={[
                      { value: 'experimental', label: 'experimental' },
                      { value: 'production', label: 'producao' },
                      { value: 'deprecated', label: 'descontinuado' },
                    ]}
                  />
                </Paper>
              </div>
            </Grid>

            <Grid item xs={12} md={9}>
              <Paper className={classes.resultsCard}>
                <div className={classes.resultsTop}>
                  <Typography className={classes.resultsTitle}>
                    Resultados
                  </Typography>
                  <div className={classes.paginationWrap}>
                    <SearchPagination />
                  </div>
                </div>
                <div className={classes.resultsList}>
                  <SearchResult>
                    <CatalogSearchResultListItem icon={<CatalogIcon />} />
                    <TechDocsSearchResultListItem icon={<DocsIcon />} />
                  </SearchResult>
                </div>
              </Paper>
            </Grid>
          </Grid>
        </div>
      </Content>
    </Page>
  );
};

export const searchPage = <SearchPage />;
