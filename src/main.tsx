import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {initFontScaleLock} from './utils/lockFontScale';

initFontScaleLock();

createRoot(document.getElementById('root')!).render(<App />);
