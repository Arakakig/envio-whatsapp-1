const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3000/api';

async function testSessionDuplication() {
  console.log('🧪 Testando prevenção de duplicação de sessões...\n');

  try {
    // 1. Verificar sessões existentes
    console.log('1. Verificando sessões existentes...');
    const sessionsResponse = await fetch(`${API_BASE_URL}/sessions`);
    const sessionsData = await sessionsResponse.json();
    
    console.log(`   Sessões encontradas: ${sessionsData.sessions?.length || 0}`);
    console.log(`   Sessões carregadas: ${sessionsData.totalLoaded || 0}`);
    console.log(`   Sessões salvas: ${sessionsData.totalSaved || 0}\n`);

    // 2. Tentar criar uma sessão duplicada
    console.log('2. Tentando criar sessão duplicada...');
    const createResponse = await fetch(`${API_BASE_URL}/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: 'test-session-1',
        sessionName: 'Sessão Teste 1'
      })
    });

    const createData = await createResponse.json();
    console.log(`   Resposta: ${createResponse.status} - ${createData.message || createData.error}\n`);

    // 3. Tentar criar a mesma sessão novamente
    console.log('3. Tentando criar a mesma sessão novamente...');
    const duplicateResponse = await fetch(`${API_BASE_URL}/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: 'test-session-1',
        sessionName: 'Sessão Teste 1'
      })
    });

    const duplicateData = await duplicateResponse.json();
    console.log(`   Resposta: ${duplicateResponse.status} - ${duplicateData.message || duplicateData.error}\n`);

    // 4. Tentar criar sessão com nome duplicado
    console.log('4. Tentando criar sessão com nome duplicado...');
    const nameDuplicateResponse = await fetch(`${API_BASE_URL}/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: 'test-session-2',
        sessionName: 'Sessão Teste 1' // Mesmo nome
      })
    });

    const nameDuplicateData = await nameDuplicateResponse.json();
    console.log(`   Resposta: ${nameDuplicateResponse.status} - ${nameDuplicateData.message || nameDuplicateData.error}\n`);

    // 5. Verificar sessões após tentativas
    console.log('5. Verificando sessões após tentativas...');
    const finalSessionsResponse = await fetch(`${API_BASE_URL}/sessions`);
    const finalSessionsData = await finalSessionsResponse.json();
    
    console.log(`   Sessões encontradas: ${finalSessionsData.sessions?.length || 0}`);
    console.log(`   Sessões carregadas: ${finalSessionsData.totalLoaded || 0}`);
    console.log(`   Sessões salvas: ${finalSessionsData.totalSaved || 0}\n`);

    // 6. Testar carregamento de sessão existente
    console.log('6. Testando carregamento de sessão existente...');
    const loadResponse = await fetch(`${API_BASE_URL}/sessions/test-session-1/load`);
    const loadData = await loadResponse.json();
    console.log(`   Resposta: ${loadResponse.status} - ${loadData.message || loadData.error}\n`);

    // 7. Verificar sessões após carregamento
    console.log('7. Verificando sessões após carregamento...');
    const afterLoadResponse = await fetch(`${API_BASE_URL}/sessions`);
    const afterLoadData = await afterLoadResponse.json();
    
    console.log(`   Sessões encontradas: ${afterLoadData.sessions?.length || 0}`);
    console.log(`   Sessões carregadas: ${afterLoadData.totalLoaded || 0}`);
    console.log(`   Sessões salvas: ${afterLoadData.totalSaved || 0}\n`);

    // 8. Limpar sessões de teste
    console.log('8. Limpando sessões de teste...');
    try {
      await fetch(`${API_BASE_URL}/sessions/test-session-1`, { method: 'DELETE' });
      console.log('   Sessão test-session-1 removida');
    } catch (error) {
      console.log('   Erro ao remover sessão test-session-1:', error.message);
    }

    try {
      await fetch(`${API_BASE_URL}/sessions/test-session-2`, { method: 'DELETE' });
      console.log('   Sessão test-session-2 removida');
    } catch (error) {
      console.log('   Erro ao remover sessão test-session-2:', error.message);
    }

    console.log('\n✅ Teste concluído!');
    console.log('\n📋 Resumo:');
    console.log('- O sistema deve ter prevenido a criação de sessões duplicadas');
    console.log('- Sessões com mesmo ID ou nome não devem ser criadas');
    console.log('- O carregamento de sessões existentes deve funcionar corretamente');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error.message);
  }
}

// Executar teste
testSessionDuplication(); 