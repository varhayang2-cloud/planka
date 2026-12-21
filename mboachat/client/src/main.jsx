import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { LangueProvider } from './i18n';
import { SessionProvider } from './session';
import './styles/base.css';
import './styles/ecrans.css';
import './styles/discussion.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LangueProvider>
        <SessionProvider>
          <App />
        </SessionProvider>
      </LangueProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
