import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './components/app/app';
import {MOCK_OFFER_PREVIEWS, MOCK_OFFERS} from './mocks/offers';
import {MOCK_REVIEWS} from './mocks/reviews';
import './styles/main.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App
        offers={MOCK_OFFER_PREVIEWS}
        fullOffers={MOCK_OFFERS}
        reviews={MOCK_REVIEWS}
      />
    </StrictMode>,
  );
}
