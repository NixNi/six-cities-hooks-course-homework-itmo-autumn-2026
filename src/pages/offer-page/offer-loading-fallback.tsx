import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import Spinner from '../../components/spinner/spinner';
import {PAGE_TITLE_PREFIX} from '../../const';

function OfferLoadingFallback() {
  return (
    <div className="page">
      <title>{`${PAGE_TITLE_PREFIX} - Loading offer`}</title>
      <Header />
      <main className="page__main">
        <div className="container">
          <Spinner text="Loading offer..." />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default OfferLoadingFallback;
