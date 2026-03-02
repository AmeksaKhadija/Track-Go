import React, { createContext, useContext, useEffect, useReducer } from "react";
import type { AuthState, Driver } from "../types";
import { apiService } from "../services/api";
import { storageService } from "../services/storage";

type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "LOGIN_SUCCESS"; payload: { driver: Driver; token: string } }
  | { type: "LOGOUT" }
  | { type: "RESTORE_SESSION"; payload: { driver: Driver; token: string } };

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "LOGIN_SUCCESS":
    case "RESTORE_SESSION":
      return {
        driver: action.payload.driver,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };
    case "LOGOUT":
      return {
        driver: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      };
    default:
      return state;
  }
}

const initialState: AuthState = {
  driver: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const auth = await storageService.getAuth();
      if (auth) {
        dispatch({ type: "RESTORE_SESSION", payload: auth });
      } else {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    } catch {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }

  async function login(email: string, password: string): Promise<boolean> {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const driver = await apiService.login(email, password);
      if (driver) {
        const token = `token_${driver.id}_${Date.now()}`;
        await storageService.saveAuth(driver, token);
        dispatch({ type: "LOGIN_SUCCESS", payload: { driver, token } });
        return true;
      }
      dispatch({ type: "SET_LOADING", payload: false });
      return false;
    } catch {
      dispatch({ type: "SET_LOADING", payload: false });
      return false;
    }
  }

  async function logout() {
    await storageService.clearAuth();
    await storageService.clearPackages();
    dispatch({ type: "LOGOUT" });
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
