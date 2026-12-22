import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource-variable/noto-sans-ethiopic';
import '@fontsource-variable/noto-sans-arabic';
import '@fontsource/amiri-quran/arabic.css';
import App from './App';
import './index.css';
import { reloadOnStaleBuild } from './lib/staleBuild';

reloadOnStaleBuild();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
