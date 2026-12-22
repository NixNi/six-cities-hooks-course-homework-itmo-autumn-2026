import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './components/app/app';
import {store} from './store';
import {checkAuthAction, fetchOffersAction} from './store/api-actions';
import './styles/main.css';

void store.dispatch(fetchOffersAction());
void store.dispatch(checkAuthAction());

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App store={store} />
    </StrictMode>,
  );
}
