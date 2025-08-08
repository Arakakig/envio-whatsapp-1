// Utilitário para gerenciar cookies de forma segura

/**
 * Define um cookie com configurações seguras
 * @param {string} name - Nome do cookie
 * @param {string} value - Valor do cookie
 * @param {number} days - Dias de duração (padrão: 1)
 * @param {boolean} secure - Se deve usar apenas HTTPS (padrão: false para desenvolvimento)
 */
export const setCookie = (name, value, days = 1, secure = false) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  
  let cookieString = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`;
  
  // Adicionar flag secure apenas em produção
  if (secure && window.location.protocol === 'https:') {
    cookieString += ';Secure';
  }
  
  document.cookie = cookieString;
};

/**
 * Obtém o valor de um cookie
 * @param {string} name - Nome do cookie
 * @returns {string|null} - Valor do cookie ou null se não encontrado
 */
export const getCookie = (name) => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      return c.substring(nameEQ.length, c.length);
    }
  }
  return null;
};

/**
 * Remove um cookie
 * @param {string} name - Nome do cookie
 */
export const removeCookie = (name) => {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
};

/**
 * Verifica se um cookie existe
 * @param {string} name - Nome do cookie
 * @returns {boolean} - True se o cookie existe
 */
export const hasCookie = (name) => {
  return getCookie(name) !== null;
};

/**
 * Obtém todos os cookies como objeto
 * @returns {Object} - Objeto com todos os cookies
 */
export const getAllCookies = () => {
  const cookies = {};
  const ca = document.cookie.split(';');
  
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    const eqIndex = c.indexOf('=');
    if (eqIndex > 0) {
      const name = c.substring(0, eqIndex);
      const value = c.substring(eqIndex + 1);
      cookies[name] = value;
    }
  }
  
  return cookies;
};

/**
 * Limpa todos os cookies de autenticação
 */
export const clearAuthCookies = () => {
  removeCookie('auth_token');
  removeCookie('user_data');
  removeCookie('token_expires_at');
  removeCookie('token_expires_in');
};

/**
 * Verifica se o token de autenticação é válido
 * @returns {boolean} - True se o token é válido
 */
export const isAuthTokenValid = () => {
  const token = getCookie('auth_token');
  const expiresAt = getCookie('token_expires_at');
  
  if (!token || !expiresAt) {
    return false;
  }

  const now = new Date();
  const expirationDate = new Date(expiresAt);
  
  return now < expirationDate;
};

/**
 * Obtém o tempo restante do token em milissegundos
 * @returns {number|null} - Tempo restante em ms ou null se inválido
 */
export const getTokenTimeRemaining = () => {
  const expiresAt = getCookie('token_expires_at');
  
  if (!expiresAt) {
    return null;
  }

  const now = new Date();
  const expirationDate = new Date(expiresAt);
  const remaining = expirationDate.getTime() - now.getTime();
  
  return remaining > 0 ? remaining : null;
}; 