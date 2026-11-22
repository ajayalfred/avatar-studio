import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './avatar/avatar.css';
import '@omnitar/react/styles.css';
import './orb/orb.css';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
