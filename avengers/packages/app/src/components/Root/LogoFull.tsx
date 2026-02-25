import { Box, Typography, makeStyles } from '@material-ui/core';
import { SHIELD_BRAND_NAME, SHIELD_BRAND_SHORT } from '../../branding';

const useStyles = makeStyles(theme => ({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.3),
  },
  textBlock: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1,
  },
  mark: {
    width: 34,
    height: 34,
    borderRadius: 7,
    background: '#ef1010',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 6px 14px rgba(239, 16, 16, 0.34)',
  },
  markInner: {
    width: 12,
    height: 12,
    borderRadius: 3,
    border: '2px solid #ffffff',
    transform: 'rotate(45deg)',
  },
  text: {
    color: '#f4f8ff',
    fontWeight: 800,
    fontSize: 30,
    letterSpacing: -0.2,
    lineHeight: 1,
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
  },
  subtitle: {
    color: '#9db4dc',
    fontWeight: 700,
    letterSpacing: 0.5,
    fontSize: 10,
    textTransform: 'uppercase',
    marginTop: theme.spacing(0.2),
  },
}));

const LogoFull = () => {
  const classes = useStyles();

  return (
    <Box className={classes.root}>
      <span className={classes.mark}>
        <span className={classes.markInner} />
      </span>
      <span className={classes.textBlock}>
        <Typography component="span" className={classes.text}>
          {SHIELD_BRAND_SHORT}
        </Typography>
        <Typography component="span" className={classes.subtitle}>
          {SHIELD_BRAND_NAME}
        </Typography>
      </span>
    </Box>
  );
};

export default LogoFull;
