import type { ScaffolderTaskOutput } from '@backstage/plugin-scaffolder-common';
import { TaskPage } from '@backstage/plugin-scaffolder';
import { Box, makeStyles } from '@material-ui/core';
import type { ComponentType, ReactNode } from 'react';

type StyledTaskPageProps = {
  children?: ReactNode;
  TemplateOutputsComponent?: ComponentType<{
    output?: ScaffolderTaskOutput;
  }>;
};

const useStyles = makeStyles(theme => ({
  root: {
    minHeight: '100%',
    background: '#edf1f7',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    '& [class*="BackstageHeader-root"]': {
      background:
        'linear-gradient(140deg, #0f162b 0%, #121d39 52%, #1a2e5e 100%)',
      borderBottom: '1px solid #243e6d',
    },
    '& [class*="BackstageHeader-title"]': {
      color: '#f8fbff',
      fontWeight: 800,
      fontSize: 44,
      letterSpacing: -0.6,
      [theme.breakpoints.down('sm')]: {
        fontSize: 32,
      },
    },
    '& [class*="BackstageHeader-title"] code': {
      color: '#f8fbff',
      background: 'transparent',
      fontSize: 'inherit',
      fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    },
    '& [class*="BackstageHeader-subtitle"]': {
      color: '#b9c9ea',
      fontWeight: 600,
    },
    '& [class*="BackstageContent-content"]': {
      maxWidth: 1080,
      margin: '0 auto',
      padding: theme.spacing(2.5, 3, 5),
      [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(2, 1.5, 3.5),
      },
    },
    '& [class*="MuiPaper-root"]': {
      borderRadius: 14,
      border: '1px solid #d8e0ee',
      boxShadow: '0 10px 24px rgba(15, 23, 42, 0.08)',
    },
    '& [class*="MuiLinearProgress-root"]': {
      height: 6,
      background: '#e5ebf6',
      borderRadius: 999,
    },
    '& [class*="MuiLinearProgress-bar"]': {
      background: '#ef1010',
    },
    '& [class*="MuiStepConnector-active"] [class*="MuiStepConnector-line"], & [class*="MuiStepConnector-completed"] [class*="MuiStepConnector-line"]': {
      borderColor: '#ef1010',
    },
    '& [data-testid="step-label"]': {
      fontWeight: 700,
    },
    '& [class*="MuiStepLabel-label"]': {
      marginTop: theme.spacing(0.6),
      fontSize: 13,
      color: '#8391a9',
      fontWeight: 700,
    },
    '& [class*="MuiStepLabel-active"], & [class*="MuiStepLabel-completed"]': {
      color: '#0f172a',
    },
    '& [class*="MuiStepIcon-root"]': {
      color: '#cad5e8',
      width: 34,
      height: 34,
    },
    '& [class*="MuiStepIcon-active"], & [class*="MuiStepIcon-completed"]': {
      color: '#ef1010',
    },
    '& [class*="MuiStepIcon-root"]:not([class*="MuiStepIcon-active"]):not([class*="MuiStepIcon-completed"])': {
      color: '#ffffff',
      border: '2px solid #d8e1ef',
      borderRadius: '50%',
    },
    '& [data-testid="cancel-button"], & [data-testid="retry-button"]': {
      borderRadius: 8,
      border: '1px solid #cdd6e5',
      color: '#334155',
      padding: theme.spacing(0.9, 2),
    },
    '& [data-testid="start-over-button"]': {
      borderRadius: 8,
      background: '#ef1010',
      color: '#ffffff',
      fontWeight: 800,
      letterSpacing: 0.6,
      boxShadow: '0 6px 14px rgba(239, 16, 16, 0.26)',
      '&:hover': {
        background: '#d70d0d',
      },
    },
    '& [class*="MuiButton-outlinedPrimary"]': {
      borderRadius: 8,
      borderColor: '#cfd8e8',
      color: '#334155',
    },
    '& [data-testid="cancel-button"], & [data-testid="retry-button"], & [data-testid="start-over-button"]': {
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontWeight: 800,
    },
    '& [data-testid="output-box"] [class*="MuiPaper-root"]': {
      background: '#ffffff',
    },
    '& [class*="BackstageLogViewer-root"]': {
      background: '#0b1324',
      borderRadius: 10,
      overflow: 'hidden',
      border: '1px solid #223a61',
      boxShadow: '0 14px 28px rgba(7, 19, 42, 0.35)',
    },
    '& [class*="BackstageLogViewer-header"]': {
      borderBottom: '1px solid #24385d',
      background: '#131f38',
      padding: theme.spacing(0, 1),
    },
    '& [class*="BackstageLogViewer-log"]': {
      color: '#d5e2ff',
      fontFamily: "'JetBrains Mono', 'Consolas', monospace",
      fontSize: 12,
    },
    '& [class*="BackstageLogViewer-line"]': {
      '&:hover': {
        background: '#172746',
      },
    },
    '& [class*="BackstageLogViewer-lineNumber"]': {
      color: '#7db0ff',
      borderRight: '1px solid #2c4169',
    },
  },
}));

export const StyledTaskPage = (props: StyledTaskPageProps) => {
  const classes = useStyles();
  return (
    <Box className={classes.root}>
      <TaskPage {...props} />
    </Box>
  );
};
