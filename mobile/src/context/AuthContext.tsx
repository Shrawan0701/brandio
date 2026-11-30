import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  clearAuthToken,
  fetchMe,
  getAuthToken,
  loginUser,
  logoutUser,
  registerUser,
  setAuthToken
} from "../lib/api";
import {
  registerForExpoPushNotifications,
  unregisterCurrentPushToken
} from "../lib/pushNotifications";

interface AuthContextValue {
  user: any;
  setUser: React.Dispatch<React.SetStateAction<any>>;
  loading: boolean;
  pushToken: string | null;
  refreshUser: () => Promise<any>;
  login: (email: string, password: string) => Promise<any>;
  register: (payload: { username: string; email: string; password: string; country: string }) => Promise<any>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  setUser: () => {},
  loading: true,
  pushToken: null,
  refreshUser: async () => null,
  login: async () => null,
  register: async () => null,
  logout: async () => {}
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pushToken, setPushToken] = useState<string | null>(null);
  const pushTokenRef = useRef<string | null>(null);

  const syncPush = useCallback(async () => {
    const token = await registerForExpoPushNotifications();
    if (token) {
      pushTokenRef.current = token;
      setPushToken(token);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const me = await fetchMe();
      setUser(me);
      return me;
    } catch {
      await clearAuthToken();
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const stored = await getAuthToken();
        if (!stored) {
          if (active) setUser(null);
          return;
        }
        const me = await fetchMe();
        if (active) {
          setUser(me);
          syncPush();
        }
      } catch {
        await clearAuthToken();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [syncPush]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginUser(email, password);
      if (res?.token) {
        await setAuthToken(res.token);
      }
      const me = await fetchMe().catch(() => res);
      setUser(me);
      syncPush();
      return me;
    },
    [syncPush]
  );

  const register = useCallback(
    async (payload: { username: string; email: string; password: string; country: string }) => {
      const res = await registerUser(payload);
      if (res?.token) {
        await setAuthToken(res.token);
      }
      const me = await fetchMe().catch(() => res);
      setUser(me);
      syncPush();
      return me;
    },
    [syncPush]
  );

  const logout = useCallback(async () => {
    await unregisterCurrentPushToken(pushTokenRef.current);
    pushTokenRef.current = null;
    setPushToken(null);
    try {
      await logoutUser();
    } catch {
      // ignore server logout failure
    }
    await clearAuthToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, pushToken, refreshUser, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
