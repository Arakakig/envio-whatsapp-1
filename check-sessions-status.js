import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Configuração do Firebase (usar a mesma do seu projeto)
const firebaseConfig = {
  apiKey: "AIzaSyBvQvQvQvQvQvQvQvQvQvQvQvQvQvQvQvQ",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkSessionsStatus() {
  console.log('🔍 Verificando status das sessões...\n');

  try {
    // 1. Listar todas as sessões no banco
    console.log('1️⃣ Sessões no banco de dados:');
    const sessionsSnapshot = await getDocs(collection(db, 'whatsapp_sessions'));
    const sessions = [];
    
    sessionsSnapshot.forEach((doc) => {
      sessions.push({
        id: doc.id,
        ...doc.data()
      });
    });

    if (sessions.length === 0) {
      console.log('   📭 Nenhuma sessão encontrada no banco');
    } else {
      console.log(`   📊 Total de sessões: ${sessions.length}`);
      
      sessions.forEach((session, index) => {
        console.log(`   ${index + 1}. ${session.session_name} (${session.id})`);
        console.log(`      Status: ${session.status || 'N/A'}`);
        console.log(`      Criada em: ${session.created_at || 'N/A'}`);
        console.log(`      Atualizada em: ${session.updated_at || 'N/A'}`);
        console.log('');
      });
    }

    // 2. Verificar duplicatas
    console.log('2️⃣ Verificando duplicatas:');
    const sessionNames = {};
    const duplicates = [];

    sessions.forEach(session => {
      const name = session.session_name;
      if (sessionNames[name]) {
        duplicates.push({
          original: sessionNames[name],
          duplicate: session
        });
      } else {
        sessionNames[name] = session;
      }
    });

    if (duplicates.length === 0) {
      console.log('   ✅ Nenhuma sessão duplicada encontrada');
    } else {
      console.log(`   ⚠️  Encontradas ${duplicates.length} sessões duplicadas:`);
      duplicates.forEach((dup, index) => {
        console.log(`      ${index + 1}. ${dup.duplicate.session_name}`);
        console.log(`         Original: ${dup.original.id}`);
        console.log(`         Duplicata: ${dup.duplicate.id}`);
      });
    }

    // 3. Verificar sessões sem status
    console.log('\n3️⃣ Verificando sessões sem status:');
    const orphanSessions = sessions.filter(session => !session.status);
    
    if (orphanSessions.length === 0) {
      console.log('   ✅ Todas as sessões têm status definido');
    } else {
      console.log(`   ⚠️  Encontradas ${orphanSessions.length} sessões sem status:`);
      orphanSessions.forEach((session, index) => {
        console.log(`      ${index + 1}. ${session.session_name} (${session.id})`);
      });
    }

    // 4. Estatísticas por status
    console.log('\n4️⃣ Estatísticas por status:');
    const statusCount = {};
    sessions.forEach(session => {
      const status = session.status || 'sem_status';
      statusCount[status] = (statusCount[status] || 0) + 1;
    });

    Object.entries(statusCount).forEach(([status, count]) => {
      console.log(`   ${status}: ${count} sessão(ões)`);
    });

    // 5. Recomendações
    console.log('\n5️⃣ Recomendações:');
    
    if (duplicates.length > 0) {
      console.log('   🗑️  Execute: node fix-sessions.js para remover duplicatas');
    }
    
    if (orphanSessions.length > 0) {
      console.log('   ⚠️  Algumas sessões não têm status definido');
    }
    
    if (sessions.length === 0) {
      console.log('   📝 Nenhuma sessão encontrada - crie uma nova sessão');
    } else if (sessions.length === 1) {
      console.log('   ✅ Sistema com uma sessão - estado ideal');
    } else {
      console.log('   📊 Sistema com múltiplas sessões - verifique se são necessárias');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar sessões:', error);
  }
}

// Executar verificação
checkSessionsStatus().then(() => {
  console.log('\n🏁 Verificação concluída!');
  process.exit(0);
}).catch(error => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
}); 