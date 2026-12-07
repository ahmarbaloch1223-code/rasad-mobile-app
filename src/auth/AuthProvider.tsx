import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  apiRequest,
  establishSession,
  hasSessionTokens,
  logoutSession,
} from '@/services/apiClient';

export interface Profile {
  id: string;
  fullName: string;
  businessName: string;
  phone: string;
  address: string;
  email: string;
}

interface BackendCustomer {
  _id: string;
  phone: string;
  email?: string;
  name?: string;
  businessName?: string;
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

type AuthContextValue = {
  profile: Profile | null;
  isAuthenticated: boolean;
  isProfileComplete: boolean;
  isReady: boolean;
  error: string | null;
  register: (data: {
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  login: (identifier: string, password: string) => Promise<void>;
  completeProfile: (profile: { fullName: string; businessName: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function mapCustomer(customer: BackendCustomer): Profile {
  return {
    id: customer._id,
    fullName: customer.name ?? '',
    businessName: customer.businessName ?? '',
    phone: customer.phone.startsWith('+92') ? customer.phone.slice(3) : customer.phone,
    address: '',
    email: customer.email ?? '',
  };
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    const customer = await apiRequest<BackendCustomer>('/app/me');
    const nextProfile = mapCustomer(customer);
    setProfile(nextProfile);
    setIsAuthenticated(true);
    setIsProfileComplete(Boolean(customer.name && customer.businessName));
    return nextProfile;
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        if (await hasSessionTokens()) {
          const customer = await apiRequest<BackendCustomer>('/app/me');
          if (!active) return;
          const nextProfile = mapCustomer(customer);
          setProfile(nextProfile);
          setIsAuthenticated(true);
          setIsProfileComplete(Boolean(customer.name && customer.businessName));
        }
      } catch (cause: unknown) {
        if (active) {
          setProfile(null);
          setIsAuthenticated(false);
          setIsProfileComplete(false);
          setError(
            cause instanceof Error
              ? cause.message
              : 'Unable to restore your session. Please sign in again.',
          );
        }
      } finally {
        if (active) setIsReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const register = useCallback(
    async (data: {
      fullName: string;
      businessName: string;
      email: string;
      phone: string;
      password: string;
    }) => {
      setError(null);
      const tokens = await apiRequest<TokenPair>('/app/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: data.fullName,
          businessName: data.businessName,
          email: data.email,
          phone: data.phone,
          password: data.password,
        }),
      });
      await establishSession(tokens);
      await loadProfile();
    },
    [loadProfile],
  );

  const login = useCallback(
    async (identifier: string, password: string) => {
      setError(null);
      const tokens = await apiRequest<TokenPair>('/app/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      await establishSession(tokens);
      await loadProfile();
    },
    [loadProfile],
  );

  const completeProfile = useCallback(
    async (customerProfile: { fullName: string; businessName: string }) => {
      const customer = await apiRequest<BackendCustomer>('/app/me/profile', {
        method: 'POST',
        body: JSON.stringify({
          name: customerProfile.fullName.trim(),
          businessName: customerProfile.businessName.trim(),
        }),
      });
      const nextProfile = mapCustomer(customer);
      setProfile(nextProfile);
      setIsAuthenticated(true);
      setIsProfileComplete(true);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await logoutSession();
    } finally {
      setProfile(null);
      setIsAuthenticated(false);
      setIsProfileComplete(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      profile,
      isAuthenticated,
      isProfileComplete,
      isReady,
      error,
      register,
      login,
      completeProfile,
      logout,
    }),
    [
      profile,
      isAuthenticated,
      isProfileComplete,
      isReady,
      error,
      register,
      login,
      completeProfile,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
