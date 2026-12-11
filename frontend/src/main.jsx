import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import { PlayerProvider } from './player/PlayerContext.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import { LikesProvider } from './interactions/LikesContext.jsx';
import './styles.css';
import './redesign.css';
import './sonic.css';
import './av-player-compact.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LikesProvider>
          <PlayerProvider>
            <App />
          </PlayerProvider>
        </LikesProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
