import { storage } from './firebase-config.js';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

// Função para salvar foto de perfil
export const saveProfilePicture = async (phoneNumber, imageBuffer, mimeType = 'image/jpeg') => {
  try {
    // Criar nome do arquivo baseado no número de telefone
    const fileName = `profile_pictures/${phoneNumber.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`;
    const storageRef = ref(storage, fileName);
    
    // Fazer upload do arquivo
    const snapshot = await uploadBytes(storageRef, imageBuffer, {
      contentType: mimeType,
      cacheControl: 'public, max-age=31536000' // Cache por 1 ano
    });
    
    // Obter URL de download
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    console.log(`Foto de perfil salva para ${phoneNumber}: ${downloadURL}`);
    return downloadURL;
  } catch (error) {
    console.error('Erro ao salvar foto de perfil:', error);
    throw error;
  }
};

// Função para obter URL da foto de perfil
export const getProfilePictureURL = async (phoneNumber) => {
  try {
    const fileName = `profile_pictures/${phoneNumber.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`;
    const storageRef = ref(storage, fileName);
    
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error('Erro ao obter URL da foto de perfil:', error);
    return null;
  }
};

// Função para deletar foto de perfil
export const deleteProfilePicture = async (phoneNumber) => {
  try {
    const fileName = `profile_pictures/${phoneNumber.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`;
    const storageRef = ref(storage, fileName);
    
    await deleteObject(storageRef);
    console.log(`Foto de perfil deletada para ${phoneNumber}`);
    return true;
  } catch (error) {
    console.error('Erro ao deletar foto de perfil:', error);
    return false;
  }
};

// Função para verificar se foto de perfil existe
export const profilePictureExists = async (phoneNumber) => {
  try {
    const fileName = `profile_pictures/${phoneNumber.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`;
    const storageRef = ref(storage, fileName);
    
    await getDownloadURL(storageRef);
    return true;
  } catch (error) {
    return false;
  }
};

// Função para fazer upload de arquivo para o Firebase Storage
export const uploadFile = async (file, folder = 'uploads') => {
  try {
    // Gerar nome único para o arquivo
    const timestamp = Date.now();
    const randomId = Math.round(Math.random() * 1E9);
    const fileExtension = file.name.split('.').pop();
    const fileName = `${file.type.split('/')[0]}-${timestamp}-${randomId}.${fileExtension}`;
    
    // Criar referência no storage
    const storageRef = ref(storage, `${folder}/${fileName}`);
    
    // Fazer upload do arquivo
    const snapshot = await uploadBytes(storageRef, file);
    
    // Obter URL de download
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return {
      url: downloadURL,
      fileName: fileName,
      fullPath: snapshot.ref.fullPath,
      size: file.size,
      type: file.type
    };
  } catch (error) {
    console.error('Erro ao fazer upload do arquivo:', error);
    throw error;
  }
};

// Função para fazer upload de buffer (para arquivos já processados)
export const uploadBuffer = async (buffer, fileName, contentType, folder = 'uploads') => {
  try {
    // Criar referência no storage
    const storageRef = ref(storage, `${folder}/${fileName}`);
    
    // Fazer upload do buffer
    const snapshot = await uploadBytes(storageRef, buffer, {
      contentType: contentType
    });
    
    // Obter URL de download
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return {
      url: downloadURL,
      fileName: fileName,
      fullPath: snapshot.ref.fullPath,
      size: buffer.length,
      type: contentType
    };
  } catch (error) {
    console.error('Erro ao fazer upload do buffer:', error);
    throw error;
  }
};

// Função para deletar arquivo do storage
export const deleteFile = async (filePath) => {
  try {
    const fileRef = ref(storage, filePath);
    await deleteObject(fileRef);
    console.log('Arquivo deletado com sucesso:', filePath);
  } catch (error) {
    console.error('Erro ao deletar arquivo:', error);
    throw error;
  }
};

// Função para obter URL de download de um arquivo
export const getFileDownloadURL = async (filePath) => {
  try {
    const fileRef = ref(storage, filePath);
    const downloadURL = await getDownloadURL(fileRef);
    return downloadURL;
  } catch (error) {
    console.error('Erro ao obter URL de download:', error);
    throw error;
  }
};

// Função para processar upload de mídia do WhatsApp
export const processWhatsAppMedia = async (mediaData, sessionId) => {
  try {
    const timestamp = Date.now();
    const randomId = Math.round(Math.random() * 1E9);
    
    // Determinar extensão baseada no mimetype
    let extension = 'bin';
    if (mediaData.mimetype) {
      const parts = mediaData.mimetype.split('/');
      if (parts.length > 1) {
        extension = parts[1];
      }
    }
    
    const fileName = `${mediaData.mimetype?.split('/')[0] || 'media'}-${timestamp}-${randomId}.${extension}`;
    const folder = `whatsapp-media/${sessionId}`;
    
    // Converter base64 para buffer
    const buffer = Buffer.from(mediaData.data, 'base64');
    
    // Fazer upload
    const result = await uploadBuffer(buffer, fileName, mediaData.mimetype, folder);
    
    return {
      ...result,
      originalName: mediaData.filename || fileName,
      mimetype: mediaData.mimetype
    };
  } catch (error) {
    console.error('Erro ao processar mídia do WhatsApp:', error);
    throw error;
  }
};

// Função para fazer upload de imagem de perfil
export const uploadProfilePicture = async (file, userId) => {
  try {
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `profile-${userId}-${timestamp}.${fileExtension}`;
    
    const result = await uploadFile(file, 'profile-pictures');
    
    return {
      ...result,
      fileName: fileName
    };
  } catch (error) {
    console.error('Erro ao fazer upload da foto de perfil:', error);
    throw error;
  }
};

// Função para fazer upload de documentos
export const uploadDocument = async (file, category = 'documents') => {
  try {
    const timestamp = Date.now();
    const randomId = Math.round(Math.random() * 1E9);
    const fileExtension = file.name.split('.').pop();
    const fileName = `doc-${timestamp}-${randomId}.${fileExtension}`;
    
    const result = await uploadFile(file, category);
    
    return {
      ...result,
      originalName: file.name,
      fileName: fileName
    };
  } catch (error) {
    console.error('Erro ao fazer upload do documento:', error);
    throw error;
  }
}; 