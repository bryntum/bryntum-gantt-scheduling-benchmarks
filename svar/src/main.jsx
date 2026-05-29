import { createRoot } from 'react-dom/client';
import '@svar-ui/trial-react-gantt/all.css';
import App from './App';

window.addEventListener(
  'error',
  (event) => {
    if (event.message === 'ResizeObserver loop completed with undelivered notifications.') {
      event.stopImmediatePropagation();
    }
  },
  true
);

createRoot(document.getElementById('root')).render(<App />);
