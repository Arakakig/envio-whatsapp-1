// Script de teste para verificar correções do dashboard
console.log('🧪 Testando correções do AttendanceDashboard...');

// Simular o contexto de conversas
const mockConversations = [
  {
    id: '556781091382_c_us',
    customer_id: 'customer-123',
    session_id: 'session-456',
    chat_id: '556781091382@c.us',
    chat_type: 'private',
    status: 'open',
    contact_name: 'João Silva',
    contact_phone: '556781091382@c.us',
    profile_picture: 'https://example.com/profile.jpg',
    message_count: 5,
    has_unread_messages: false,
    last_message_time: new Date(),
    last_message_content: 'Última mensagem',
    customer: {
      id: 'customer-123',
      name: 'João Silva',
      phone: '556781091382@c.us'
    },
    assigned_agent: null,
    sector: null,
    last_message: {
      id: 'msg-123',
      content: 'Última mensagem',
      timestamp: new Date(),
      direction: 'inbound'
    }
  }
];

// Testar função formatDate
function testFormatDate() {
  console.log('\n📅 Testando função formatDate...');
  
  const formatDate = (dateString) => {
    // Verificar se é um timestamp do Firebase
    if (dateString && typeof dateString === 'object' && dateString.toDate) {
      // É um Firestore Timestamp
      const date = dateString.toDate();
      const now = new Date();
      const diffInHours = (now - date) / (1000 * 60 * 60);
      
      if (diffInHours < 24) {
        return date.toLocaleTimeString('pt-BR', { 
          timeZone: 'America/Campo_Grande',
          hour: '2-digit', 
          minute: '2-digit' 
        });
      } else if (diffInHours < 48) {
        return 'Ontem';
      } else {
        return date.toLocaleDateString('pt-BR', { 
          timeZone: 'America/Campo_Grande',
          day: '2-digit', 
          month: '2-digit' 
        });
      }
    } else if (dateString) {
      // É uma string de data normal
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Data inválida';
      }
      
      const now = new Date();
      const diffInHours = (now - date) / (1000 * 60 * 60);
      
      if (diffInHours < 24) {
        return date.toLocaleTimeString('pt-BR', { 
          timeZone: 'America/Campo_Grande',
          hour: '2-digit', 
          minute: '2-digit' 
        });
      } else if (diffInHours < 48) {
        return 'Ontem';
      } else {
        return date.toLocaleDateString('pt-BR', { 
          timeZone: 'America/Campo_Grande',
          day: '2-digit', 
          month: '2-digit' 
        });
      }
    }
    
    return 'Data não disponível';
  };
  
  // Testar com diferentes tipos de data
  const testCases = [
    new Date(), // Data atual
    new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 horas atrás
    new Date(Date.now() - 25 * 60 * 60 * 1000), // 25 horas atrás
    new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 dias atrás
    null, // null
    'invalid-date', // data inválida
  ];
  
  testCases.forEach((testCase, index) => {
    const result = formatDate(testCase);
    console.log(`  Teste ${index + 1}: ${testCase} -> "${result}"`);
  });
}

// Testar função getConversationName
function testGetConversationName() {
  console.log('\n👤 Testando função getConversationName...');
  
  const getConversationName = (conversation) => {
    // Prioridade: nome do contato do WhatsApp
    if (conversation.contactName) {
      return conversation.contactName;
    }
    
    // Segunda prioridade: nome salvo no banco
    if (conversation.customer_name) {
      return conversation.customer_name;
    }
    
    // Terceira prioridade: nome do chat (para grupos)
    if (conversation.chat_name && conversation.chat_name !== conversation.customer_phone) {
      return conversation.chat_name;
    }
    
    return 'Cliente';
  };
  
  const testCases = [
    {
      name: 'Com contactName',
      conversation: { contactName: 'João Silva', customer_name: 'João', chat_name: 'Grupo' }
    },
    {
      name: 'Com customer_name',
      conversation: { customer_name: 'João Silva', chat_name: 'Grupo' }
    },
    {
      name: 'Com chat_name',
      conversation: { chat_name: 'Grupo do João', customer_phone: '556781091382@c.us' }
    },
    {
      name: 'Sem nome',
      conversation: { customer_phone: '556781091382@c.us' }
    }
  ];
  
  testCases.forEach((testCase, index) => {
    const result = getConversationName(testCase.conversation);
    console.log(`  Teste ${index + 1} (${testCase.name}): "${result}"`);
  });
}

// Testar filtros de conversas
function testConversationFilters() {
  console.log('\n🔍 Testando filtros de conversas...');
  
  const conversations = [
    {
      id: '1',
      chat_name: 'Grupo do João',
      chat_type: 'group',
      customer_name: 'João Silva',
      customer_phone: '556781091382@c.us',
      assigned_agent_id: 1,
      sector_id: 1
    },
    {
      id: '2',
      chat_name: 'Canal @newsletter',
      chat_type: 'group',
      customer_name: 'Newsletter',
      customer_phone: 'newsletter@c.us',
      assigned_agent_id: null,
      sector_id: null
    },
    {
      id: '3',
      chat_name: null,
      chat_type: 'private',
      customer_name: 'Maria Silva',
      customer_phone: '5567999999999@c.us',
      assigned_agent_id: 2,
      sector_id: 2
    }
  ];
  
  // Testar filtro de newsletter
  const filteredNewsletter = conversations.filter(conv => {
    if (conv.chat_name && conv.chat_name.includes('@newsletter')) {
      return false;
    }
    return true;
  });
  
  console.log(`  Conversas após filtrar newsletter: ${filteredNewsletter.length}/${conversations.length}`);
  
  // Testar filtro por tipo
  const privateOnly = conversations.filter(conv => conv.chat_type === 'private');
  console.log(`  Conversas privadas: ${privateOnly.length}/${conversations.length}`);
  
  // Testar filtro por agente
  const agent1Only = conversations.filter(conv => conv.assigned_agent_id === 1);
  console.log(`  Conversas do agente 1: ${agent1Only.length}/${conversations.length}`);
}

// Executar todos os testes
function runAllTests() {
  testFormatDate();
  testGetConversationName();
  testConversationFilters();
  
  console.log('\n✅ Todos os testes concluídos!');
}

runAllTests(); 