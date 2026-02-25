import { Box, makeStyles } from '@material-ui/core';

const useStyles = makeStyles({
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
});

const LogoIcon = () => {
  const classes = useStyles();

  return (
    <Box className={classes.mark}>
      <span className={classes.markInner} />
    </Box>
  );
};

export default LogoIcon;
