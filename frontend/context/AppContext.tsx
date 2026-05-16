import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { User } from '../types';

export interface AppContextType {
  loggedInUser: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  isLoading: boolean;
  setUser: (user: User) => void;
}

export const AppContext = createContext<AppContextType | null>(null);

const API_URL = 'http://localhost:5000/api';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const validateToken = async () => {
            if (token) {
                try {
                    const response = await fetch(`${API_URL}/auth/me`, {
                        headers: { 'x-auth-token': token }
                    });
                    if (response.ok) {
                        const user = await response.json();
                        setLoggedInUser(user);
                    } else {
                        logout();
                    }
                } catch (error) {
                    logout();
                }
            }
            setIsLoading(false);
        };
        validateToken();
    }, [token]);

    const login = (user: User, token: string) => {
        localStorage.setItem('token', token);
        setToken(token);
        setLoggedInUser(user);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setLoggedInUser(null);
    };

    const setUser = (user: User) => {
        setLoggedInUser(user);
    };

    const value = {
        loggedInUser,
        token,
        login,
        logout,
        isLoading,
        setUser,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
