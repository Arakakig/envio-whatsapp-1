import React, { useState, useEffect } from 'react';
import {
  Chip,
  Tooltip,
  Box,
  Typography
} from '@mui/material';
import {
  AccessTime as AccessTimeIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { getCookie } from '../utils/cookieUtils';

const TokenStatus = () => {
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [status, setStatus] = useState('valid');

  useEffect(() => {
    const checkTokenStatus = () => {
      const expiresAt = getCookie('token_expires_at');
      
      if (!expiresAt) {
        setTimeRemaining(null);
        setStatus('invalid');
        return;
      }

      const now = new Date();
      const expirationDate = new Date(expiresAt);
      const remaining = expirationDate.getTime() - now.getTime();

      if (remaining <= 0) {
        setTimeRemaining(null);
        setStatus('expired');
      } else {
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        
        setTimeRemaining({ hours, minutes });
        
        // Definir status baseado no tempo restante
        if (remaining < 60 * 60 * 1000) { // Menos de 1 hora
          setStatus('warning');
        } else {
          setStatus('valid');
        }
      }
    };

    // Verificar imediatamente
    checkTokenStatus();

    // Verificar a cada minuto
    const interval = setInterval(checkTokenStatus, 60000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'valid':
        return 'success';
      case 'warning':
        return 'warning';
      case 'expired':
      case 'invalid':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'valid':
        return <CheckCircleIcon />;
      case 'warning':
        return <WarningIcon />;
      case 'expired':
      case 'invalid':
        return <AccessTimeIcon />;
      default:
        return <AccessTimeIcon />;
    }
  };

  const getStatusText = () => {
    if (!timeRemaining) {
      return status === 'expired' ? 'Token Expirado' : 'Token Inválido';
    }

    if (timeRemaining.hours > 0) {
      return `${timeRemaining.hours}h ${timeRemaining.minutes}m`;
    } else {
      return `${timeRemaining.minutes}m`;
    }
  };

  const getTooltipText = () => {
    if (!timeRemaining) {
      return 'Token de autenticação expirado ou inválido';
    }

    if (status === 'warning') {
      return `Token expira em ${timeRemaining.hours}h ${timeRemaining.minutes}m - Considere renovar`;
    }

    return `Token válido por mais ${timeRemaining.hours}h ${timeRemaining.minutes}m`;
  };

  if (!getCookie('auth_token')) {
    return null;
  }

  return (
    <Tooltip title={getTooltipText()} arrow>
      <Chip
        icon={getStatusIcon()}
        label={getStatusText()}
        color={getStatusColor()}
        size="small"
        variant="outlined"
        sx={{ 
          fontSize: '0.75rem',
          height: '24px'
        }}
      />
    </Tooltip>
  );
};

export default TokenStatus; 