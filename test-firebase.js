import { 
  createOrUpdateCustomer,
  createUser,
  createSector,
  getAllSectors,
  getAllUsers
} from './firebase-database.js';
import bcrypt from 'bcryptjs';

// Teste das funções do Firebase
const testFirebase = async () => {
  try {
    console.log('🧪 Iniciando testes do Firebase...');
    
    // Teste 1: Criar um setor
    console.log('\n📋 Teste 1: Criando setor...');
    const sector = await createSector('Teste', 'Setor de teste', '#ff0000');
    console.log('✅ Setor criado:', sector);
    
    // Teste 2: Criar um usuário
    console.log('\n👤 Teste 2: Criando usuário...');
    const hashedPassword = await bcrypt.hash('123456', 10);
    const user = await createUser('teste', 'teste@teste.com', hashedPassword, 'Usuário Teste', 'user');
    console.log('✅ Usuário criado:', user);
    
    // Teste 3: Criar um cliente
    console.log('\n📞 Teste 3: Criando cliente...');
    const customer = await createOrUpdateCustomer('5511999999999', 'Cliente Teste', 'cliente@teste.com');
    console.log('✅ Cliente criado:', customer);
    
    // Teste 4: Listar setores
    console.log('\n📋 Teste 4: Listando setores...');
    const sectors = await getAllSectors();
    console.log('✅ Setores encontrados:', sectors.length);
    
    // Teste 5: Listar usuários
    console.log('\n👤 Teste 5: Listando usuários...');
    const users = await getAllUsers();
    console.log('✅ Usuários encontrados:', users.length);
    
    console.log('\n🎉 Todos os testes passaram! Firebase está funcionando corretamente.');
    
  } catch (error) {
    console.error('❌ Erro nos testes:', error);
  }
};

// Executar testes
testFirebase().then(() => {
  console.log('\n🏁 Testes finalizados');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Erro fatal:', error);
  process.exit(1);
}); 