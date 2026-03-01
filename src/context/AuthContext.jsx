'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { authAPI } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Check auth status on mount
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = Cookies.get('accessToken');

        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const response = await authAPI.getCurrentUser();
            setUser(response.data.data.user);
        } catch (error) {
            console.error('Auth check failed:', error);
            Cookies.remove('accessToken');
            Cookies.remove('refreshToken');
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const response = await authAPI.login({ email, password });
        const { user, accessToken, refreshToken } = response.data.data;

        // Save tokens
        Cookies.set('accessToken', accessToken, { expires: 1 / 96 }); // 15 minutes
        Cookies.set('refreshToken', refreshToken, { expires: 7 });

        setUser(user);
        return user;
    };

    const register = async (name, email, password) => {
        const response = await authAPI.register({ name, email, password });
        const { user, accessToken, refreshToken } = response.data.data;

        // Save tokens
        Cookies.set('accessToken', accessToken, { expires: 1 / 96 });
        Cookies.set('refreshToken', refreshToken, { expires: 7 });

        setUser(user);
        return user;
    };

    const logout = async () => {
        try {
            const refreshToken = Cookies.get('refreshToken');
            await authAPI.logout({ refreshToken });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            Cookies.remove('accessToken');
            Cookies.remove('refreshToken');
            setUser(null);
            router.push('/login');
        }
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        checkAuth,
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export default AuthContext;
