'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';

export interface AuthUser {
    _id: string;
    name: string;
    email: string;
    role: string;
}

interface AuthContextType {
    user: AuthUser | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<AuthUser>;
    register: (data: { name: string; email: string; password: string }) => Promise<AuthUser>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const loadUser = async () => {
            try {
                const res = await authApi.getMe();
                if (res?.success && res.data) {
                    setUser(res.data as AuthUser);
                }
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        loadUser();
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const res = await authApi.login({ email, password });
        if (!res?.success) throw new Error('Login failed');
        const me = await authApi.getMe();
        if (me?.success && me.data) setUser(me.data as AuthUser);
        return me?.data as AuthUser;
    }, []);

    const register = useCallback(async (data: { name: string; email: string; password: string }) => {
        const res = await authApi.register(data);
        if (!res?.success) throw new Error('Registration failed');
        const me = await authApi.getMe();
        if (me?.success && me.data) setUser(me.data as AuthUser);
        return me?.data as AuthUser;
    }, []);

    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        } finally {
            setUser(null);
            router.push('/auth/login');
        }
    }, [router]);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
