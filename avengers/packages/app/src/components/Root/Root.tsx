import { PropsWithChildren, useEffect, useState } from 'react';
import { Avatar, makeStyles, Typography } from '@material-ui/core';
import HomeIcon from '@material-ui/icons/Home';
import ExtensionIcon from '@material-ui/icons/Extension';
import LibraryBooks from '@material-ui/icons/LibraryBooks';
import CreateComponentIcon from '@material-ui/icons/AddCircleOutline';
import LogoFull from './LogoFull';
import LogoIcon from './LogoIcon';
import {
  Settings as SidebarSettings,
  UserSettingsSignInAvatar,
} from '@backstage/plugin-user-settings';
import { SidebarSearchModal } from '@backstage/plugin-search';
import {
  Sidebar,
  sidebarConfig,
  SidebarDivider,
  SidebarGroup,
  SidebarItem,
  SidebarPage,
  SidebarScrollWrapper,
  SidebarSpace,
  useSidebarOpenState,
  Link,
} from '@backstage/core-components';
import MenuIcon from '@material-ui/icons/Menu';
import SearchIcon from '@material-ui/icons/Search';
import { MyGroupsSidebarItem } from '@backstage/plugin-org';
import GroupIcon from '@material-ui/icons/People';
import NotificationsIcon from '@material-ui/icons/NotificationsNoneOutlined';
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import clsx from 'clsx';
import { usePermission } from '@backstage/plugin-permission-react';
import { taskCreatePermission } from '@backstage/plugin-scaffolder-common/alpha';
import { identityApiRef, useApi } from '@backstage/core-plugin-api';

const useSidebarLogoStyles = makeStyles({
  root: {
    width: sidebarConfig.drawerWidthClosed,
    height: 84,
    display: 'flex',
    flexFlow: 'row nowrap',
    alignItems: 'center',
    marginBottom: 6,
  },
  link: {
    width: sidebarConfig.drawerWidthClosed,
    marginLeft: 18,
  },
});

const useRootStyles = makeStyles(theme => ({
  layout: {
    minHeight: '100vh',
    background: '#f3f6fb',
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    '& [class*="BackstageSidebar-root"]': {
      zIndex: theme.zIndex.appBar + 5,
    },
    '& [class*="BackstageSidebar-drawer"]': {
      background:
        'linear-gradient(180deg, #091126 0%, #0a142b 45%, #0a172f 100%)',
      borderRight: '1px solid #17294a',
      boxShadow: '6px 0 20px rgba(2, 10, 24, 0.28)',
      paddingTop: theme.spacing(0.4),
    },
    '& [class*="BackstageSidebarGroup-label"]': {
      color: '#7183a6',
      textTransform: 'uppercase',
      letterSpacing: 0.75,
      fontSize: 11,
      fontWeight: 700,
      margin: theme.spacing(0.2, 0.8, 0.6, 0.8),
    },
    '& [class*="BackstageSidebarItem-root"]': {
      margin: theme.spacing(0.35, 1),
      borderRadius: 10,
      color: '#9fb0cf',
      transition: 'background 140ms ease, color 140ms ease',
      height: 46,
    },
    '& [class*="BackstageSidebarItem-label"]': {
      fontWeight: 700,
      letterSpacing: 0.15,
      fontSize: 16,
    },
    '& [class*="BackstageSidebarItem-highlightable"]:hover': {
      background: '#162646',
      color: '#e6efff',
    },
    '& [class*="BackstageSidebarItem-selected"]': {
      borderLeft: '0 !important',
      background: 'linear-gradient(90deg, #ffe9e9 0%, #ffefef 100%)',
      color: '#d61111 !important',
      boxShadow: 'inset 0 0 0 1px #ffd4d4',
    },
    '& [class*="BackstageSidebarItem-selected"] [class*="BackstageSidebarItem-label"]': {
      color: '#d61111 !important',
    },
    '& [class*="BackstageSidebarItem-iconContainer"]': {
      marginRight: -theme.spacing(2.2),
    },
    '& [class*="BackstageSidebarItem-selected"] [class*="MuiSvgIcon-root"]': {
      color: '#e11d2e',
    },
    '& [class*="BackstageSidebarItem-root"] [class*="MuiSvgIcon-root"]': {
      color: '#9fb0cf',
      transition: 'color 140ms ease',
    },
    '& [class*="BackstageSidebarItem-root"]:hover [class*="MuiSvgIcon-root"]': {
      color: '#e6efff',
    },
    '& [class*="BackstageSidebarItem-selected"] [class*="MuiSvgIcon-root"]:first-child': {
      color: '#e11d2e',
    },
    '& [class*="BackstageSidebar-divider"]': {
      background: '#192c4d',
      margin: theme.spacing(1.1, 1.4),
    },
    '& [class*="BackstageSidebar-searchRoot"]': {
      marginBottom: theme.spacing(0.6),
    },
    '& [class*="BackstageSidebar-searchField"]': {
      color: '#b5c5e0',
    },
    '& [class*="BackstageSidebar-searchFieldHTMLInput"]::placeholder': {
      color: '#8da1c2',
      opacity: 1,
    },
    '& [class*="BackstageSidebarExpandButton-root"]': {
      color: '#9fb0cf',
    },
    '& [class*="BackstageSidebarPage-root"]': {
      minHeight: '100vh',
    },
    '& [class*="BackstageSidebarPage-root"] > main': {
      background: '#f3f6fb',
      overflowX: 'hidden',
    },
    '& [class*="BackstageSidebarGroup-root"]': {
      width: '100%',
    },
  },
  createItem: {
    '& [class*="BackstageSidebarItem-root"]': {
      background: '#ef1010',
      color: '#ffffff',
      boxShadow: '0 8px 18px rgba(239, 16, 16, 0.34)',
    },
    '& [class*="BackstageSidebarItem-root"] [class*="MuiSvgIcon-root"]': {
      color: '#ffffff',
    },
    '& [class*="BackstageSidebarItem-root"]:hover': {
      background: '#d50d0d',
      color: '#ffffff',
    },
    '& [class*="BackstageSidebarItem-selected"]': {
      background: '#ef1010',
      color: '#ffffff !important',
      boxShadow: '0 8px 18px rgba(239, 16, 16, 0.34)',
      borderLeft: '0 !important',
    },
    '& [class*="BackstageSidebarItem-selected"] [class*="BackstageSidebarItem-label"], & [class*="BackstageSidebarItem-selected"] [class*="MuiSvgIcon-root"]': {
      color: '#ffffff !important',
    },
  },
  userCard: {
    margin: theme.spacing(0.8, 1.2, 1),
    padding: theme.spacing(1.3),
    borderRadius: 12,
    border: '1px solid #21345b',
    background: 'linear-gradient(180deg, #0f1f3d 0%, #102545 100%)',
    color: '#dbe7ff',
  },
  userCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
  },
  userAvatar: {
    width: 32,
    height: 32,
    background: '#e11d2e',
    color: '#fff',
    fontWeight: 800,
    fontSize: 14,
  },
  userName: {
    fontWeight: 700,
    fontSize: 13,
    lineHeight: 1.1,
    color: '#f6f9ff',
  },
  userRole: {
    marginTop: theme.spacing(0.2),
    fontSize: 11,
    color: '#9db3da',
    textTransform: 'uppercase',
    letterSpacing: 0.35,
    fontWeight: 700,
  },
  userRef: {
    marginTop: theme.spacing(0.8),
    fontSize: 11,
    color: '#90a6cc',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
}));

const SidebarLogo = () => {
  const classes = useSidebarLogoStyles();
  const { isOpen } = useSidebarOpenState();

  return (
    <div className={classes.root}>
      <Link to="/" underline="none" className={classes.link} aria-label="Inicio">
        {isOpen ? <LogoFull /> : <LogoIcon />}
      </Link>
    </div>
  );
};

export const Root = ({ children }: PropsWithChildren<{}>) => (
  <RootLayout>{children}</RootLayout>
);

type SidebarIdentity = {
  displayName: string;
  userEntityRef: string;
  roleLabel: string;
};

const SidebarUserCard = () => {
  const classes = useRootStyles();
  const identityApi = useApi(identityApiRef);
  const { isOpen } = useSidebarOpenState();
  const [identity, setIdentity] = useState<SidebarIdentity | null>(null);

  useEffect(() => {
    let active = true;

    const loadIdentity = async () => {
      try {
        const profile = await identityApi.getProfileInfo();
        let userEntityRef = 'user:default/user';
        let ownershipRefs: string[] = [userEntityRef];

        try {
          const backstageIdentity = await identityApi.getBackstageIdentity();
          userEntityRef = backstageIdentity.userEntityRef;
          ownershipRefs = backstageIdentity.ownershipEntityRefs;
        } catch {
          // Local legacy identity can skip backstage identity details.
        }

        if (!active) {
          return;
        }

        const normalizedOwnershipRefs = ownershipRefs.map(ref => ref.toLowerCase());
        const isAdminByProfile = (profile.email ?? '').toLowerCase().startsWith('admin@');
        const isAdmin =
          normalizedOwnershipRefs.includes('group:default/devops') ||
          userEntityRef.toLowerCase() === 'user:default/admin' ||
          isAdminByProfile;
        const roleLabel = isAdmin ? 'Admin (DevOps)' : 'User (Desenvolvedor)';
        const fallbackName = userEntityRef.split('/').pop() ?? 'user';

        setIdentity({
          displayName: profile.displayName ?? fallbackName,
          userEntityRef,
          roleLabel,
        });
      } catch {
        // Best effort only for sidebar profile decoration.
      }
    };

    void loadIdentity();
    return () => {
      active = false;
    };
  }, [identityApi]);

  if (!isOpen || !identity) {
    return null;
  }

  return (
    <div className={classes.userCard}>
      <div className={classes.userCardHeader}>
        <Avatar className={classes.userAvatar}>
          {identity.displayName.slice(0, 1).toUpperCase()}
        </Avatar>
        <div>
          <Typography className={classes.userName}>{identity.displayName}</Typography>
          <Typography className={classes.userRole}>{identity.roleLabel}</Typography>
        </div>
      </div>
      <Typography className={classes.userRef}>{identity.userEntityRef}</Typography>
    </div>
  );
};

const RootLayout = ({ children }: PropsWithChildren<{}>) => {
  const classes = useRootStyles();
  const { allowed: canCreateComponents } = usePermission({
    permission: taskCreatePermission,
  });

  return (
    <div className={classes.layout}>
      <SidebarPage>
        <Sidebar>
          <SidebarLogo />
          <SidebarGroup label="Busca" icon={<SearchIcon />} to="/search">
            <SidebarSearchModal />
          </SidebarGroup>
          <SidebarDivider />
          <SidebarGroup label="Menu" icon={<MenuIcon />}>
            <SidebarItem icon={HomeIcon} to="catalog" text="Inicio" />
            <MyGroupsSidebarItem
              singularTitle="Meu Grupo"
              pluralTitle="Meus Grupos"
              icon={GroupIcon}
            />
            <SidebarItem icon={ExtensionIcon} to="api-docs" text="APIs" />
            <SidebarItem icon={LibraryBooks} to="docs" text="Documentacao" />
            {canCreateComponents ? (
              <div className={clsx(classes.createItem)}>
                <SidebarItem
                  icon={CreateComponentIcon}
                  to="create"
                  text="Criar..."
                />
              </div>
            ) : null}
            <SidebarDivider />
            <SidebarScrollWrapper />
          </SidebarGroup>
          <SidebarSpace />
          <SidebarUserCard />
          <SidebarDivider />
          <SidebarItem
            icon={NotificationsIcon}
            to="/notifications"
            text="Notificacoes"
          />
          <SidebarDivider />
          <SidebarGroup
            label="Configuracoes"
            icon={<UserSettingsSignInAvatar />}
            to="/settings"
          >
            <SidebarSettings />
          </SidebarGroup>
          <SidebarItem icon={ExitToAppIcon} to="/logout" text="Sair" />
        </Sidebar>
        {children}
      </SidebarPage>
    </div>
  );
};
