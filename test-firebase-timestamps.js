import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp, getDocs, query, orderBy, limit } from 'firebase/fs';
import { getStorage } from 'firebase/storage';

// Configuração do Firebase (substitua pelos seus dados)
const firebaseConfig = {
  apiKey: "sua-api-key",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto-id",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "seu-sender-id",
  appId: "seu-app-id"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// Função para testar timestamps do Firebase
async function testFirebaseTimestamps() {
  try {
    console.log('🧪 Testando timestamps do Firebase...');
    
    // 1. Testar criação de documento com serverTimestamp
    console.log('\n📝 1. Criando documento de teste com serverTimestamp...');
    const testConversation = {
      customer_id: 'test-customer-123',
      session_id: 'test-session-456',
      chat_id: 'test-chat-789',
      status: 'open',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
      last_message_time: serverTimestamp(),
      message_count: 1,
      has_unread_messages: false
    };
    
    const docRef = await addDoc(collection(db, 'test_conversations'), testConversation);
    console.log('✅ Documento criado com ID:', docRef.id);
    
    // 2. Buscar documentos para ver os timestamps
    console.log('\n🔍 2. Buscando documentos para verificar timestamps...');
    const querySnapshot = await getDocs(query(
      collection(db, 'test_conversations'),
      orderBy('created_at', 'desc'),
      limit(5)
    ));
    
    console.log('📊 Documentos encontrados:', querySnapshot.size);
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`\n📄 Documento ID: ${doc.id}`);
      console.log('  - created_at:', data.created_at);
      console.log('  - updated_at:', data.updated_at);
      console.log('  - last_message_time:', data.last_message_time);
      
      // Testar conversão de timestamp
      if (data.created_at && typeof data.created_at === 'object' && data.created_at.toDate) {
        const date = data.created_at.toDate();
        console.log('  - created_at convertido:', date.toISOString());
        console.log('  - created_at local:', date.toLocaleString('pt-BR'));
      }
    });
    
    // 3. Testar função formatDate simulada
    console.log('\n🎯 3. Testando função formatDate...');
    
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
    
    // Testar com diferentes tipos de dados
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`\n📅 Testando formatDate para documento ${doc.id}:`);
      console.log('  - created_at formatado:', formatDate(data.created_at));
      console.log('  - updated_at formatado:', formatDate(data.updated_at));
      console.log('  - last_message_time formatado:', formatDate(data.last_message_time));
    });
    
    console.log('\n✅ Teste de timestamps concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no teste de timestamps:', error);
  }
}

// Executar teste
testFirebaseTimestamps(); 