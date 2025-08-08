import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, orderBy, limit } from 'firebase/fs';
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

// Função para testar criação de conversas com IDs baseados no telefone
async function testConversationCreation() {
  try {
    console.log('🧪 Testando criação de conversas com IDs baseados no telefone...');
    
    // 1. Testar criação de conversa com número de telefone
    const testPhone = '556781091382@c.us';
    const conversationId = testPhone.replace(/[^a-zA-Z0-9]/g, '_');
    
    console.log('\n📝 1. Criando conversa de teste...');
    console.log('  - Telefone original:', testPhone);
    console.log('  - ID da conversa:', conversationId);
    
    const testConversation = {
      customer_id: 'test-customer-123',
      session_id: 'test-session-456',
      chat_id: testPhone,
      chat_type: 'private',
      status: 'open',
      created_at: new Date(),
      updated_at: new Date(),
      contact_name: 'João Silva',
      contact_phone: testPhone,
      message_count: 0,
      has_unread_messages: false
    };
    
    const conversationsRef = collection(db, 'conversations');
    const conversationDoc = doc(conversationsRef, conversationId);
    
    // Verificar se já existe
    const existingDoc = await getDoc(conversationDoc);
    if (existingDoc.exists()) {
      console.log('  - Conversa já existe, usando dados existentes');
      const data = existingDoc.data();
      console.log('  - Dados da conversa:', data);
    } else {
      console.log('  - Criando nova conversa...');
      await setDoc(conversationDoc, testConversation);
      console.log('  - Conversa criada com sucesso');
    }
    
    // 2. Testar busca de conversas recentes
    console.log('\n🔍 2. Buscando conversas recentes...');
    const conversationsQuery = query(
      conversationsRef,
      orderBy('updated_at', 'desc'),
      limit(10)
    );
    
    const querySnapshot = await getDocs(conversationsQuery);
    console.log('  - Conversas encontradas:', querySnapshot.size);
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`\n📄 Conversa ID: ${doc.id}`);
      console.log('  - chat_id:', data.chat_id);
      console.log('  - contact_name:', data.contact_name);
      console.log('  - contact_phone:', data.contact_phone);
      console.log('  - status:', data.status);
      console.log('  - message_count:', data.message_count);
    });
    
    // 3. Testar diferentes formatos de telefone
    console.log('\n📱 3. Testando diferentes formatos de telefone...');
    const testPhones = [
      '556781091382@c.us',
      '5567999999999@c.us',
      '5567888888888@c.us'
    ];
    
    for (const phone of testPhones) {
      const id = phone.replace(/[^a-zA-Z0-9]/g, '_');
      console.log(`  - Telefone: ${phone} -> ID: ${id}`);
    }
    
    console.log('\n✅ Teste de conversas concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no teste de conversas:', error);
  }
}

// Função para testar timestamps
async function testTimestamps() {
  try {
    console.log('\n🕒 Testando timestamps...');
    
    const conversationsRef = collection(db, 'conversations');
    const querySnapshot = await getDocs(query(conversationsRef, limit(5)));
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`\n📄 Conversa: ${doc.id}`);
      console.log('  - created_at:', data.created_at);
      console.log('  - updated_at:', data.updated_at);
      
      // Testar conversão de timestamp
      if (data.created_at && typeof data.created_at === 'object' && data.created_at.toDate) {
        const date = data.created_at.toDate();
        console.log('  - created_at convertido:', date.toISOString());
        console.log('  - created_at local:', date.toLocaleString('pt-BR'));
      }
    });
    
  } catch (error) {
    console.error('❌ Erro no teste de timestamps:', error);
  }
}

// Executar testes
async function runTests() {
  await testConversationCreation();
  await testTimestamps();
}

runTests(); 