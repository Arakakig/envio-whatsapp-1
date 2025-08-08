import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createOrUpdateCustomer,
  createConversation,
  saveMessage,
  saveWhatsAppSession,
  createUser,
  createSector,
  addCustomerNote,
  sendInternalMessage
} from './firebase-database.js';
import { processWhatsAppMedia } from './firebase-storage.js';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Função para migrar dados do SQLite para Firebase
const migrateData = async () => {
  let sqliteDb = null;
  
  try {
    console.log('Iniciando migração para Firebase...');
    
    // Conectar ao banco SQLite
    sqliteDb = await open({
      filename: path.join(__dirname, 'attendance.db'),
      driver: sqlite3.Database
    });
    
    console.log('Conectado ao banco SQLite');
    
    // Migrar setores
    console.log('Migrando setores...');
    const sectors = await sqliteDb.all('SELECT * FROM sectors ORDER BY id');
    for (const sector of sectors) {
      try {
        await createSector(sector.name, sector.description, sector.color);
        console.log(`Setor migrado: ${sector.name}`);
      } catch (error) {
        console.error(`Erro ao migrar setor ${sector.name}:`, error.message);
      }
    }
    
    // Migrar usuários
    console.log('Migrando usuários...');
    const users = await sqliteDb.all('SELECT * FROM users ORDER BY id');
    for (const user of users) {
      try {
        // Manter a senha hasheada como está
        await createUser(
          user.username,
          user.email,
          user.password_hash,
          user.full_name,
          user.role,
          user.sector_id
        );
        console.log(`Usuário migrado: ${user.username}`);
      } catch (error) {
        console.error(`Erro ao migrar usuário ${user.username}:`, error.message);
      }
    }
    
    // Migrar clientes
    console.log('Migrando clientes...');
    const customers = await sqliteDb.all('SELECT * FROM customers ORDER BY id');
    for (const customer of customers) {
      try {
        await createOrUpdateCustomer(customer.phone, customer.name, customer.email);
        console.log(`Cliente migrado: ${customer.phone}`);
      } catch (error) {
        console.error(`Erro ao migrar cliente ${customer.phone}:`, error.message);
      }
    }
    
    // Migrar sessões do WhatsApp
    console.log('Migrando sessões do WhatsApp...');
    const sessions = await sqliteDb.all('SELECT * FROM whatsapp_sessions ORDER BY id');
    for (const session of sessions) {
      try {
        await saveWhatsAppSession(session.session_id, session.session_name);
        console.log(`Sessão migrada: ${session.session_name}`);
      } catch (error) {
        console.error(`Erro ao migrar sessão ${session.session_name}:`, error.message);
      }
    }
    
    // Migrar conversas
    console.log('Migrando conversas...');
    const conversations = await sqliteDb.all('SELECT * FROM conversations ORDER BY id');
    for (const conversation of conversations) {
      try {
        // Buscar cliente pelo ID antigo
        const customer = await sqliteDb.get('SELECT * FROM customers WHERE id = ?', [conversation.customer_id]);
        if (customer) {
          await createConversation(
            customer.phone, // Usar phone como customer_id no Firebase
            conversation.session_id,
            conversation.chat_id,
            conversation.chat_type,
            conversation.chat_name
          );
          console.log(`Conversa migrada: ${conversation.chat_id}`);
        }
      } catch (error) {
        console.error(`Erro ao migrar conversa ${conversation.chat_id}:`, error.message);
      }
    }
    
    // Migrar mensagens
    console.log('Migrando mensagens...');
    const messages = await sqliteDb.all('SELECT * FROM messages ORDER BY id');
    for (const message of messages) {
      try {
        // Buscar cliente pelo ID antigo
        const customer = await sqliteDb.get('SELECT * FROM customers WHERE id = ?', [message.customer_id]);
        if (customer) {
          await saveMessage(
            message.conversation_id,
            customer.phone, // Usar phone como customer_id
            message.session_id,
            message.direction,
            message.content,
            message.message_type,
            message.media_url,
            message.message_id,
            message.sender_name,
            message.sender_phone
          );
          console.log(`Mensagem migrada: ${message.id}`);
        }
      } catch (error) {
        console.error(`Erro ao migrar mensagem ${message.id}:`, error.message);
      }
    }
    
    // Migrar notas de clientes
    console.log('Migrando notas de clientes...');
    const notes = await sqliteDb.all('SELECT * FROM customer_notes ORDER BY id');
    for (const note of notes) {
      try {
        // Buscar cliente pelo ID antigo
        const customer = await sqliteDb.get('SELECT * FROM customers WHERE id = ?', [note.customer_id]);
        if (customer) {
          await addCustomerNote(customer.phone, note.user_id, note.note);
          console.log(`Nota migrada: ${note.id}`);
        }
      } catch (error) {
        console.error(`Erro ao migrar nota ${note.id}:`, error.message);
      }
    }
    
    // Migrar mensagens internas
    console.log('Migrando mensagens internas...');
    const internalMessages = await sqliteDb.all('SELECT * FROM internal_messages ORDER BY id');
    for (const msg of internalMessages) {
      try {
        await sendInternalMessage(msg.sender_id, msg.receiver_id, msg.message);
        console.log(`Mensagem interna migrada: ${msg.id}`);
      } catch (error) {
        console.error(`Erro ao migrar mensagem interna ${msg.id}:`, error.message);
      }
    }
    
    console.log('Migração concluída com sucesso!');
    
  } catch (error) {
    console.error('Erro durante a migração:', error);
  } finally {
    if (sqliteDb) {
      await sqliteDb.close();
    }
  }
};

// Executar migração
migrateData().then(() => {
  console.log('Script de migração finalizado');
  process.exit(0);
}).catch((error) => {
  console.error('Erro no script de migração:', error);
  process.exit(1);
}); 