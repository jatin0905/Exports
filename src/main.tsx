import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Ignore uncaught runtime errors injected by third-party browser extensions
window.addEventListener('error', (event) => {
  if (event.filename && event.filename.startsWith('chrome-extension://')) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
