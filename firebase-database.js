import { 
  db, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  serverTimestamp,
  increment
} from './firebase-config.js';

// Funções para gerenciar clientes
export const createOrUpdateCustomer = async (phone, name = null, email = null) => {
  try {
    const customersRef = collection(db, 'customers');
    const customerQuery = query(customersRef, where('phone', '==', phone));
    const querySnapshot = await getDocs(customerQuery);
    
    if (!querySnapshot.empty) {
      // Cliente existe, atualizar
      const customerDoc = querySnapshot.docs[0];
      const updateData = {
        updated_at: serverTimestamp()
      };
      
      if (name) updateData.name = name;
      if (email) updateData.email = email;
      
      await updateDoc(customerDoc.ref, updateData);
      return { id: customerDoc.id, ...customerDoc.data() };
    } else {
      // Criar novo cliente
      const customerData = {
        phone,
        name,
        email,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      };
      
      const docRef = await addDoc(customersRef, customerData);
      return { id: docRef.id, ...customerData };
    }
  } catch (error) {
    console.error('Erro ao criar/atualizar cliente:', error);
    throw error;
  }
};

export const getCustomerByPhone = async (phone) => {
  try {
    const customersRef = collection(db, 'customers');
    const customerQuery = query(customersRef, where('phone', '==', phone));
    const querySnapshot = await getDocs(customerQuery);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar cliente:', error);
    throw error;
  }
};

// Funções para gerenciar conversas
export const createConversation = async (customerId, sessionId, chatId, chatType = 'private', chatName = null, contactInfo = null) => {
  try {
    // Validar parâmetros obrigatórios
    if (!customerId || !sessionId || !chatId) {
      throw new Error('customerId, sessionId e chatId são obrigatórios');
    }

    // Usar o chatId como ID do documento (número de telefone)
    const conversationId = chatId.replace(/[^a-zA-Z0-9]/g, '_');
    
    const conversationsRef = collection(db, 'conversations');
    const conversationDoc = doc(conversationsRef, conversationId);
    
    // Verificar se a conversa já existe
    const existingDoc = await getDoc(conversationDoc);
    if (existingDoc.exists()) {
      console.log(`Conversa já existe com ID: ${conversationId}`);
      return { id: conversationId, ...existingDoc.data() };
    }
    
    const conversationData = {
      customer_id: customerId,
      session_id: sessionId,
      chat_id: chatId,
      chat_type: chatType,
      chat_name: chatName,
      status: 'open',
      assigned_agent_id: null,
      last_seen: serverTimestamp(),
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
      // Informações do contato salvas no banco
      contact_name: contactInfo?.name || null,
      contact_phone: contactInfo?.phone || null,
      profile_picture: contactInfo?.profilePicture || null,
      message_count: 0,
      has_unread_messages: false,
      last_message_time: null,
      last_message_content: null
    };
    
    await setDoc(conversationDoc, conversationData);
    return { id: conversationId, ...conversationData };
  } catch (error) {
    console.error('Erro ao criar conversa:', error);
    throw error;
  }
};

// Função para atualizar informações do contato na conversa
export const updateConversationContactInfo = async (conversationId, contactInfo) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    const updateData = {
      updated_at: serverTimestamp()
    };
    
    if (contactInfo.name) updateData.contact_name = contactInfo.name;
    if (contactInfo.phone) updateData.contact_phone = contactInfo.phone;
    if (contactInfo.profilePicture) updateData.profile_picture = contactInfo.profilePicture;
    
    await updateDoc(conversationRef, updateData);
  } catch (error) {
    console.error('Erro ao atualizar informações do contato:', error);
    throw error;
  }
};

// Função para atualizar última mensagem da conversa
export const updateConversationLastMessage = async (conversationId, messageContent, hasUnread = false) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      last_message_content: messageContent,
      last_message_time: serverTimestamp(),
      has_unread_messages: hasUnread,
      message_count: increment(1),
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao atualizar última mensagem da conversa:', error);
    throw error;
  }
};

// Função para marcar conversa como lida
export const markConversationAsRead = async (conversationId) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      has_unread_messages: false,
      last_seen: serverTimestamp(),
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao marcar conversa como lida:', error);
    throw error;
  }
};

export const getActiveConversation = async (customerId, chatId) => {
  try {
    const conversationsRef = collection(db, 'conversations');
    const conversationQuery = query(
      conversationsRef,
      where('customer_id', '==', customerId),
      where('chat_id', '==', chatId),
      where('status', '==', 'open'),
      orderBy('created_at', 'desc'),
      limit(1)
    );
    
    const querySnapshot = await getDocs(conversationQuery);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar conversa ativa:', error);
    throw error;
  }
};

export const updateConversationStatus = async (conversationId, status) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      status,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao atualizar status da conversa:', error);
    throw error;
  }
};

export const markConversationAsSeen = async (conversationId) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      last_seen: serverTimestamp(),
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao marcar conversa como vista:', error);
    throw error;
  }
};

// Funções para gerenciar mensagens
export const saveMessage = async (conversationId, customerId, sessionId, direction, content, messageType = 'text', mediaUrl = null, messageId = null, senderName = null, senderPhone = null, replyToMessageId = null, replyToContent = null, replyToSender = null) => {
  try {
    const messagesRef = collection(db, 'messages');
    const messageData = {
      conversation_id: conversationId,
      customer_id: customerId,
      session_id: sessionId,
      direction,
      message_type: messageType,
      content,
      media_url: mediaUrl,
      message_id: messageId,
      sender_name: senderName,
      sender_phone: senderPhone,
      reply_to_message_id: replyToMessageId,
      reply_to_content: replyToContent,
      reply_to_sender: replyToSender,
      status: 'sent',
      timestamp: serverTimestamp()
    };
    
    const docRef = await addDoc(messagesRef, messageData);
    return { id: docRef.id, ...messageData };
  } catch (error) {
    console.error('Erro ao salvar mensagem:', error);
    throw error;
  }
};

export const getConversationMessages = async (conversationId, limitCount = 50) => {
  try {
    const messagesRef = collection(db, 'messages');
    const messagesQuery = query(
      messagesRef,
      where('conversation_id', '==', conversationId),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(messagesQuery);
    const messages = [];
    
    querySnapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });
    
    return messages.reverse(); // Ordenar por timestamp crescente
  } catch (error) {
    console.error('Erro ao buscar mensagens da conversa:', error);
    throw error;
  }
};

export const getCustomerHistory = async (customerId, limitCount = 100) => {
  try {
    const messagesRef = collection(db, 'messages');
    const messagesQuery = query(
      messagesRef,
      where('customer_id', '==', customerId),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(messagesQuery);
    const messages = [];
    
    querySnapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });
    
    return messages.reverse();
  } catch (error) {
    console.error('Erro ao buscar histórico do cliente:', error);
    throw error;
  }
};

// Funções para estatísticas do dashboard
export const getDashboardStats = async () => {
  try {
    const conversationsRef = collection(db, 'conversations');
    const messagesRef = collection(db, 'messages');
    
    // Buscar conversas abertas
    const openConversationsQuery = query(conversationsRef, where('status', '==', 'open'));
    const openSnapshot = await getDocs(openConversationsQuery);
    
    // Buscar conversas fechadas
    const closedConversationsQuery = query(conversationsRef, where('status', '==', 'closed'));
    const closedSnapshot = await getDocs(closedConversationsQuery);
    
    // Buscar mensagens de hoje
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayMessagesQuery = query(
      messagesRef,
      where('timestamp', '>=', today),
      orderBy('timestamp', 'desc')
    );
    const todayMessagesSnapshot = await getDocs(todayMessagesQuery);
    
    return {
      open_conversations: openSnapshot.size,
      closed_conversations: closedSnapshot.size,
      total_conversations: openSnapshot.size + closedSnapshot.size,
      messages_today: todayMessagesSnapshot.size
    };
  } catch (error) {
    console.error('Erro ao buscar estatísticas do dashboard:', error);
    throw error;
  }
};

export const getRecentConversations = async (limitCount = 10, agentId = null, sectorId = null) => {
  try {
    const conversationsRef = collection(db, 'conversations');
    let conversationsQuery;
    
    if (agentId) {
      conversationsQuery = query(
        conversationsRef,
        where('assigned_agent_id', '==', agentId),
        orderBy('updated_at', 'desc'),
        limit(limitCount)
      );
    } else if (sectorId) {
      conversationsQuery = query(
        conversationsRef,
        where('sector_id', '==', sectorId),
        orderBy('updated_at', 'desc'),
        limit(limitCount)
      );
    } else {
      conversationsQuery = query(
        conversationsRef,
        orderBy('updated_at', 'desc'),
        limit(limitCount)
      );
    }
    
    const querySnapshot = await getDocs(conversationsQuery);
    const conversations = [];
    
    for (const doc of querySnapshot.docs) {
      const conversation = { id: doc.id, ...doc.data() };
      
      // Filtrar apenas conversas privadas (remover grupos)
      const chatId = conversation.chat_id || '';
      const customerPhone = conversation.customer_phone || '';
      const chatName = conversation.chat_name || '';

      // Ignorar canais de status e broadcast
      if (
        chatId === 'status@broadcast' ||
        chatId.includes('@newsletter') ||
        chatId.includes('@broadcast') ||
        chatId.includes('@status') ||
        chatId.includes('@channel') ||
        chatName.includes('@newsletter') ||
        chatName.includes('@broadcast') ||
        chatName.includes('@status') ||
        chatName.includes('@channel')
      ) {
        continue;
      }
      
      // Usar informações salvas no banco em vez de buscar cliente
      if (conversation.contact_name) {
        conversation.customer_name = conversation.contact_name;
      }
      if (conversation.contact_phone) {
        conversation.customer_phone = conversation.contact_phone;
      }
      if (conversation.profile_picture) {
        conversation.profilePicture = conversation.profile_picture;
      }
      
      conversations.push(conversation);
    }
    
    return conversations;
  } catch (error) {
    console.error('Erro ao buscar conversas recentes:', error);
    throw error;
  }
};

// Funções para sessões do WhatsApp
export const saveWhatsAppSession = async (sessionId, sessionName) => {
  console.log('estão salvando a sessão');
  try {
    const sessionsRef = collection(db, 'whatsapp_sessions');
    const sessionData = {
      session_id: sessionId,
      session_name: sessionName,
      status: 'disconnected',
      last_connected: null,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    };
    
    const docRef = await addDoc(sessionsRef, sessionData);
    return { id: docRef.id, ...sessionData };
  } catch (error) {
    console.error('Erro ao salvar sessão do WhatsApp:', error);
    throw error;
  }
};

export const updateSessionStatus = async (sessionId, status) => {
  try {
    const sessionsRef = collection(db, 'whatsapp_sessions');
    const sessionQuery = query(sessionsRef, where('session_id', '==', sessionId));
    const querySnapshot = await getDocs(sessionQuery);
    
    if (!querySnapshot.empty) {
      const sessionDoc = querySnapshot.docs[0];
      const updateData = {
        status,
        updated_at: serverTimestamp()
      };
      
      if (status === 'connected') {
        updateData.last_connected = serverTimestamp();
      }
      
      await updateDoc(sessionDoc.ref, updateData);
    }
  } catch (error) {
    console.error('Erro ao atualizar status da sessão:', error);
    throw error;
  }
};

export const getAllSessions = async () => {
  try {
    const sessionsRef = collection(db, 'whatsapp_sessions');
    const sessionsQuery = query(sessionsRef, orderBy('created_at', 'desc'));
    const querySnapshot = await getDocs(sessionsQuery);
    
    const sessions = [];
    querySnapshot.forEach((doc) => {
      sessions.push({ id: doc.id, ...doc.data() });
    });
    
    return sessions;
  } catch (error) {
    console.error('Erro ao buscar todas as sessões:', error);
    throw error;
  }
};

export const getSessionById = async (sessionId) => {
  try {
    const sessionsRef = collection(db, 'whatsapp_sessions');
    const sessionQuery = query(sessionsRef, where('session_id', '==', sessionId));
    const querySnapshot = await getDocs(sessionQuery);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar sessão por ID:', error);
    throw error;
  }
};

export const deleteSession = async (sessionId) => {
  try {
    const sessionsRef = collection(db, 'whatsapp_sessions');
    const sessionQuery = query(sessionsRef, where('session_id', '==', sessionId));
    const querySnapshot = await getDocs(sessionQuery);
    
    if (!querySnapshot.empty) {
      const sessionDoc = querySnapshot.docs[0];
      await deleteDoc(sessionDoc.ref);
    }
  } catch (error) {
    console.error('Erro ao deletar sessão:', error);
    throw error;
  }
};

// Funções para gerenciar usuários
export const createUser = async (username, email, password, fullName, role = 'user', sector_id = null) => {
  try {
    const usersRef = collection(db, 'users');
    const userData = {
      username,
      email,
      password_hash: password, // Assumindo que já vem hasheada
      full_name: fullName,
      role,
      sector_id,
      is_active: true,
      last_login: null,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    };
    
    const docRef = await addDoc(usersRef, userData);
    return { id: docRef.id, ...userData };
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    throw error;
  }
};

export const getUserByUsername = async (username) => {
  try {
    const usersRef = collection(db, 'users');
    const userQuery = query(usersRef, where('username', '==', username));
    const querySnapshot = await getDocs(userQuery);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar usuário por username:', error);
    throw error;
  }
};

export const getUserByEmail = async (email) => {
  try {
    const usersRef = collection(db, 'users');
    const userQuery = query(usersRef, where('email', '==', email));
    const querySnapshot = await getDocs(userQuery);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar usuário por email:', error);
    throw error;
  }
};

export const getUserById = async (userId, includeInactive = false) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      if (!includeInactive && !userData.is_active) {
        return null;
      }
      return { id: userDoc.id, ...userData };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar usuário por ID:', error);
    throw error;
  }
};

export const updateLastLogin = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      last_login: serverTimestamp(),
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao atualizar último login:', error);
    throw error;
  }
};

export const getAllUsers = async () => {
  try {
    const usersRef = collection(db, 'users');
    const usersQuery = query(usersRef, orderBy('created_at', 'desc'));
    const querySnapshot = await getDocs(usersQuery);
    
    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });
    
    return users;
  } catch (error) {
    console.error('Erro ao buscar todos os usuários:', error);
    throw error;
  }
};

export const updateUser = async (userId, updates) => {
  try {
    const userRef = doc(db, 'users', userId);
    const updateData = {
      ...updates,
      updated_at: serverTimestamp()
    };
    
    await updateDoc(userRef, updateData);
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    throw error;
  }
};

export const changePassword = async (userId, newPassword) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      password_hash: newPassword,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    throw error;
  }
};

export const usernameExists = async (username) => {
  try {
    const usersRef = collection(db, 'users');
    const userQuery = query(usersRef, where('username', '==', username));
    const querySnapshot = await getDocs(userQuery);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Erro ao verificar se username existe:', error);
    throw error;
  }
};

export const emailExists = async (email) => {
  try {
    const usersRef = collection(db, 'users');
    const userQuery = query(usersRef, where('email', '==', email));
    const querySnapshot = await getDocs(userQuery);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Erro ao verificar se email existe:', error);
    throw error;
  }
};

export const deleteUser = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    await deleteDoc(userRef);
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    throw error;
  }
};

// Funções para atribuição de conversas
export const assignConversationToAgent = async (conversationId, agentId) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      assigned_agent_id: agentId,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao atribuir conversa ao agente:', error);
    throw error;
  }
};

export const unassignConversation = async (conversationId) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      assigned_agent_id: null,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao desatribuir conversa:', error);
    throw error;
  }
};

export const getConversationsByAgent = async (agentId, status = null) => {
  try {
    const conversationsRef = collection(db, 'conversations');
    let conversationsQuery;
    
    if (status) {
      conversationsQuery = query(
        conversationsRef,
        where('assigned_agent_id', '==', agentId),
        where('status', '==', status),
        orderBy('updated_at', 'desc')
      );
    } else {
      conversationsQuery = query(
        conversationsRef,
        where('assigned_agent_id', '==', agentId),
        orderBy('updated_at', 'desc')
      );
    }
    
    const querySnapshot = await getDocs(conversationsQuery);
    const conversations = [];
    
    for (const doc of querySnapshot.docs) {
      const conversation = { id: doc.id, ...doc.data() };
      
      // Filtrar apenas conversas privadas (remover grupos)
      const chatId = conversation.chat_id || '';
      const customerPhone = conversation.customer_phone || '';
      const chatName = conversation.chat_name || '';

      // Ignorar canais de status e broadcast
      if (
        chatId === 'status@broadcast' ||
        chatId.includes('@newsletter') ||
        chatId.includes('@broadcast') ||
        chatId.includes('@status') ||
        chatId.includes('@channel') ||
        chatName.includes('@newsletter') ||
        chatName.includes('@broadcast') ||
        chatName.includes('@status') ||
        chatName.includes('@channel')
      ) {
        continue;
      }
      
      // Buscar informações do cliente
      if (conversation.customer_id) {
        const customer = await getCustomerByPhone(conversation.customer_id);
        if (customer) {
          conversation.customer_name = customer.name;
          conversation.customer_phone = customer.phone;
        }
      }
      
      conversations.push(conversation);
    }
    
    return conversations;
  } catch (error) {
    console.error('Erro ao buscar conversas do agente:', error);
    throw error;
  }
};

export const getUnassignedConversations = async () => {
  try {
    const conversationsRef = collection(db, 'conversations');
    const conversationsQuery = query(
      conversationsRef,
      where('assigned_agent_id', '==', null),
      where('status', '==', 'open'),
      orderBy('created_at', 'desc')
    );
    
    const querySnapshot = await getDocs(conversationsQuery);
    const conversations = [];
    
    for (const doc of querySnapshot.docs) {
      const conversation = { id: doc.id, ...doc.data() };
      
      // Filtrar apenas conversas privadas (remover grupos)
      const chatId = conversation.chat_id || '';
      const customerPhone = conversation.customer_phone || '';
      const chatName = conversation.chat_name || '';

      // Ignorar canais de status e broadcast
      if (
        chatId === 'status@broadcast' ||
        chatId.includes('@newsletter') ||
        chatId.includes('@broadcast') ||
        chatId.includes('@status') ||
        chatId.includes('@channel') ||
        chatName.includes('@newsletter') ||
        chatName.includes('@broadcast') ||
        chatName.includes('@status') ||
        chatName.includes('@channel')
      ) {
        continue;
      }
      
      // Buscar informações do cliente
      if (conversation.customer_id) {
        const customer = await getCustomerByPhone(conversation.customer_id);
        if (customer) {
          conversation.customer_name = customer.name;
          conversation.customer_phone = customer.phone;
        }
      }
      
      conversations.push(conversation);
    }
    
    return conversations;
  } catch (error) {
    console.error('Erro ao buscar conversas não atribuídas:', error);
    throw error;
  }
};

export const getAvailableAgents = async () => {
  try {
    const usersRef = collection(db, 'users');
    const agentsQuery = query(
      usersRef,
      where('role', 'in', ['agent', 'admin']),
      where('is_active', '==', true)
    );
    
    const querySnapshot = await getDocs(agentsQuery);
    const agents = [];
    
    querySnapshot.forEach((doc) => {
      agents.push({ id: doc.id, ...doc.data() });
    });
    
    return agents;
  } catch (error) {
    console.error('Erro ao buscar agentes disponíveis:', error);
    throw error;
  }
};

// Funções para setores
export const getAllSectors = async () => {
  try {
    const sectorsRef = collection(db, 'sectors');
    const sectorsQuery = query(sectorsRef, orderBy('created_at', 'desc'));
    const querySnapshot = await getDocs(sectorsQuery);
    
    const sectors = [];
    querySnapshot.forEach((doc) => {
      sectors.push({ id: doc.id, ...doc.data() });
    });
    
    return sectors;
  } catch (error) {
    console.error('Erro ao buscar todos os setores:', error);
    throw error;
  }
};

export const createSector = async (name, description = null, color = '#007bff') => {
  try {
    const sectorsRef = collection(db, 'sectors');
    const sectorData = {
      name,
      description,
      color,
      is_active: true,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    };
    
    const docRef = await addDoc(sectorsRef, sectorData);
    return { id: docRef.id, ...sectorData };
  } catch (error) {
    console.error('Erro ao criar setor:', error);
    throw error;
  }
};

export const updateSector = async (id, name, description = null, color = '#007bff', isActive = true) => {
  try {
    const sectorRef = doc(db, 'sectors', id);
    await updateDoc(sectorRef, {
      name,
      description,
      color,
      is_active: isActive,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao atualizar setor:', error);
    throw error;
  }
};

export const deleteSector = async (id) => {
  try {
    const sectorRef = doc(db, 'sectors', id);
    await deleteDoc(sectorRef);
  } catch (error) {
    console.error('Erro ao deletar setor:', error);
    throw error;
  }
};

export const assignConversationToSector = async (conversationId, sectorId) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      sector_id: sectorId,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao atribuir conversa ao setor:', error);
    throw error;
  }
};

export const unassignConversationSector = async (conversationId) => {
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
      sector_id: null,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao desatribuir setor da conversa:', error);
    throw error;
  }
};

// Funções para mensagens internas
export const sendInternalMessage = async (senderId, receiverId, message) => {
  try {
    const messagesRef = collection(db, 'internal_messages');
    const messageData = {
      sender_id: senderId,
      receiver_id: receiverId,
      message,
      is_read: false,
      created_at: serverTimestamp()
    };
    
    const docRef = await addDoc(messagesRef, messageData);
    return { id: docRef.id, ...messageData };
  } catch (error) {
    console.error('Erro ao enviar mensagem interna:', error);
    throw error;
  }
};

export const getInternalMessages = async (userId1, userId2, limitCount = 50) => {
  try {
    const messagesRef = collection(db, 'internal_messages');
    const messagesQuery = query(
      messagesRef,
      where('sender_id', 'in', [userId1, userId2]),
      where('receiver_id', 'in', [userId1, userId2]),
      orderBy('created_at', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(messagesQuery);
    const messages = [];
    
    querySnapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });
    
    return messages.reverse();
  } catch (error) {
    console.error('Erro ao buscar mensagens internas:', error);
    throw error;
  }
};

// Funções para notas de clientes
export const addCustomerNote = async (customerId, userId, note) => {
  try {
    const notesRef = collection(db, 'customer_notes');
    const noteData = {
      customer_id: customerId,
      user_id: userId,
      note,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    };
    
    const docRef = await addDoc(notesRef, noteData);
    return { id: docRef.id, ...noteData };
  } catch (error) {
    console.error('Erro ao adicionar nota do cliente:', error);
    throw error;
  }
};

export const getCustomerNotes = async (customerId, noteId = null) => {
  try {
    const notesRef = collection(db, 'customer_notes');
    let notesQuery;
    
    if (noteId) {
      notesQuery = query(notesRef, where('id', '==', noteId));
    } else {
      notesQuery = query(
        notesRef,
        where('customer_id', '==', customerId),
        orderBy('created_at', 'desc')
      );
    }
    
    const querySnapshot = await getDocs(notesQuery);
    const notes = [];
    
    querySnapshot.forEach((doc) => {
      notes.push({ id: doc.id, ...doc.data() });
    });
    
    return notes;
  } catch (error) {
    console.error('Erro ao buscar notas do cliente:', error);
    throw error;
  }
};

export const updateCustomerNote = async (noteId, note) => {
  try {
    const noteRef = doc(db, 'customer_notes', noteId);
    await updateDoc(noteRef, {
      note,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Erro ao atualizar nota do cliente:', error);
    throw error;
  }
};

export const deleteCustomerNote = async (noteId, userId) => {
  try {
    const noteRef = doc(db, 'customer_notes', noteId);
    await deleteDoc(noteRef);
  } catch (error) {
    console.error('Erro ao deletar nota do cliente:', error);
    throw error;
  }
};

// Função para buscar novas mensagens desde uma data
export const getNewMessagesSince = async (sinceDate) => {
  try {
    const messagesRef = collection(db, 'messages');
    const messagesQuery = query(
      messagesRef,
      where('timestamp', '>=', sinceDate),
      orderBy('timestamp', 'desc')
    );
    
    const querySnapshot = await getDocs(messagesQuery);
    const messages = [];
    
    querySnapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });
    
    return messages;
  } catch (error) {
    console.error('Erro ao buscar novas mensagens:', error);
    throw error;
  }
}; 

// Função para buscar as últimas 50 conversas com todas as informações carregadas
export const getLatestConversations = async (limitCount = 50) => {
  try {
    const conversationsRef = collection(db, 'conversations');
    const conversationsQuery = query(
      conversationsRef,
      orderBy('updated_at', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(conversationsQuery);
    const conversations = [];
    
    for (const doc of querySnapshot.docs) {
      const conversation = { id: doc.id, ...doc.data() };
      
      // Filtrar apenas conversas privadas (remover grupos)
      const chatId = conversation.chat_id || '';
      const customerPhone = conversation.customer_phone || '';
      const chatName = conversation.chat_name || '';

      // Ignorar canais de status e broadcast
      if (
        chatId === 'status@broadcast' ||
        chatId.includes('@newsletter') ||
        chatId.includes('@broadcast') ||
        chatId.includes('@status') ||
        chatId.includes('@channel') ||
        chatName.includes('@newsletter') ||
        chatName.includes('@broadcast') ||
        chatName.includes('@status') ||
        chatName.includes('@channel')
      ) {
        continue;
      }
      
      // Buscar informações do cliente
      let customer = null;
      if (conversation.customer_id) {
        try {
          const customerRef = doc(db, 'customers', conversation.customer_id);
          const customerDoc = await getDoc(customerRef);
          if (customerDoc.exists()) {
            customer = { id: customerDoc.id, ...customerDoc.data() };
          }
        } catch (error) {
          console.error('Erro ao buscar cliente:', error);
        }
      }
      
      // Buscar informações do agente atribuído
      let assignedAgent = null;
      if (conversation.assigned_agent_id) {
        try {
          const agentRef = doc(db, 'users', conversation.assigned_agent_id);
          const agentDoc = await getDoc(agentRef);
          if (agentDoc.exists()) {
            assignedAgent = { id: agentDoc.id, ...agentDoc.data() };
          }
        } catch (error) {
          console.error('Erro ao buscar agente:', error);
        }
      }
      
      // Buscar informações do setor
      let sector = null;
      if (conversation.sector_id) {
        try {
          const sectorRef = doc(db, 'sectors', conversation.sector_id);
          const sectorDoc = await getDoc(sectorRef);
          if (sectorDoc.exists()) {
            sector = { id: sectorDoc.id, ...sectorDoc.data() };
          }
        } catch (error) {
          console.error('Erro ao buscar setor:', error);
        }
      }
      
      // Buscar última mensagem
      let lastMessage = null;
      try {
        const messagesRef = collection(db, 'messages');
        const lastMessageQuery = query(
          messagesRef,
          where('conversation_id', '==', conversation.id),
          orderBy('timestamp', 'desc'),
          limit(1)
        );
        const lastMessageSnapshot = await getDocs(lastMessageQuery);
        if (!lastMessageSnapshot.empty) {
          lastMessage = { id: lastMessageSnapshot.docs[0].id, ...lastMessageSnapshot.docs[0].data() };
        }
      } catch (error) {
        console.error('Erro ao buscar última mensagem:', error);
      }
      
      // Montar objeto completo da conversa
      const completeConversation = {
        ...conversation,
        customer: customer,
        assigned_agent: assignedAgent,
        sector: sector,
        last_message: lastMessage,
        // Informações do contato (prioridade para as salvas no banco)
        contact_name: conversation.contact_name || customer?.name || 'Cliente',
        contact_phone: conversation.contact_phone || customer?.phone || conversation.chat_id,
        profile_picture: conversation.profile_picture || null
      };
      
      conversations.push(completeConversation);
    }
    
    return conversations;
  } catch (error) {
    console.error('Erro ao buscar conversas recentes:', error);
    throw error;
  }
}; 