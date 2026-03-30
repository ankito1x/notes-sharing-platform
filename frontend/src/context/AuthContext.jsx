import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('crs_user');
        return stored ? JSON.parse(stored) : null;
    });
    const [token, setToken] = useState(() => localStorage.getItem('crs_token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Verify token on app load
        const verify = async () => {
            if (token) {
                try {
                    const { data } = await api.get('/auth/me');
                    setUser(data.user);
                    localStorage.setItem('crs_user', JSON.stringify(data.user));
                } catch {
                    logout();
                }
            }
            setLoading(false);
        };
        verify();
    }, []);

    const login = (userData, userToken) => {
        setUser(userData);
        setToken(userToken);
        localStorage.setItem('crs_user', JSON.stringify(userData));
        localStorage.setItem('crs_token', userToken);
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('crs_user');
        localStorage.removeItem('crs_token');
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout, isAdmin: user?.role === 'admin' }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
