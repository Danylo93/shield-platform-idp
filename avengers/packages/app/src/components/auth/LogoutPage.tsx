import { useEffect } from 'react';
import { Progress } from '@backstage/core-components';
import { discoveryApiRef, microsoftAuthApiRef, useApi } from '@backstage/core-plugin-api';
import {
  AUTH_PROVIDER_STORAGE_KEY,
  LOCAL_AUTH_SESSION_STORAGE_KEY,
  MICROSOFT_PROVIDER,
} from './constants';

export const LogoutPage = () => {
  const microsoftAuthApi = useApi(microsoftAuthApiRef);
  const discoveryApi = useApi(discoveryApiRef);

  useEffect(() => {
    const logout = async () => {
      const provider = localStorage.getItem(AUTH_PROVIDER_STORAGE_KEY);

      try {
        if (provider === MICROSOFT_PROVIDER) {
          await microsoftAuthApi.signOut();
        } else {
          const authBaseUrl = await discoveryApi.getBaseUrl('auth');
          await fetch(`${authBaseUrl}/local/logout`, {
            method: 'POST',
            credentials: 'include',
          });
        }
      } catch {
        // Ignore failures and clear local session anyway.
      } finally {
        localStorage.removeItem(AUTH_PROVIDER_STORAGE_KEY);
        localStorage.removeItem(LOCAL_AUTH_SESSION_STORAGE_KEY);
        sessionStorage.removeItem(LOCAL_AUTH_SESSION_STORAGE_KEY);
        window.location.assign('/');
      }
    };

    void logout();
  }, [discoveryApi, microsoftAuthApi]);

  return <Progress />;
};
