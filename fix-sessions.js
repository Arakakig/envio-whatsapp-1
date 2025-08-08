import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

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

async function fixSessions() {
  console.log('🔧 Iniciando correção de sessões...\n');

  try {
    // 1. Listar todas as sessões no banco
    console.log('1️⃣ Verificando sessões no banco de dados...');
    const sessionsSnapshot = await getDocs(collection(db, 'whatsapp_sessions'));
    const sessions = [];
    
    sessionsSnapshot.forEach((doc) => {
      sessions.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log(`   Encontradas ${sessions.length} sessões no banco`);

    if (sessions.length === 0) {
      console.log('   ✅ Nenhuma sessão encontrada, nada para corrigir');
      return;
    }

    // 2. Verificar sessões duplicadas
    console.log('\n2️⃣ Verificando sessões duplicadas...');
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
      console.log(`   ⚠️  Encontradas ${duplicates.length} sessões duplicadas`);
      
      // 3. Remover duplicatas
      console.log('\n3️⃣ Removendo sessões duplicadas...');
      for (const duplicate of duplicates) {
        console.log(`   Removendo sessão duplicada: ${duplicate.duplicate.session_name} (${duplicate.duplicate.id})`);
        try {
          await deleteDoc(doc(db, 'whatsapp_sessions', duplicate.duplicate.id));
          console.log(`   ✅ Sessão removida: ${duplicate.duplicate.session_name}`);
        } catch (error) {
          console.error(`   ❌ Erro ao remover sessão ${duplicate.duplicate.session_name}:`, error.message);
        }
      }
    }

    // 4. Verificar sessões órfãs (sem status)
    console.log('\n4️⃣ Verificando sessões sem status...');
    const orphanSessions = sessions.filter(session => !session.status);
    
    if (orphanSessions.length > 0) {
      console.log(`   ⚠️  Encontradas ${orphanSessions.length} sessões sem status`);
      for (const orphan of orphanSessions) {
        console.log(`   Sessão sem status: ${orphan.session_name} (${orphan.id})`);
      }
    } else {
      console.log('   ✅ Todas as sessões têm status definido');
    }

    // 5. Resumo final
    console.log('\n5️⃣ Resumo da correção:');
    console.log(`   📊 Total de sessões: ${sessions.length}`);
    console.log(`   🗑️  Sessões duplicadas removidas: ${duplicates.length}`);
    console.log(`   ⚠️  Sessões órfãs: ${orphanSessions.length}`);
    
    if (duplicates.length > 0) {
      console.log('\n   ✅ Correção concluída! Sessões duplicadas foram removidas.');
    } else {
      console.log('\n   ✅ Nenhuma correção necessária.');
    }

  } catch (error) {
    console.error('❌ Erro durante a correção:', error);
  }
}

// Executar correção
fixSessions().then(() => {
  console.log('\n🏁 Correção de sessões concluída!');
  process.exit(0);
}).catch(error => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
}); 