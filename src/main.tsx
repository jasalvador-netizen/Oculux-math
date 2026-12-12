import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { I18nProvider } from './i18n';
import { OculuxBridgeProvider } from './context/OculuxContextBridge';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <OculuxBridgeProvider>
      <App />
    </OculuxBridgeProvider>
  </I18nProvider>
);

