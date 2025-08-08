import { useState, useEffect } from 'react';
import { setCookie, getCookie, removeCookie, clearAuthCookies, isAuthTokenValid } from '../utils/cookieUtils';

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verificar se o token ainda é válido
  const isTokenValid = () => {
    return isAuthTokenValid();
  };

  // Carregar dados de autenticação dos cookies
  const loadAuthData = () => {
    const token = getCookie('auth_token');
    const userData = getCookie('user_data');
    const expiresAt = getCookie('token_expires_at');

    if (token && userData && expiresAt) {
      try {
        const user = JSON.parse(decodeURIComponent(userData));
        const isValid = isTokenValid();

        if (isValid) {
          setToken(token);
          setUser(user);
          setIsAuthenticated(true);
          console.log('Token válido encontrado nos cookies - usuário autenticado automaticamente');
        } else {
          // Token expirado, limpar dados
          clearAuthData();
          console.log('Token expirado - dados de autenticação limpos');
        }
      } catch (error) {
        console.error('Erro ao decodificar dados do usuário:', error);
        clearAuthData();
      }
    }
    
    setLoading(false);
  };

  // Limpar dados de autenticação
  const clearAuthData = () => {
    clearAuthCookies();
    
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  // Fazer login
  const login = (newToken, newUser) => {
    // Salvar nos cookies
    setCookie('auth_token', newToken, 1); // 1 dia
    setCookie('user_data', encodeURIComponent(JSON.stringify(newUser)), 1);
    setCookie('token_expires_at', new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), 1);
    setCookie('token_expires_in', '24h', 1);
    
    setToken(newToken);
    setUser(newUser);
    setIsAuthenticated(true);
  };

  // Fazer logout
  const logout = () => {
    clearAuthData();
    console.log('Usuário deslogado');
  };

  // Renovar token automaticamente
  const refreshToken = async () => {
    try {
      const currentToken = getCookie('auth_token');
      if (!currentToken) return false;

      const response = await fetch('http://localhost:3001/api/auth/refresh-token', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        // Atualizar cookies
        setCookie('auth_token', data.token, 1);
        setCookie('user_data', encodeURIComponent(JSON.stringify(data.user)), 1);
        setCookie('token_expires_at', data.expires_at, 1);
        setCookie('token_expires_in', data.expires_in, 1);
        
        // Atualizar estado
        setToken(data.token);
        setUser(data.user);
        
        console.log('Token renovado automaticamente');
        return true;
      } else {
        console.log('Falha ao renovar token');
        return false;
      }
    } catch (error) {
      console.error('Erro ao renovar token:', error);
      return false;
    }
  };

  // Verificar token periodicamente
  useEffect(() => {
    loadAuthData();

    // Verificar token a cada 5 minutos
    const interval = setInterval(async () => {
      if (isAuthenticated) {
        const expiresAt = getCookie('token_expires_at');
        if (expiresAt) {
          const now = new Date();
          const expirationDate = new Date(expiresAt);
          const timeUntilExpiry = expirationDate.getTime() - now.getTime();
          
          // Se faltar menos de 1 hora, tentar renovar automaticamente
          if (timeUntilExpiry < 60 * 60 * 1000 && timeUntilExpiry > 0) {
            console.log('Token expira em menos de 1 hora - tentando renovar automaticamente');
            const renewed = await refreshToken();
            if (!renewed) {
              console.log('Falha na renovação automática - fazendo logout');
              logout();
            }
          } else if (timeUntilExpiry <= 0) {
            console.log('Token expirado - fazendo logout');
            logout();
          }
        }
      }
    }, 5 * 60 * 1000); // 5 minutos

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  return {
    isAuthenticated,
    user,
    token,
    loading,
    login,
    logout,
    isTokenValid,
    refreshToken
  };
}; 