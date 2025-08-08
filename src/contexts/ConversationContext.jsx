import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import {  getCookie } from '../utils/cookieUtils';

const ConversationContext = createContext();

export const useConversations = () => {
  const context = useContext(ConversationContext);
  if (!context) {
    throw new Error('useConversations must be used within a ConversationProvider');
  }
  return context;
};

export const ConversationProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  // Função para buscar conversas do servidor
  const fetchConversations = useCallback(async (forceRefresh = false) => {
    // Carregar apenas uma vez no início ou se for refresh forçado
    if (!forceRefresh && conversations.length > 0) {
      console.log('[CONVERSATIONS] Usando dados salvos no banco - sem reload');
      return;
    }

    setLoading(true);
    try {
      const token = getCookie('auth_token');
      const userData = getCookie('user_data');
      console.log(token);
      const response = await fetch('/api/attendance/conversations/latest', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setConversations(data.conversations);
          setLastUpdate(Date.now());
          console.log('[CONVERSATIONS] Conversas carregadas do banco:', data.conversations.length);
        }
      }
    } catch (error) {
      console.error('[CONVERSATIONS] Erro ao buscar conversas:', error);
    } finally {
      setLoading(false);
    }
  }, [conversations.length]);

  // Função para atualizar uma conversa específica
  const updateConversation = useCallback((conversationId, updates) => {
    setConversations(prev => {
      const updated = prev.map(conv => 
        conv.id === conversationId 
          ? { ...conv, ...updates }
          : conv
      );
      
      console.log('[CONVERSATIONS] Conversa atualizada:', conversationId);
      return updated;
    });
  }, []);

  // Função para adicionar uma nova conversa
  const addConversation = useCallback((newConversation) => {
    setConversations(prev => {
      // Verificar se a conversa já existe
      const exists = prev.find(conv => conv.id === newConversation.id);
      if (exists) {
        console.log('[CONVERSATIONS] Conversa já existe, atualizando:', newConversation.id);
        return prev.map(conv => 
          conv.id === newConversation.id 
            ? { ...conv, ...newConversation }
            : conv
        );
      }
      
      // Adicionar nova conversa no topo
      const updated = [newConversation, ...prev];
      console.log('[CONVERSATIONS] Nova conversa adicionada:', newConversation.id);
      return updated;
    });
  }, []);

  // Função para atualizar mensagem em uma conversa
  const updateConversationMessage = useCallback((conversationId, messageData) => {
    setConversations(prev => {
      // Encontrar a conversa atual
      const conversationIndex = prev.findIndex(conv => conv.id === conversationId);
      if (conversationIndex === -1) return prev;
      
      // Criar nova lista com a conversa atualizada
      const updatedConversations = [...prev];
      const updatedConversation = {
        ...updatedConversations[conversationIndex],
        last_message: messageData.content || messageData.message || '',
        last_message_time: messageData.timestamp || new Date().toISOString(),
        message_count: (updatedConversations[conversationIndex].message_count || 0) + 1,
        // Se for mensagem recebida, marcar como não lida
        has_unread_messages: messageData.direction === 'inbound' ? true : updatedConversations[conversationIndex].has_unread_messages,
        unread_count: messageData.direction === 'inbound' 
          ? (updatedConversations[conversationIndex].unread_count || 0) + 1 
          : updatedConversations[conversationIndex].unread_count || 0
      };
      
      // Remover a conversa da posição atual
      updatedConversations.splice(conversationIndex, 1);
      
      // Adicionar no topo da lista (mais recente)
      updatedConversations.unshift(updatedConversation);
      
      console.log('[CONVERSATIONS] Mensagem atualizada na conversa:', conversationId, '- Movida para o topo');
      return updatedConversations;
    });
  }, []);

  // Função para marcar conversa como lida
  const markConversationAsRead = useCallback(async (conversationId) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/attendance/conversations/${conversationId}/seen`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // Atualizar estado local
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, has_unread_messages: false, unread_count: 0 }
            : conv
        )
      );
      
      console.log('[CONVERSATIONS] Conversa marcada como lida:', conversationId);
    } catch (error) {
      console.error('[CONVERSATIONS] Erro ao marcar conversa como lida:', error);
    }
  }, []);

  // Função para limpar cache
  const clearCache = useCallback(() => {
    setConversations([]);
    setLastUpdate(null);
    console.log('[CONVERSATIONS] Cache limpo');
  }, []);

  // Função para abrir automaticamente uma conversa
  const openConversation = useCallback(async (conversationId, contactName, senderPhone) => {
    console.log('[CONVERSATIONS] Tentando abrir conversa:', conversationId, contactName);
    
    try {
      // Primeiro, buscar conversas atualizadas
      await fetchConversations(true);
      
      // Aguardar um pouco para as conversas serem atualizadas
      setTimeout(() => {
        // Buscar a conversa específica
        const conversation = conversations.find(conv => conv.id === conversationId);
        
        if (conversation) {
          console.log('[CONVERSATIONS] Conversa encontrada, emitindo evento para abrir:', conversation);
          
          // Emitir evento para o AttendanceDashboard abrir a conversa
          window.dispatchEvent(new CustomEvent('SELECT_CONVERSATION', {
            detail: { conversation }
          }));
        } else {
          console.log('[CONVERSATIONS] Conversa não encontrada, tentando buscar novamente...');
          
          // Se não encontrou, tentar buscar novamente
          setTimeout(async () => {
            await fetchConversations(true);
            const retryConversation = conversations.find(conv => conv.id === conversationId);
            
            if (retryConversation) {
              window.dispatchEvent(new CustomEvent('SELECT_CONVERSATION', {
                detail: { conversation: retryConversation }
              }));
            }
          }, 1000);
        }
      }, 500);
      
    } catch (error) {
      console.error('[CONVERSATIONS] Erro ao abrir conversa:', error);
    }
  }, [conversations, fetchConversations]);

  // Listener para eventos de abertura de conversa
  React.useEffect(() => {
    const handleOpenConversation = (event) => {
      if (event.detail) {
        const { conversationId, contactName, senderPhone } = event.detail;
        openConversation(conversationId, contactName, senderPhone);
      }
    };

    window.addEventListener('OPEN_CONVERSATION', handleOpenConversation);
    
    return () => {
      window.removeEventListener('OPEN_CONVERSATION', handleOpenConversation);
    };
  }, [openConversation]);

  // Memoizar o valor do contexto para evitar re-renders desnecessários
  const contextValue = useMemo(() => ({
    conversations,
    loading,
    lastUpdate,
    fetchConversations,
    updateConversation,
    addConversation,
    updateConversationMessage,
    markConversationAsRead,
    clearCache,
    openConversation
  }), [
    conversations,
    loading,
    lastUpdate,
    fetchConversations,
    updateConversation,
    addConversation,
    updateConversationMessage,
    markConversationAsRead,
    clearCache,
    openConversation
  ]);

  return (
    <ConversationContext.Provider value={contextValue}>
      {children}
    </ConversationContext.Provider>
  );
}; 