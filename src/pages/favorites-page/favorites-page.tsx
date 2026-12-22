import {useEffect} from 'react';
import {Link} from 'react-router';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import OfferCard from '../../components/offer-card/offer-card';
import ServerError from '../../components/server-error/server-error';
import Spinner from '../../components/spinner/spinner';
import {AppRoute, CITIES, PAGE_TITLE_PREFIX, RequestStatus} from '../../const';
import type {CityName} from '../../const';
import {fetchFavoritesAction} from '../../store/api-actions';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {changeCity} from '../../store/offers-slice';
import {
  selectFavorites,
  selectFavoritesError,
  selectFavoritesStatus,
} from '../../store/selectors';
import '../../styles/pages/favorites.css';
import type {OfferPreview} from '../../types';

function groupOffersByCity(offers: OfferPreview[]): [string, OfferPreview[]][] {
  const groups = new Map<string, OfferPreview[]>();

  for (const offer of offers) {
    const cityOffers = groups.get(offer.city.name);

    if (cityOffers) {
      cityOffers.push(offer);
    } else {
      groups.set(offer.city.name, [offer]);
    }
  }

  return Array.from(groups.entries());
}

function isCityName(value: string): value is CityName {
  return CITIES.some((city) => city === value);
}

function FavoritesPage() {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector(selectFavorites);
  const status = useAppSelector(selectFavoritesStatus);
  const error = useAppSelector(selectFavoritesError);
  const isEmpty = favorites.length === 0;
  const groupedOffers = groupOffersByCity(favorites);

  useEffect(() => {
    const request = dispatch(fetchFavoritesAction());

    return () => {
      request.abort();
    };
  }, [dispatch]);

  const handleCityClick = (cityName: string) => {
    if (isCityName(cityName)) {
      dispatch(changeCity(cityName));
    }
  };

  const handleRetry = () => {
    void dispatch(fetchFavoritesAction());
  };

  return (
    <div className="page">
      <title>{`${PAGE_TITLE_PREFIX} - Favorites (${String(favorites.length)})`}</title>
      <meta name="description" content="Saved rental listings on Six Cities" />

      <Header />

      <main className="page__main">
        {status === RequestStatus.Loading && isEmpty && (
          <div className="container">
            <Spinner text="Loading favorites..." />
          </div>
        )}
        {status === RequestStatus.Error && (
          <div className="container">
            <ServerError
              message={
                error ?? 'Could not load favorites. Check your connection and try again.'
              }
              onRetry={handleRetry}
            />
          </div>
        )}
        {status !== RequestStatus.Loading && status !== RequestStatus.Error && isEmpty && (
          <div className="container favorites favorites--empty">
            <h1 className="visually-hidden">Favorites (empty)</h1>
            <section className="empty favorites__empty" aria-labelledby="favorites-empty-title">
              <img
                className="empty__image"
                src="/img/nothing-saved.svg"
                width="160"
                height="160"
                alt=""
              />
              <h2 className="empty__title" id="favorites-empty-title">
                Nothing yet saved
              </h2>
              <p className="empty__text">
                Save properties to narrow down search or plan your future trips
              </p>
              <Link className="button favorites__find" to={AppRoute.Main}>
                Find a place
              </Link>
            </section>
          </div>
        )}
        {status !== RequestStatus.Loading && status !== RequestStatus.Error && !isEmpty && (
          <div className="container favorites">
            <h1 className="favorites__title">Saved listing</h1>
            <ul className="favorites__list">
              {groupedOffers.map(([cityName, cityOffers]) => {
                const headingId = `fav-${cityName.toLowerCase()}`;

                return (
                  <li className="favorites__group" key={cityName}>
                    <section className="favorites__city" aria-labelledby={headingId}>
                      <h2 className="favorites__city-title" id={headingId}>
                        <Link
                          className="favorites__city-link"
                          to={AppRoute.Main}
                          onClick={() => {
                            handleCityClick(cityName);
                          }}
                        >
                          <svg className="favorites__city-icon" aria-hidden="true">
                            <use href="#icon-pin" />
                          </svg>
                          {cityName}
                        </Link>
                      </h2>
                      <div className="favorites__places">
                        {cityOffers.map((offer) => (
                          <OfferCard key={offer.id} offer={offer} variant="favorites" />
                        ))}
                      </div>
                    </section>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default FavoritesPage;
