import { stringifyEntityRef } from '@backstage/catalog-model';
import { Page } from '@backstage/core-components';
import {
  AnalyticsContext,
  useApi,
  useRouteRef,
  useRouteRefParams,
} from '@backstage/core-plugin-api';
import { scaffolderPlugin } from '@backstage/plugin-scaffolder';
import type { TemplateWizardPageProps } from '@backstage/plugin-scaffolder/alpha';
import {
  scaffolderApiRef,
  useTemplateSecrets,
} from '@backstage/plugin-scaffolder-react';
import { Workflow } from '@backstage/plugin-scaffolder-react/alpha';
import type { JsonValue } from '@backstage/types';
import { Box, LinearProgress, Typography, makeStyles } from '@material-ui/core';
import { useCallback, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

const useStyles = makeStyles(theme => ({
  page: {
    minHeight: '100%',
    background: '#edf1f7',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
  },
  hero: {
    gridArea: 'pageHeader',
    gridColumn: '1 / -1',
    position: 'relative',
    background:
      'linear-gradient(140deg, #0f162b 0%, #121d39 52%, #1a2e5e 100%)',
    borderBottom: '1px solid #203869',
    minHeight: 176,
    width: '100%',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    inset: 0,
    background:
      'radial-gradient(140% 110% at 100% 0%, rgba(107, 156, 255, 0.26) 0%, rgba(107, 156, 255, 0) 60%)',
    pointerEvents: 'none',
  },
  heroInner: {
    position: 'relative',
    maxWidth: 1080,
    margin: '0 auto',
    padding: theme.spacing(4.5, 3, 5),
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(3, 2, 4),
    },
  },
  heroTitle: {
    color: '#f8fbff',
    fontWeight: 800,
    fontSize: 50,
    letterSpacing: -0.8,
    lineHeight: 1.05,
    [theme.breakpoints.down('sm')]: {
      fontSize: 38,
    },
  },
  heroSubtitle: {
    marginTop: theme.spacing(1),
    color: '#b9c9ea',
    fontSize: 17,
    lineHeight: 1.45,
    maxWidth: 860,
    [theme.breakpoints.down('sm')]: {
      fontSize: 15,
    },
  },
  workflowContainer: {
    gridArea: 'pageContent',
    width: '100%',
    maxWidth: 1080,
    justifySelf: 'center',
    margin: '-36px auto 0',
    padding: theme.spacing(0, 3, 5),
    [theme.breakpoints.down('sm')]: {
      marginTop: '-30px',
      padding: theme.spacing(0, 1.5, 4),
    },
    '& [class*="BackstageContent-root"]': {
      padding: 0,
      minWidth: 0,
    },
    '& [class*="BackstageInfoCard-root"]': {
      width: '100%',
    },
    '& [class*="MuiCard-root"], & [class*="MuiPaper-root"]': {
      borderRadius: 14,
      border: '1px solid #d8e0ee',
      boxShadow: '0 12px 28px rgba(15, 23, 42, 0.08)',
      background: '#ffffff',
    },
    '& [class*="MuiCardHeader-root"]': {
      borderBottom: '1px solid #e7edf8',
      padding: theme.spacing(3.2, 3, 2),
    },
    '& [class*="MuiCardHeader-title"]': {
      color: '#111827',
      fontSize: 40,
      lineHeight: 1.08,
      fontWeight: 800,
      letterSpacing: -0.6,
      [theme.breakpoints.down('sm')]: {
        fontSize: 30,
      },
    },
    '& [class*="MuiCardHeader-subheader"]': {
      color: '#63708a',
      marginTop: theme.spacing(0.6),
      fontSize: 15,
      lineHeight: 1.5,
    },
    '& [class*="MuiStepper-root"]': {
      padding: theme.spacing(4, 4, 3),
      background: '#ffffff',
      borderBottom: '1px solid #e9eef8',
      overflowX: 'auto',
    },
    '& [class*="MuiStepConnector-line"]': {
      borderColor: '#d6deeb',
      borderTopWidth: 2,
    },
    '& [class*="MuiStepConnector-active"] [class*="MuiStepConnector-line"], & [class*="MuiStepConnector-completed"] [class*="MuiStepConnector-line"]': {
      borderColor: '#ef1010',
    },
    '& [class*="MuiStepLabel-label"]': {
      marginTop: theme.spacing(0.9),
      color: '#95a4be',
      fontWeight: 800,
      letterSpacing: 0.8,
      fontSize: 12,
      textTransform: 'uppercase',
    },
    '& [class*="MuiStepLabel-active"], & [class*="MuiStepLabel-completed"]': {
      color: '#0f172a',
    },
    '& [class*="MuiStepIcon-root"]': {
      color: '#d9e2f0',
      width: 34,
      height: 34,
    },
    '& [class*="MuiStepIcon-text"]': {
      fontWeight: 800,
      fontSize: 14,
    },
    '& [class*="MuiStepIcon-active"], & [class*="MuiStepIcon-completed"]': {
      color: '#ef1010',
    },
    '& [class*="MuiStepIcon-root"]:not([class*="MuiStepIcon-active"]):not([class*="MuiStepIcon-completed"])': {
      color: '#ffffff',
      border: '2px solid #d8e1ef',
      borderRadius: '50%',
    },
    '& [class*="BackstageTemplateStepper-formWrapper"]': {
      padding: theme.spacing(4),
      background: '#ffffff',
      [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(2.4, 2),
      },
    },
    '& [class*="MuiFormLabel-root"]': {
      color: '#0f172a',
      fontWeight: 700,
      fontSize: 16,
      marginBottom: theme.spacing(0.8),
    },
    '& [class*="MuiInputBase-root"]': {
      borderRadius: 8,
      background: '#fbfdff',
    },
    '& [class*="MuiInputBase-input"], & textarea': {
      fontSize: 17,
      color: '#0f172a',
    },
    '& [class*="MuiInputBase-input"]::placeholder, & textarea::placeholder': {
      color: '#99a5ba',
      opacity: 1,
    },
    '& [class*="MuiFormHelperText-root"]': {
      marginTop: theme.spacing(0.6),
      color: '#7d8aa1',
      fontSize: 13,
      lineHeight: 1.4,
    },
    '& [class*="MuiSelect-select"]': {
      fontSize: 17,
    },
    '& [class*="BackstageTemplateStepper-footer"]': {
      marginTop: theme.spacing(4),
      borderTop: '1px solid #e8eef8',
      paddingTop: theme.spacing(3),
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    '& [class*="BackstageTemplateStepper-backButton"]': {
      borderRadius: 8,
      border: '1px solid #cfd8e8',
      color: '#39475f',
      fontWeight: 700,
      padding: theme.spacing(1.2, 3),
    },
    '& [class*="MuiButton-containedPrimary"]': {
      borderRadius: 8,
      minWidth: 140,
      background: '#ef1010',
      color: '#ffffff',
      fontWeight: 800,
      letterSpacing: 0.7,
      fontSize: 16,
      padding: theme.spacing(1.2, 3.4),
      boxShadow: '0 6px 14px rgba(239, 16, 16, 0.28)',
      '&:hover': {
        background: '#d70d0d',
      },
    },
    '& [class*="MuiTable-root"]': {
      border: '1px solid #e5ebf7',
      borderRadius: 10,
      overflow: 'hidden',
    },
    '& [class*="MuiTableHead-root"] [class*="MuiTableCell-root"]': {
      textTransform: 'uppercase',
      letterSpacing: 0.55,
      fontSize: 11,
      color: '#6a7891',
      fontWeight: 700,
    },
    '& [class*="MuiTableRow-root"]:nth-child(even)': {
      background: '#f8fbff',
    },
    '& [class*="MuiTableCell-root"]': {
      borderBottom: '1px solid #edf2fb',
      fontSize: 14,
      color: '#243047',
      padding: theme.spacing(1.5, 2.2),
    },
  },
  progress: {
    borderRadius: 8,
    marginBottom: theme.spacing(1.8),
    '& [class*="MuiLinearProgress-bar"]': {
      background: '#ef1010',
    },
  },
  helperBox: {
    marginTop: theme.spacing(2),
    borderRadius: 12,
    border: '1px solid #d7e3fa',
    background: '#edf4ff',
    color: '#23406e',
    padding: theme.spacing(1.6, 1.8),
    fontSize: 13,
    lineHeight: 1.45,
    boxShadow: '0 6px 14px rgba(64, 105, 173, 0.08)',
  },
  helperStrong: {
    fontWeight: 800,
    color: '#15386e',
  },
}));

export const StyledTemplateWizardPage = (props: TemplateWizardPageProps) => {
  const classes = useStyles();
  const rootRouteRef = useRouteRef(scaffolderPlugin.routes.root);
  const taskRouteRef = useRouteRef(scaffolderPlugin.routes.ongoingTask);
  const navigate = useNavigate();
  const { templateName, namespace } = useRouteRefParams(
    scaffolderPlugin.routes.selectedTemplate,
  );
  const { secrets } = useTemplateSecrets();
  const scaffolderApi = useApi(scaffolderApiRef);
  const [isCreating, setIsCreating] = useState(false);
  const templateRef = stringifyEntityRef({
    kind: 'Template',
    namespace,
    name: templateName,
  });

  const onCreate = useCallback(
    async (values: Record<string, JsonValue>) => {
      if (isCreating) {
        return;
      }
      setIsCreating(true);
      try {
        const { taskId } = await scaffolderApi.scaffold({
          templateRef,
          values,
          secrets,
        });
        navigate(taskRouteRef({ taskId }));
      } finally {
        setIsCreating(false);
      }
    },
    [isCreating, navigate, scaffolderApi, secrets, taskRouteRef, templateRef],
  );

  const onError = useCallback(
    () => <Navigate to={rootRouteRef()} />,
    [rootRouteRef],
  );

  return (
    <AnalyticsContext attributes={{ entityRef: templateRef }}>
      <Page themeId="home" className={classes.page}>
        <div className={classes.hero}>
          <div className={classes.heroGlow} />
          <Box className={classes.heroInner}>
            <Typography className={classes.heroTitle}>
              Criar novo componente
            </Typography>
            <Typography className={classes.heroSubtitle}>
              Siga o golden path da S.H.I.E.L.D Platform para provisionar
              servicos com padroes de plataforma, CI/CD e GitOps prontos.
            </Typography>
          </Box>
        </div>
        <div className={classes.workflowContainer}>
          {isCreating ? (
            <LinearProgress
              className={classes.progress}
              variant="indeterminate"
            />
          ) : null}
          <Workflow
            namespace={namespace}
            templateName={templateName}
            onCreate={onCreate}
            onError={onError}
            extensions={props.customFieldExtensions}
            layouts={props.layouts}
            components={props.components}
            formProps={props.formProps}
          />
          <Box className={classes.helperBox}>
            <span className={classes.helperStrong}>Dica de stack:</span>{' '}
            para APIs internas de alta vazao, padrao recomendado e Node.js;
            para workloads orientados a dados, considere Python.
          </Box>
        </div>
      </Page>
    </AnalyticsContext>
  );
};
