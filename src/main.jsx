import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cinzel/500.css';
import '@fontsource/cinzel/600.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource-variable/inter';
import './styles/global.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/chapters.css';
import './styles/sections.css';
import App from './App.jsx';
import { applyTheme } from './utils/theme';

applyTheme();

createRoot(document.getElementById('root')).render(<App />);
