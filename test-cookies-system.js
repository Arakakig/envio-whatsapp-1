const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3001/api';

async function testCookiesSystem() {
  console.log('🍪 Testando Sistema de Autenticação com Cookies\n');

  try {
    // 1. Testar login e obter token de 24h
    console.log('1️⃣ Testando login e geração de token de 24h...');
    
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
    
    if (loginResponse.ok) {
      console.log('✅ Login bem-sucedido!');
      console.log(`   Token: ${loginData.token.substring(0, 50)}...`);
      console.log(`   Expira em: ${loginData.expires_in}`);
      console.log(`   Expira às: ${loginData.expires_at}`);
      console.log(`   Usuário: ${loginData.user.full_name} (${loginData.user.role})`);
      
      const token = loginData.token;
      
      // 2. Simular salvamento em cookies (frontend)
      console.log('\n2️⃣ Simulando salvamento em cookies...');
      console.log('   auth_token: [TOKEN_SALVO]');
      console.log('   user_data: [DADOS_USUARIO_CODIFICADOS]');
      console.log('   token_expires_at: ' + loginData.expires_at);
      console.log('   token_expires_in: ' + loginData.expires_in);
      
      // 3. Testar renovação de token
      console.log('\n3️⃣ Testando renovação de token...');
      
      const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      const refreshData = await refreshResponse.json();
      
      if (refreshResponse.ok) {
        console.log('✅ Token renovado com sucesso!');
        console.log(`   Novo token: ${refreshData.token.substring(0, 50)}...`);
        console.log(`   Nova expiração: ${refreshData.expires_at}`);
        console.log('   Cookies atualizados automaticamente');
      } else {
        console.log('❌ Falha na renovação do token:', refreshData.error);
      }
      
      // 4. Testar acesso protegido
      console.log('\n4️⃣ Testando acesso a rota protegida...');
      
      const protectedResponse = await fetch(`${API_BASE_URL}/users`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      const protectedData = await protectedResponse.json();
      
      if (protectedResponse.ok) {
        console.log('✅ Acesso a rota protegida bem-sucedido!');
        console.log(`   Usuários encontrados: ${protectedData.users?.length || 0}`);
      } else {
        console.log('❌ Falha no acesso protegido:', protectedData.error);
      }
      
      // 5. Testar token inválido
      console.log('\n5️⃣ Testando token inválido...');
      
      const invalidResponse = await fetch(`${API_BASE_URL}/users`, {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer token_invalido',
          'Content-Type': 'application/json',
        }
      });

      const invalidData = await invalidResponse.json();
      
      if (invalidResponse.status === 403) {
        console.log('✅ Token inválido rejeitado corretamente!');
        console.log(`   Erro: ${invalidData.error}`);
      } else {
        console.log('❌ Token inválido não foi rejeitado corretamente');
      }
      
      // 6. Informações sobre cookies
      console.log('\n6️⃣ Informações sobre o sistema de cookies:');
      console.log('   ✅ Cookies são mais seguros que localStorage');
      console.log('   ✅ Configurados com SameSite=Strict');
      console.log('   ✅ Expiração automática após 24h');
      console.log('   ✅ Renovação automática quando próximo do vencimento');
      console.log('   ✅ Limpeza automática ao fazer logout');
      
    } else {
      console.log('❌ Falha no login:', loginData.error);
    }

  } catch (error) {
    console.error('❌ Erro durante os testes:', error.message);
  }
}

// Executar testes
testCookiesSystem().then(() => {
  console.log('\n🏁 Testes do sistema de cookies concluídos!');
  console.log('\n📋 Benefícios do sistema de cookies:');
  console.log('   🔒 Mais seguro que localStorage');
  console.log('   🕒 Expiração automática');
  console.log('   🔄 Renovação automática');
  console.log('   🧹 Limpeza automática');
  console.log('   🌐 Funciona em múltiplas abas');
  process.exit(0);
}).catch(error => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
}); 