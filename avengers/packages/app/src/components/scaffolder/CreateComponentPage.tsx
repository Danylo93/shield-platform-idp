import { parseEntityRef, stringifyEntityRef, RELATION_OWNED_BY } from '@backstage/catalog-model';
import { Header, Page, Content, ContentHeader } from '@backstage/core-components';
import { useRouteRef } from '@backstage/core-plugin-api';
import {
  CatalogFilterLayout,
  EntityKindPicker,
  EntityListProvider,
  EntityOwnerPicker,
  EntitySearchBar,
  EntityTagPicker,
  UserListPicker,
  getEntityRelations,
  useEntityList,
} from '@backstage/plugin-catalog-react';
import { scaffolderPlugin } from '@backstage/plugin-scaffolder';
import type { TemplateListPageProps } from '@backstage/plugin-scaffolder/alpha';
import { isTemplateEntityV1beta3, type TemplateEntityV1beta3 } from '@backstage/plugin-scaffolder-common';
import {
  TemplateCategoryPicker,
  TemplateGroups,
  type TemplateCardProps,
} from '@backstage/plugin-scaffolder-react/alpha';
import {
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Typography,
  makeStyles,
} from '@material-ui/core';
import StarBorderRounded from '@material-ui/icons/StarBorderRounded';
import { useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { StyledTaskPage } from './StyledTaskPage';
import { StyledTemplateWizardPage } from './StyledTemplateWizardPage';

const useStyles = makeStyles(theme => ({
  page: {
    minHeight: '100%',
    background: 'radial-gradient(circle at 8% -4%, #edf3ff 0%, #f7f9fd 42%, #f3f6fb 100%)',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    overflowX: 'hidden',
  },
  registerButton: {
    borderRadius: 8,
    border: '1px solid #dbe2ee',
    fontWeight: 700,
    color: '#1f2937',
    background: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 0.2,
  },
  content: {
    '& [class*="BackstageContent-content"]': {
      maxWidth: 1240,
      margin: '0 auto',
      padding: theme.spacing(2.5),
      [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(1.5),
      },
    },
    '& [class*="CatalogFilterLayout-root"]': {
      gap: theme.spacing(2),
    },
  },
  templatesTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing(1.4),
    gap: theme.spacing(1),
    flexWrap: 'wrap',
  },
  templatesTitle: {
    color: '#334155',
    fontSize: 40,
    fontWeight: 800,
    lineHeight: 1.05,
    [theme.breakpoints.down('sm')]: {
      fontSize: 31,
    },
  },
  templatesCount: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: 700,
  },
  templateCard: {
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.06)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    '&:hover': {
      borderColor: '#d4dcec',
      boxShadow: '0 12px 24px rgba(15, 23, 42, 0.09)',
    },
  },
  templateHead: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing(1.1),
  },
  templateKind: {
    fontSize: 10,
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: '#94a3b8',
  },
  templateStar: {
    color: '#c0c8d8',
  },
  templateName: {
    color: '#1f2937',
    fontSize: 22,
    lineHeight: 1.2,
    fontWeight: 800,
    marginBottom: theme.spacing(1),
  },
  templateDescription: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 1.45,
    minHeight: 56,
  },
  templateMeta: {
    marginTop: theme.spacing(1.4),
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(0.8),
  },
  metaChip: {
    border: '1px solid #dce3ef',
    background: '#f8fafc',
    color: '#4b5563',
    fontSize: 10,
    height: 22,
    fontWeight: 700,
  },
  ownerText: {
    marginTop: theme.spacing(1.2),
    color: '#8b94a7',
    fontSize: 12,
    fontWeight: 600,
  },
  cardActions: {
    marginTop: 'auto',
    justifyContent: 'flex-end',
    padding: theme.spacing(0, 2, 2, 2),
  },
  chooseButton: {
    borderRadius: 4,
    padding: theme.spacing(0.8, 2.4),
    background: '#ff1f1f',
    color: '#fff',
    fontWeight: 800,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    '&:hover': {
      background: '#d91b1b',
    },
  },
}));

const getTemplateOwner = (template: TemplateEntityV1beta3): string => {
  const owner = getEntityRelations(template, RELATION_OWNED_BY)[0];
  if (!owner) {
    return 'platform-team';
  }
  return parseEntityRef(owner).name;
};

const StyledTemplateCard = ({ template, onSelected }: TemplateCardProps) => {
  const classes = useStyles();
  const templateKind = String((template.spec as { type?: string })?.type ?? 'servico');
  const templateTitle = template.metadata.title ?? template.metadata.name;
  const tags = template.metadata.tags?.slice(0, 3) ?? [];

  return (
    <Card className={classes.templateCard}>
      <CardContent>
        <div className={classes.templateHead}>
          <Typography className={classes.templateKind}>{templateKind}</Typography>
          <StarBorderRounded className={classes.templateStar} fontSize="small" />
        </div>
        <Typography className={classes.templateName}>{templateTitle}</Typography>
        <Typography className={classes.templateDescription}>
          {template.metadata.description ??
            'Scaffolding para novo componente com padroes de engenharia da plataforma.'}
        </Typography>
        <div className={classes.templateMeta}>
          {tags.map(tag => (
            <Chip key={tag} label={tag} size="small" className={classes.metaChip} />
          ))}
        </div>
        <Typography className={classes.ownerText}>{getTemplateOwner(template)}</Typography>
      </CardContent>
      <CardActions className={classes.cardActions}>
        <Button
          className={classes.chooseButton}
          variant="contained"
          onClick={() => onSelected?.(template)}
        >
          Escolher
        </Button>
      </CardActions>
    </Card>
  );
};

const TemplateCount = () => {
  const classes = useStyles();
  const { entities } = useEntityList();
  const count = useMemo(
    () => entities.filter(entity => isTemplateEntityV1beta3(entity)).length,
    [entities],
  );

  return (
    <Typography className={classes.templatesCount}>
      Exibindo {count} template{count === 1 ? '' : 's'}
    </Typography>
  );
};

const StyledTemplateListPage = ({ templateFilter }: TemplateListPageProps) => {
  const classes = useStyles();
  const navigate = useNavigate();
  const templateRoute = useRouteRef(scaffolderPlugin.routes.selectedTemplate);
  const groups = useMemo(() => [{ title: <></>, filter: () => true }], []);

  return (
    <EntityListProvider>
      <Page themeId="home" className={classes.page}>
        <Header
          pageTitleOverride="Criar novo componente"
          title="Criar novo componente"
          subtitle="Acelere o desenvolvimento no S.H.I.E.L.D Platform usando templates padronizados com CI/CD pre-configurado, conformidade e padroes de arquitetura."
        >
          <Button
            className={classes.registerButton}
            component={RouterLink}
            to="/catalog-import"
            variant="outlined"
          >
            Registrar componente existente
          </Button>
        </Header>

        <Content className={classes.content}>
          <ContentHeader title="" />
          <CatalogFilterLayout>
            <CatalogFilterLayout.Filters>
              <EntitySearchBar />
              <EntityKindPicker initialFilter="template" hidden />
              <UserListPicker initialFilter="all" availableFilters={['all', 'starred']} />
              <TemplateCategoryPicker />
              <EntityTagPicker />
              <EntityOwnerPicker />
            </CatalogFilterLayout.Filters>

            <CatalogFilterLayout.Content>
              <div className={classes.templatesTop}>
                <Typography className={classes.templatesTitle}>Templates Disponiveis</Typography>
                <TemplateCount />
              </div>

              <TemplateGroups
                groups={groups}
                templateFilter={templateFilter}
                TemplateCardComponent={StyledTemplateCard}
                onTemplateSelected={template => {
                  const { namespace, name } = parseEntityRef(stringifyEntityRef(template));
                  navigate(templateRoute({ namespace, templateName: name }));
                }}
              />
            </CatalogFilterLayout.Content>
          </CatalogFilterLayout>
        </Content>
      </Page>
    </EntityListProvider>
  );
};

export const createComponentScaffolderProps = {
  headerOptions: {
    pageTitleOverride: 'Criar novo componente',
    title: 'Criar novo componente',
    subtitle:
      'Crie novos componentes no S.H.I.E.L.D Platform usando templates padronizados aprovados pela organizacao.',
  },
  components: {
    EXPERIMENTAL_TemplateListPageComponent: StyledTemplateListPage,
    EXPERIMENTAL_TemplateWizardPageComponent: StyledTemplateWizardPage,
    TaskPageComponent: StyledTaskPage,
  },
  contextMenu: {
    editor: false,
    actions: false,
    tasks: false,
    templatingExtensions: false,
  },
};
