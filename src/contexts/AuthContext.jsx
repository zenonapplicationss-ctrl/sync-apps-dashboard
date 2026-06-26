
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            // Adicionei um carimbo de data/hora para evitar cache
            const { data } = await api.get(`/auth/session?t=${Date.now()}`);
            if (data.user) {
                setUser(data.user);
            } else {
                setUser(null);
            }
        } catch (error) {
            console.error("Erro ao verificar sessão:", error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const loginWithEmail = async (email) => {
        return api.post('/auth/email/send-code', { email });
    };

    const verifyEmailCode = async (email, code) => {
        const { data } = await api.post('/auth/email/verify-code', { email, code });
        if (data.success) {
            setUser(data.user);
            return data;
        }
        throw new Error(data.message);
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
            setUser(null);
            window.location.href = '/login';
        } catch (error) {
            console.error("Erro ao sair:", error);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            loginWithEmail,
            verifyEmailCode,
            logout,
            checkAuth
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
