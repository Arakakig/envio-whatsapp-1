// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where, orderBy, limit, updateDoc, deleteDoc, addDoc, serverTimestamp, increment } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCLMUELGxNwkGYadBtqiDLRqxcQqDkDqZs",
  authDomain: "whatsapp-a6cb1.firebaseapp.com",
  projectId: "whatsapp-a6cb1",
  storageBucket: "whatsapp-a6cb1.firebasestorage.app",
  messagingSenderId: "611892004431",
  appId: "1:611892004431:web:2bcf5daca971b02efe8c3a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Initialize Storage
const storage = getStorage(app);

export { db, storage, collection, doc, setDoc, getDoc, getDocs, query, where, orderBy, limit, updateDoc, deleteDoc, addDoc, serverTimestamp, increment, ref, uploadBytes, getDownloadURL, deleteObject }; 