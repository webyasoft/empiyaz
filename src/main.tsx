import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { AuthProvider } from './contexts/AuthContext';
import { PropertyProvider } from './contexts/PropertyContext';
import { PagesProvider } from './contexts/PagesContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PropertyProvider>
          <PagesProvider>
            <App />
          </PagesProvider>
        </PropertyProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);