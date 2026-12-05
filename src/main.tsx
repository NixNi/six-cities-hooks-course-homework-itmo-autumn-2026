import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './components/app/app';
import {MOCK_OFFER_PREVIEWS} from './mocks/offers';
import './styles/main.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App offers={MOCK_OFFER_PREVIEWS} />
    </StrictMode>,
  );
}
