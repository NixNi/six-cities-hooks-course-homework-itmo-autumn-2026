import {useState} from 'react';
import type {ChangeEvent, KeyboardEvent} from 'react';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import OfferList from '../../components/offer-list/offer-list';
import OffersMap from '../../components/offers-map/offers-map';
import {
  CITIES,
  CITY_LOCATIONS,
  DEFAULT_CITY,
  MEDIA_QUERIES,
  PAGE_TITLE_PREFIX,
  SORT_OPTIONS,
  VARIANT_CONFIG,
} from '../../const';
import {useDebouncedCallback} from '../../hooks/use-debounced-callback/use-debounced-callback';
import {useMediaQuery} from '../../hooks/use-media-query/use-media-query';
import '../../styles/pages/main-empty.css';
import '../../styles/pages/main.css';
import type {AuthInfo, City, OfferPreview} from '../../types';
import {formatPlacesCount} from '../../utils/format';

interface MainPageProps {
  offers: OfferPreview[];
  activeCity?: string;
  user?: AuthInfo | null;
  favoritesCount?: number;
}

function getCityInfo(cityName: string, offers: OfferPreview[]): City {
  const matchedOffer = offers.find((offer) => offer.city.name === cityName);
  if (matchedOffer) {
    return matchedOffer.city;
  }

  for (const knownCity of CITIES) {
    if (knownCity === cityName) {
      return CITY_LOCATIONS[knownCity];
    }
  }

  return CITY_LOCATIONS[DEFAULT_CITY];
}

function MainPage({
  offers,
  activeCity = DEFAULT_CITY,
  user = null,
  favoritesCount = 0,
}: MainPageProps) {
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const isMobile = useMediaQuery(MEDIA_QUERIES.mobile);

  const debouncedApplySearch = useDebouncedCallback((query: string) => {
    setAppliedQuery(query);
  }, VARIANT_CONFIG.searchDelayMs);

  const normalizedQuery = appliedQuery.trim().toLowerCase();
  const filteredOffers = normalizedQuery
    ? offers.filter((offer) => offer.title.toLowerCase().includes(normalizedQuery))
    : offers;
  const isEmpty = offers.length === 0;
  const cityInfo = getCityInfo(activeCity, offers);
  const showList = !isMobile || mobileView === 'list';
  const showMap = !isMobile || mobileView === 'map';

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setSearchQuery(nextValue);
    debouncedApplySearch(nextValue);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      debouncedApplySearch.flush();
    }
  };

  const handleSearchClear = () => {
    debouncedApplySearch.cancel();
    setSearchQuery('');
    setAppliedQuery('');
  };

  const handleSelectListView = () => {
    setMobileView('list');
  };

  const handleSelectMapView = () => {
    setMobileView('map');
  };

  return (
    <div className="page">
      <title>{`${PAGE_TITLE_PREFIX} - ${activeCity}`}</title>
      <meta name="description" content={`Places to stay in ${activeCity}`} />

      <Header user={user} favoritesCount={favoritesCount} />

      <main className="page__main">
        <h1 className="visually-hidden">Cities</h1>
        <nav className="cities" aria-label="Cities">
          <div className="container">
            <ul className="cities__list">
              {CITIES.map((city) => {
                const isActive = city === activeCity;

                return (
                  <li key={city}>
                    <a
                      className={isActive ? 'cities__link cities__link--active' : 'cities__link'}
                      href={`#${city.toLowerCase()}`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {city}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {isEmpty ? (
          <div className="container places-layout places-layout--empty">
            <section className="places places-layout__list" aria-labelledby="places-empty-title">
              <div className="empty places__empty">
                <img
                  className="empty__image"
                  src="/img/no-places.svg"
                  width="160"
                  height="160"
                  alt=""
                />
                <h2 className="empty__title" id="places-empty-title">
                  No places to stay available
                </h2>
                <p className="empty__text">
                  We could not find any property available at the moment in {activeCity}
                </p>
              </div>
            </section>

            <div className="places-layout__map" aria-hidden="true">
              <div className="map-placeholder">
                <img
                  className="map-placeholder__image"
                  src="/img/map-placeholder.svg"
                  width="400"
                  height="400"
                  alt=""
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="container places-layout">
            {isMobile && (
              <div className="view-switch" role="radiogroup" aria-label="View">
                <input
                  className="view-switch__input"
                  type="radio"
                  name="view"
                  id="view-list"
                  checked={mobileView === 'list'}
                  onChange={handleSelectListView}
                />
                <label className="view-switch__label" htmlFor="view-list">
                  List
                </label>
                <input
                  className="view-switch__input"
                  type="radio"
                  name="view"
                  id="view-map"
                  checked={mobileView === 'map'}
                  onChange={handleSelectMapView}
                />
                <label className="view-switch__label" htmlFor="view-map">
                  Map
                </label>
              </div>
            )}

            {showMap && (
              <section className="places-layout__map" aria-label="Map">
                <OffersMap
                  city={cityInfo}
                  offers={filteredOffers}
                  activeOfferId={activeOfferId}
                />
              </section>
            )}

            {showList && (
              <section className="places places-layout__list">
                <div className="places__head">
                  <h2 className="places__title">
                    {formatPlacesCount(filteredOffers.length, activeCity)}
                  </h2>
                  <div className="places__tools">
                    <div className="search">
                      <label className="visually-hidden" htmlFor="places-search">
                        Search by title
                      </label>
                      <svg className="search__icon" aria-hidden="true">
                        <use href="#icon-search" />
                      </svg>
                      <input
                        className="field search__input"
                        id="places-search"
                        type="search"
                        placeholder="Search by title"
                        value={searchQuery}
                        onChange={handleSearchChange}
                        onKeyDown={handleSearchKeyDown}
                      />
                      {searchQuery.length > 0 && (
                        <button
                          className="search__clear"
                          type="button"
                          aria-label="Clear search"
                          onClick={handleSearchClear}
                        >
                          <svg aria-hidden="true">
                            <use href="#icon-close" />
                          </svg>
                        </button>
                      )}
                    </div>
                    <div className="sort">
                      <span className="sort__caption" id="sort-caption">
                        Sort by
                      </span>
                      <button
                        className="sort__current"
                        type="button"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-labelledby="sort-caption sort-current"
                      >
                        <span id="sort-current">{SORT_OPTIONS[0]}</span>
                        <svg className="sort__arrow" aria-hidden="true">
                          <use href="#icon-arrow" />
                        </svg>
                      </button>
                      <ul className="sort__list" role="listbox" aria-labelledby="sort-caption">
                        {SORT_OPTIONS.map((option, index) => {
                          const isSelected = index === 0;

                          return (
                            <li
                              key={option}
                              className={
                                isSelected ? 'sort__option sort__option--active' : 'sort__option'
                              }
                              role="option"
                              aria-selected={isSelected}
                            >
                              {option}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </div>

                {filteredOffers.length > 0 ? (
                  <OfferList
                    offers={filteredOffers}
                    activeOfferId={activeOfferId}
                    onCardHover={setActiveOfferId}
                  />
                ) : (
                  <div className="empty places__empty">
                    <img
                      className="empty__image"
                      src="/img/no-places.svg"
                      width="160"
                      height="160"
                      alt=""
                    />
                    <h3 className="empty__title">No matching places found</h3>
                    <p className="empty__text">
                      Nothing matched &ldquo;{appliedQuery.trim()}&rdquo; in {activeCity}.
                    </p>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default MainPage;
