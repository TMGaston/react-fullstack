import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'


import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyDaKTxfmvFLq78nEyK3FTkN1NMAITlTR6Y",
  authDomain: "full-stack-react-f64b8.firebaseapp.com",
  projectId: "full-stack-react-f64b8",
  storageBucket: "full-stack-react-f64b8.firebasestorage.app",
  messagingSenderId: "248434961841",
  appId: "1:248434961841:web:f84e476f9037b75ec02190"
};


const app = initializeApp(firebaseConfig);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
