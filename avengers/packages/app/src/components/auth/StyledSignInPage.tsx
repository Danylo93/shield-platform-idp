import React, { useEffect, useMemo, useState } from 'react';
import {
  SignInPageProps,
  discoveryApiRef,
  microsoftAuthApiRef,
  useApi,
  type ProfileInfo,
} from '@backstage/core-plugin-api';
import { UserIdentity } from '@backstage/core-components';
import {
  Box,
  Button,
  Checkbox,
  Container,
  Grid,
  InputAdornment,
  Link,
  Paper,
  TextField,
  Typography,
  makeStyles,
} from '@material-ui/core';
import SecurityOutlined from '@material-ui/icons/SecurityOutlined';
import FlashOnOutlined from '@material-ui/icons/FlashOnOutlined';
import VisibilityOutlined from '@material-ui/icons/VisibilityOutlined';
import LockOutlined from '@material-ui/icons/LockOutlined';
import PersonOutline from '@material-ui/icons/PersonOutline';
import {
  AUTH_PROVIDER_STORAGE_KEY,
  LOCAL_AUTH_SESSION_STORAGE_KEY,
  MICROSOFT_PROVIDER,
} from './constants';
import { SHIELD_BRAND_NAME, SHIELD_DOCS_PATH, SHIELD_SUPPORT_EMAIL } from '../../branding';

type LocalAuthRefreshResponse = {
  profile: ProfileInfo;
  backstageIdentity: {
    token: string;
    identity: {
      type: 'user';
      userEntityRef: string;
      ownershipEntityRefs: string[];
    };
  };
};

const useStyles = makeStyles(theme => ({
  page: {
    minHeight: '100vh',
    background:
      'radial-gradient(circle at top right, #f6f8fc 0%, #f2f5fa 36%, #eef2f7 100%)',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    color: '#182033',
    display: 'flex',
    flexDirection: 'column',
  },
  topBar: {
    height: 68,
    borderBottom: '1px solid #e4e8f0',
    background: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing(0, 3),
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    fontWeight: 800,
    fontSize: 24,
    color: '#111827',
  },
  brandDot: {
    width: 18,
    height: 18,
    borderRadius: '50%',
    background: '#ff2d2d',
  },
  topLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
  },
  topLink: {
    color: '#5f6b82',
    fontWeight: 600,
    fontSize: 13,
  },
  supportBtn: {
    borderRadius: 10,
    borderColor: '#ffc9c9',
    color: '#e11d2e',
    textTransform: 'none',
    fontWeight: 700,
    background: '#fff7f7',
    '&:hover': {
      background: '#ffecec',
      borderColor: '#ffb0b0',
    },
  },
  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    paddingTop: theme.spacing(4),
    paddingBottom: theme.spacing(4),
  },
  authCard: {
    borderRadius: 14,
    border: '1px solid #dfe6f0',
    boxShadow: '0 16px 36px rgba(15, 23, 42, 0.09)',
    overflow: 'hidden',
  },
  leftPanel: {
    background: '#f2f5fa',
    minHeight: 560,
    padding: theme.spacing(5, 4.5),
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  rightPanel: {
    background: '#ffffff',
    minHeight: 560,
    padding: theme.spacing(5, 4.5),
  },
  titleStrong: {
    fontSize: 48,
    lineHeight: 1,
    fontWeight: 900,
    marginBottom: theme.spacing(1),
  },
  titleAccent: {
    color: '#ff2020',
  },
  paragraph: {
    color: '#5d6881',
    fontSize: 18,
    lineHeight: 1.5,
    maxWidth: 440,
  },
  featureRow: {
    display: 'flex',
    gap: theme.spacing(1.5),
    alignItems: 'flex-start',
    marginBottom: theme.spacing(2.4),
  },
  featureIconWrap: {
    width: 38,
    height: 38,
    minWidth: 38,
    borderRadius: 10,
    background: '#ffe8e8',
    color: '#e11d2e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontWeight: 800,
    fontSize: 17,
    color: '#111827',
  },
  featureDesc: {
    color: '#667085',
    fontSize: 13,
  },
  version: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 600,
  },
  welcomeTitle: {
    color: '#111827',
    fontSize: 36,
    fontWeight: 900,
    marginBottom: theme.spacing(0.6),
  },
  welcomeDesc: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: theme.spacing(3.2),
  },
  fieldLabel: {
    color: '#4b5563',
    fontWeight: 700,
    fontSize: 12,
    marginBottom: theme.spacing(0.7),
  },
  field: {
    marginBottom: theme.spacing(1.8),
    '& .MuiOutlinedInput-root': {
      borderRadius: 10,
      background: '#fbfdff',
    },
  },
  passwordMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  forgotLink: {
    color: '#e11d2e',
    fontWeight: 700,
    fontSize: 12,
  },
  rememberRow: {
    marginTop: theme.spacing(0.2),
    marginBottom: theme.spacing(1.8),
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(0.6),
    color: '#6b7280',
    fontSize: 13,
  },
  signInBtn: {
    marginTop: theme.spacing(0.8),
    borderRadius: 9,
    minHeight: 48,
    background: '#ff1111',
    color: '#fff',
    textTransform: 'none',
    fontWeight: 800,
    fontSize: 16,
    '&:hover': {
      background: '#e20f0f',
    },
  },
  dividerWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.2),
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    marginTop: theme.spacing(2.2),
    marginBottom: theme.spacing(2.2),
  },
  dividerLine: {
    height: 1,
    flex: 1,
    background: '#e5e7eb',
  },
  ssoBtn: {
    minHeight: 46,
    borderRadius: 9,
    borderColor: '#d8dee8',
    textTransform: 'none',
    fontWeight: 700,
    color: '#334155',
  },
  footerHelp: {
    marginTop: theme.spacing(2),
    color: '#6b7280',
    fontSize: 13,
    textAlign: 'center',
  },
  requestLink: {
    color: '#e11d2e',
    fontWeight: 800,
    marginLeft: theme.spacing(0.4),
  },
  bottomLegal: {
    textAlign: 'center',
    color: '#9aa5b7',
    fontSize: 11,
    padding: theme.spacing(0, 2, 2),
  },
  localHint: {
    marginTop: theme.spacing(1.2),
    color: '#64748b',
    fontSize: 12,
  },
}));

function parseUserIdFromEntityRef(entityRef: string) {
  const parts = entityRef.split('/');
  return parts[parts.length - 1] ?? 'user';
}

function clearStoredLocalSession() {
  localStorage.removeItem(LOCAL_AUTH_SESSION_STORAGE_KEY);
  sessionStorage.removeItem(LOCAL_AUTH_SESSION_STORAGE_KEY);
}

function parseTokenExpiration(token: string) {
  try {
    const payload = token.split('.')[1];
    if (!payload) {
      return undefined;
    }

    const normalizedPayload = payload
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const parsedPayload = JSON.parse(window.atob(normalizedPayload));

    if (typeof parsedPayload.exp !== 'number') {
      return undefined;
    }

    return parsedPayload.exp * 1000;
  } catch {
    return undefined;
  }
}

function createLocalUserIdentity(session: LocalAuthRefreshResponse) {
  const userId = parseUserIdFromEntityRef(
    session.backstageIdentity.identity.userEntityRef,
  );

  return UserIdentity.fromLegacy({
    userId,
    profile: session.profile,
    getIdToken: async () => session.backstageIdentity.token,
    signOut: async () => {
      clearStoredLocalSession();
      localStorage.removeItem(AUTH_PROVIDER_STORAGE_KEY);
    },
  });
}

function readStoredLocalSession() {
  const rawSession =
    localStorage.getItem(LOCAL_AUTH_SESSION_STORAGE_KEY) ??
    sessionStorage.getItem(LOCAL_AUTH_SESSION_STORAGE_KEY);

  if (!rawSession) {
    return undefined;
  }

  try {
    const parsedSession = JSON.parse(rawSession) as LocalAuthRefreshResponse;
    const expiration = parseTokenExpiration(parsedSession.backstageIdentity.token);

    if (expiration && Date.now() >= expiration) {
      clearStoredLocalSession();
      return undefined;
    }

    return parsedSession;
  } catch {
    clearStoredLocalSession();
    return undefined;
  }
}

export const StyledSignInPage = ({ onSignInSuccess }: SignInPageProps) => {
  const classes = useStyles();
  const microsoftAuthApi = useApi(microsoftAuthApiRef);
  const discoveryApi = useApi(discoveryApiRef);
  const [corporateId, setCorporateId] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  const signInWithMicrosoft = async () => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const identityResponse = await microsoftAuthApi.getBackstageIdentity({
        instantPopup: true,
      });

      if (!identityResponse) {
        throw new Error(
          'Nao foi possivel concluir o login SSO. Verifique a configuracao do Azure AD.',
        );
      }

      const profile = await microsoftAuthApi.getProfile();
      clearStoredLocalSession();
      localStorage.setItem(AUTH_PROVIDER_STORAGE_KEY, MICROSOFT_PROVIDER);

      onSignInSuccess(
        UserIdentity.create({
          identity: identityResponse.identity,
          authApi: microsoftAuthApi,
          profile,
        }),
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Falha ao autenticar com Microsoft.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const signInWithLocalCredentials = async () => {
    setErrorMessage(null);

    const username = corporateId.trim();
    if (!username || !password) {
      setErrorMessage('Informe usuario e senha para login local.');
      return;
    }

    setLoading(true);
    try {
      const authBaseUrl = await discoveryApi.getBaseUrl('auth');
      const basicAuth = window.btoa(`${username}:${password}`);
      const response = await fetch(`${authBaseUrl}/local/refresh`, {
        method: 'GET',
        headers: {
          Authorization: `Basic ${basicAuth}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('Usuario ou senha invalidos.');
        }

        throw new Error('Falha ao autenticar no provedor local.');
      }

      const localSession = (await response.json()) as LocalAuthRefreshResponse;
      clearStoredLocalSession();
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem(
        LOCAL_AUTH_SESSION_STORAGE_KEY,
        JSON.stringify(localSession),
      );
      localStorage.setItem(AUTH_PROVIDER_STORAGE_KEY, 'local');

      onSignInSuccess(createLocalUserIdentity(localSession));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Falha ao autenticar com usuario e senha.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: React.FormEventHandler = event => {
    event.preventDefault();
    void signInWithLocalCredentials();
  };

  useEffect(() => {
    let active = true;

    const tryRestoreSession = async () => {
      const localSession = readStoredLocalSession();

      if (localSession && active) {
        localStorage.setItem(AUTH_PROVIDER_STORAGE_KEY, 'local');
        onSignInSuccess(createLocalUserIdentity(localSession));
        return;
      }

      try {
        const identityResponse = await microsoftAuthApi.getBackstageIdentity({
          optional: true,
        });
        if (!identityResponse || !active) {
          return;
        }

        const profile = await microsoftAuthApi.getProfile({ optional: true });
        if (!active) {
          return;
        }

        localStorage.setItem(AUTH_PROVIDER_STORAGE_KEY, MICROSOFT_PROVIDER);
        onSignInSuccess(
          UserIdentity.create({
            identity: identityResponse.identity,
            authApi: microsoftAuthApi,
            profile,
          }),
        );
      } catch {
        // Session restoration is best-effort only.
      }
    };

    void tryRestoreSession();
    return () => {
      active = false;
    };
  }, [microsoftAuthApi, onSignInSuccess]);

  return (
    <div className={classes.page}>
      <header className={classes.topBar}>
        <div className={classes.brand}>
          <span className={classes.brandDot} />
          <span>{SHIELD_BRAND_NAME}</span>
        </div>
        <div className={classes.topLinks}>
          <Link href={SHIELD_DOCS_PATH} className={classes.topLink}>
            Documentacao
          </Link>
          <Button
            variant="outlined"
            size="small"
            className={classes.supportBtn}
            component="a"
            href={`mailto:${SHIELD_SUPPORT_EMAIL}`}
          >
            Suporte
          </Button>
        </div>
      </header>

      <main className={classes.main}>
        <Container maxWidth="lg">
          <Paper className={classes.authCard}>
            <Grid container>
              <Grid item xs={12} md={6}>
                <section className={classes.leftPanel}>
                  <div>
                    <Typography component="h1" className={classes.titleStrong}>
                      Modernizando a
                      <br />
                      <span className={classes.titleAccent}>Experiencia Dev</span>
                    </Typography>
                    <Typography className={classes.paragraph}>
                      Acesse o portal interno para gerenciar servicos, monitorar
                      deploys e colaborar com seu time.
                    </Typography>
                  </div>

                  <div>
                    <div className={classes.featureRow}>
                      <div className={classes.featureIconWrap}>
                        <SecurityOutlined fontSize="small" />
                      </div>
                      <div>
                        <Typography className={classes.featureTitle}>
                          Acesso Seguro
                        </Typography>
                        <Typography className={classes.featureDesc}>
                          Gestao de identidade corporativa e single sign-on.
                        </Typography>
                      </div>
                    </div>
                    <div className={classes.featureRow}>
                      <div className={classes.featureIconWrap}>
                        <FlashOnOutlined fontSize="small" />
                      </div>
                      <div>
                        <Typography className={classes.featureTitle}>
                          Deploys Rapidos
                        </Typography>
                        <Typography className={classes.featureDesc}>
                          Fluxos otimizados para entrega rapida em producao.
                        </Typography>
                      </div>
                    </div>
                  </div>

                  <Typography className={classes.version}>
                    {currentYear} S.H.I.E.L.D Design System v1.0
                  </Typography>
                </section>
              </Grid>

              <Grid item xs={12} md={6}>
                <section className={classes.rightPanel}>
                  <Typography className={classes.welcomeTitle}>Bem-vindo de volta</Typography>
                  <Typography className={classes.welcomeDesc}>
                    Informe suas credenciais para continuar no console.
                  </Typography>

                  <form onSubmit={onSubmit}>
                    <Typography className={classes.fieldLabel}>ID Corporativo</Typography>
                    <TextField
                      fullWidth
                      variant="outlined"
                      placeholder="ex.: admin"
                      className={classes.field}
                      value={corporateId}
                      onChange={event => setCorporateId(event.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonOutline fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <div className={classes.passwordMeta}>
                      <Typography className={classes.fieldLabel}>Senha</Typography>
                      <Link href="#" className={classes.forgotLink}>
                        Esqueceu a senha?
                      </Link>
                    </div>
                    <TextField
                      fullWidth
                      variant="outlined"
                      type="password"
                      placeholder="*******"
                      className={classes.field}
                      value={password}
                      onChange={event => setPassword(event.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlined fontSize="small" />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <VisibilityOutlined fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <Box className={classes.rememberRow}>
                      <Checkbox
                        size="small"
                        color="default"
                        checked={remember}
                        onChange={event => setRemember(event.target.checked)}
                      />
                      <span>Lembrar este dispositivo</span>
                    </Box>

                    <Button
                      fullWidth
                      type="submit"
                      variant="contained"
                      className={classes.signInBtn}
                      disabled={loading}
                    >
                      {loading ? 'Entrando...' : 'Entrar'}
                    </Button>

                    <Typography className={classes.localHint}>
                      Login local para testes: `admin/admin123` (DevOps) ou `user/user123` (Desenvolvedor).
                    </Typography>

                    <div className={classes.dividerWrap}>
                      <span className={classes.dividerLine} />
                      <span>Ou continue com</span>
                      <span className={classes.dividerLine} />
                    </div>

                    <Button
                      fullWidth
                      variant="outlined"
                      className={classes.ssoBtn}
                      onClick={() => void signInWithMicrosoft()}
                      disabled={loading}
                    >
                      Entrar com Microsoft
                    </Button>
                    {errorMessage ? (
                      <Typography
                        style={{ marginTop: 12, color: '#b91c1c', fontSize: 13 }}
                      >
                        {errorMessage}
                      </Typography>
                    ) : null}
                  </form>

                  <Typography className={classes.footerHelp}>
                    Novo na S.H.I.E.L.D Platform?
                    <Link href="#" className={classes.requestLink}>
                      Solicitar acesso
                    </Link>
                  </Typography>
                </section>
              </Grid>
            </Grid>
          </Paper>
        </Container>
      </main>

      <footer className={classes.bottomLegal}>
        Politica de Privacidade | Termos de Servico | Regras de Uso Interno
      </footer>
    </div>
  );
};
