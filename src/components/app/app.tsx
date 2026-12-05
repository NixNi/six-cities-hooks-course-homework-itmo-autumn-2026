import {DEFAULT_CITY} from '../../const';
import MainPage from '../../pages/main-page/main-page';
import type {OfferPreview} from '../../types';

interface AppProps {
  offers: OfferPreview[];
}

function App({offers}: AppProps) {
  return <MainPage offers={offers} activeCity={DEFAULT_CITY} />;
}

export default App;
