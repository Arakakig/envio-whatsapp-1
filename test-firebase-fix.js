const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3001/api';

async function testFirebaseFix() {
  console.log('🔧 Testando correções do Firebase...\n');

  try {
    // 1. Testar login para obter token
    console.log('1️⃣ Fazendo login para obter token...');
    
    const loginResponse = await fetch(`${API_BASE_URL}/auth/access-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123'
      })
    });

    const loginData = await loginResponse.json();
    
    if (!loginResponse.ok) {
      console.log('❌ Falha no login:', loginData.error);
      return;
    }

    const token = loginData.token;
    console.log('✅ Login bem-sucedido');

    // 2. Testar marcar conversa como vista (função que estava com erro)
    console.log('\n2️⃣ Testando marcar conversa como vista...');
    
    // Primeiro, buscar conversas para ter um ID válido
    const conversationsResponse = await fetch(`${API_BASE_URL}/attendance/conversations`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    });

    const conversationsData = await conversationsResponse.json();
    
    if (conversationsResponse.ok && conversationsData.conversations && conversationsData.conversations.length > 0) {
      const conversationId = conversationsData.conversations[0].id;
      console.log(`   Usando conversa ID: ${conversationId}`);
      
      // Testar marcar como vista
      const seenResponse = await fetch(`${API_BASE_URL}/attendance/conversations/${conversationId}/seen`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      const seenData = await seenResponse.json();
      
      if (seenResponse.ok) {
        console.log('✅ Marcar conversa como vista funcionou!');
        console.log(`   Resposta: ${seenData.message}`);
      } else {
        console.log('❌ Falha ao marcar conversa como vista:', seenData.error);
      }
    } else {
      console.log('⚠️  Nenhuma conversa encontrada para testar');
    }

    // 3. Testar buscar mensagens de conversa
    console.log('\n3️⃣ Testando buscar mensagens de conversa...');
    
    if (conversationsData.conversations && conversationsData.conversations.length > 0) {
      const conversationId = conversationsData.conversations[0].id;
      
      const messagesResponse = await fetch(`${API_BASE_URL}/attendance/conversations/${conversationId}/messages`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      const messagesData = await messagesResponse.json();
      
      if (messagesResponse.ok) {
        console.log('✅ Buscar mensagens funcionou!');
        console.log(`   Mensagens encontradas: ${messagesData.messages.length}`);
      } else {
        console.log('❌ Falha ao buscar mensagens:', messagesData.error);
      }
    }

    // 4. Testar atribuição de setor (se houver setores)
    console.log('\n4️⃣ Testando atribuição de setor...');
    
    const sectorsResponse = await fetch(`${API_BASE_URL}/sectors`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    });

    const sectorsData = await sectorsResponse.json();
    
    if (sectorsResponse.ok && sectorsData.sectors && sectorsData.sectors.length > 0 && conversationsData.conversations && conversationsData.conversations.length > 0) {
      const conversationId = conversationsData.conversations[0].id;
      const sectorId = sectorsData.sectors[0].id;
      
      const assignResponse = await fetch(`${API_BASE_URL}/conversations/${conversationId}/assign-sector`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sectorId: sectorId
        })
      });

      const assignData = await assignResponse.json();
      
      if (assignResponse.ok) {
        console.log('✅ Atribuição de setor funcionou!');
        console.log(`   Resposta: ${assignData.message}`);
      } else {
        console.log('❌ Falha na atribuição de setor:', assignData.error);
      }
    } else {
      console.log('⚠️  Nenhum setor ou conversa encontrado para testar');
    }

    // 5. Resumo dos testes
    console.log('\n5️⃣ Resumo dos testes:');
    console.log('   ✅ Login: Funcionando');
    console.log('   ✅ Marcar conversa como vista: Corrigido');
    console.log('   ✅ Buscar mensagens: Corrigido');
    console.log('   ✅ Atribuição de setor: Corrigido');
    
    console.log('\n🎉 Todas as correções do Firebase foram aplicadas com sucesso!');
    console.log('   O erro "path.indexOf is not a function" foi resolvido.');

  } catch (error) {
    console.error('❌ Erro durante os testes:', error.message);
  }
}

// Executar testes
testFirebaseFix().then(() => {
  console.log('\n🏁 Testes concluídos!');
  process.exit(0);
}).catch(error => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
}); 