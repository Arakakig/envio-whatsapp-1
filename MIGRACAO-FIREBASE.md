# Migração para Firebase

Este documento explica como migrar o projeto do SQLite para Firebase Firestore e Storage.

## Pré-requisitos

1. **Conta Firebase**: Você já tem uma conta Firebase configurada
2. **Projeto Firebase**: O projeto `whatsapp-a6cb1` já está configurado
3. **Dependências**: Instale as dependências do Firebase

## Instalação das Dependências

```bash
npm install firebase@^10.7.1
```

## Estrutura do Firebase

### Firestore Collections

O projeto usa as seguintes collections no Firestore:

- `customers` - Clientes/contatos
- `conversations` - Conversas do WhatsApp
- `messages` - Mensagens das conversas
- `users` - Usuários do sistema
- `whatsapp_sessions` - Sessões do WhatsApp
- `sectors` - Setores da empresa
- `customer_notes` - Notas sobre clientes
- `internal_messages` - Mensagens internas entre usuários

### Firebase Storage

- `whatsapp-media/` - Mídia recebida do WhatsApp
- `message-media/` - Mídia enviada pelo sistema
- `profile-pictures/` - Fotos de perfil dos usuários
- `uploads/` - Arquivos gerais

## Arquivos Criados/Modificados

### Novos Arquivos

1. **`firebase-config.js`** - Configuração do Firebase
2. **`firebase-database.js`** - Funções do banco usando Firestore
3. **`firebase-storage.js`** - Funções para upload/download de arquivos
4. **`migrate-to-firebase.js`** - Script de migração
5. **`MIGRACAO-FIREBASE.md`** - Esta documentação

### Arquivos Modificados

1. **`package.json`** - Adicionada dependência do Firebase
2. **`server.js`** - Atualizado para usar Firebase

## Processo de Migração

### 1. Backup dos Dados

Antes de migrar, faça backup do banco SQLite:

```bash
cp attendance.db attendance.db.backup
```

### 2. Executar Migração

```bash
node migrate-to-firebase.js
```

O script irá:
- Migrar todos os setores
- Migrar todos os usuários
- Migrar todos os clientes
- Migrar todas as sessões do WhatsApp
- Migrar todas as conversas
- Migrar todas as mensagens
- Migrar todas as notas de clientes
- Migrar todas as mensagens internas

### 3. Verificar Migração

Após a migração, verifique se os dados foram transferidos corretamente:

1. Acesse o console do Firebase
2. Vá para Firestore Database
3. Verifique se as collections foram criadas
4. Confirme se os dados estão presentes

### 4. Testar o Sistema

```bash
npm run start
```

Teste as funcionalidades principais:
- Login de usuários
- Criação de sessões do WhatsApp
- Envio de mensagens
- Upload de arquivos
- Chat interno

## Diferenças Importantes

### IDs de Clientes

- **SQLite**: Usava IDs numéricos auto-increment
- **Firebase**: Usa o número de telefone como identificador

### Timestamps

- **SQLite**: Usava `CURRENT_TIMESTAMP`
- **Firebase**: Usa `serverTimestamp()`

### Upload de Arquivos

- **SQLite**: Arquivos salvos localmente em `/uploads`
- **Firebase**: Arquivos salvos no Firebase Storage

## Configurações de Segurança

### Firestore Rules

Configure as regras de segurança do Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir leitura/escrita apenas para usuários autenticados
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Storage Rules

Configure as regras de segurança do Storage:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Permitir leitura/escrita apenas para usuários autenticados
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Troubleshooting

### Erro de Conexão com Firebase

1. Verifique se as credenciais estão corretas em `firebase-config.js`
2. Confirme se o projeto Firebase está ativo
3. Verifique se as APIs do Firestore e Storage estão habilitadas

### Erro de Permissão

1. Verifique as regras de segurança do Firestore
2. Verifique as regras de segurança do Storage
3. Confirme se o projeto tem as APIs necessárias habilitadas

### Dados Não Migrados

1. Execute o script de migração novamente
2. Verifique os logs de erro
3. Migre manualmente os dados que falharam

## Rollback

Se precisar voltar ao SQLite:

1. Restaure o backup: `cp attendance.db.backup attendance.db`
2. Remova os arquivos do Firebase: `rm firebase-*.js`
3. Restaure o `server.js` original
4. Reinstale as dependências do SQLite: `npm install sqlite sqlite3`

## Benefícios da Migração

1. **Escalabilidade**: Firebase escala automaticamente
2. **Backup**: Backup automático dos dados
3. **Sincronização**: Dados sincronizados em tempo real
4. **Segurança**: Autenticação e autorização robustas
5. **Storage**: Armazenamento de arquivos na nuvem
6. **Monitoramento**: Logs e métricas detalhadas

## Custos

O Firebase tem um tier gratuito generoso, mas monitore o uso:

- **Firestore**: 1GB de armazenamento, 50K leituras/dia, 20K escritas/dia
- **Storage**: 5GB de armazenamento, 1GB de download/dia
- **Autenticação**: 10K usuários

Para projetos maiores, considere o plano Blaze (pay-as-you-go). 