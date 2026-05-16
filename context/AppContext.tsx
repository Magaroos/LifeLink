import React, { createContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { User, Notification } from '../types';

export interface AppContextType {
  loggedInUser: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  isLoading: boolean;
  setUser: (user: User) => void;
  notifications: Notification[];
  fetchNotifications: () => void;
  markNotificationsAsRead: () => void;
}

export const AppContext = createContext<AppContextType | null>(null);

const API_URL = 'http://localhost:5000/api';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [isLoading, setIsLoading] = useState(true);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        setToken(null);
        setLoggedInUser(null);
        setNotifications([]);
    }, []);

    const fetchNotifications = useCallback(async () => {
        if (token) {
            try {
                const res = await fetch(`${API_URL}/notifications`, {
                    headers: { 'x-auth-token': token }
                });
                if (res.ok) {
                    const data = await res.json();
                    setNotifications(data);
                }
            } catch (err) {
                console.error("Failed to fetch notifications:", err);
            }
        }
    }, [token]);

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
                        fetchNotifications();
                    } else {
                        logout();
                    }
                } catch (error) {
                    console.error("Token validation error:", error);
                    logout();
                }
            }
            setIsLoading(false);
        };
        validateToken();
    }, [token, fetchNotifications, logout]);

    const login = (user: User, token: string) => {
        localStorage.setItem('token', token);
        setToken(token);
        setLoggedInUser(user);
    };

    const setUser = (user: User) => {
        setLoggedInUser(user);
    };

    const markNotificationsAsRead = async () => {
        if (token && notifications.some(n => !n.isRead)) {
            try {
                const res = await fetch(`${API_URL}/notifications/mark-read`, {
                    method: 'PUT',
                    headers: { 'x-auth-token': token }
                });
                if (res.ok) {
                    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                }
            } catch (err) {
                console.error("Failed to mark notifications as read:", err);
            }
        }
    };

    const value = {
        loggedInUser,
        token,
        login,
        logout,
        isLoading,
        setUser,
        notifications,
        fetchNotifications,
        markNotificationsAsRead
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};