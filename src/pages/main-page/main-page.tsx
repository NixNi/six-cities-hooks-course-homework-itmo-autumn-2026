import {ViewTransition, addTransitionType, startTransition, useEffect, useRef, useState} from 'react';
import type {ChangeEvent, KeyboardEvent, MouseEvent} from 'react';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import OfferCard from '../../components/offer-card/offer-card';
import OfferList from '../../components/offer-list/offer-list';
import OffersMap from '../../components/offers-map/offers-map';
import ServerError from '../../components/server-error/server-error';
import SortMenu from '../../components/sort-menu/sort-menu';
import Spinner from '../../components/spinner/spinner';
import {
  CITIES,
  CITY_LOCATIONS,
  DEFAULT_SORT_TYPE,
  MEDIA_QUERIES,
  PAGE_TITLE_PREFIX,
  RequestStatus,
  VARIANT_CONFIG,
} from '../../const';
import type {CityName, SortType} from '../../const';
import {useDebouncedCallback} from '../../hooks/use-debounced-callback/use-debounced-callback';
import {useMediaQuery} from '../../hooks/use-media-query/use-media-query';
import {useOnlineStatus} from '../../hooks/use-online-status/use-online-status';
import {usePagedList} from '../../hooks/use-paged-list/use-paged-list';
import {useRecentlyViewed} from '../../hooks/use-recently-viewed/use-recently-viewed';
import {useScrollRestoration} from '../../hooks/use-scroll-restoration/use-scroll-restoration';
import {useUrlState} from '../../hooks/use-url-state/use-url-state';
import {fetchOffersAction} from '../../store/api-actions';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {changeCity} from '../../store/offers-slice';
import {
  selectCity,
  selectCityOffers,
  selectOffersError,
  selectOffersStatus,
} from '../../store/selectors';
import '../../styles/pages/main-empty.css';
import '../../styles/pages/main.css';
import {formatPlacesCount} from '../../utils/format';
import {parseSortType, sortOffers} from '../../utils/sort';

interface MainPageProps {
  isVisible?: boolean;
}

const parseSearchQuery = (raw: string | null): string => raw ?? '';

function MainPage({isVisible = true}: MainPageProps) {
  const dispatch = useAppDispatch();
  const activeCity = useAppSelector(selectCity);
  const cityOffers = useAppSelector(selectCityOffers);
  const offersStatus = useAppSelector(selectOffersStatus);
  const offersError = useAppSelector(selectOffersError);
  const isOnline = useOnlineStatus();
  const wasOfflineRef = useRef(!isOnline);
  const {recentItems} = useRecentlyViewed();

  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const isMobile = useMediaQuery(MEDIA_QUERIES.mobile);

  const [urlSortType, setSortType] = useUrlState(
    'sort',
    DEFAULT_SORT_TYPE,
    parseSortType,
    {replace: false},
  );
  const [liveUrlSearchQuery, setUrlSearchQuery] = useUrlState(
    'q',
    '',
    parseSearchQuery,
    {replace: true},
  );

  const [frozenParams, setFrozenParams] = useState<{sort: SortType; query: string}>({
    sort: urlSortType,
    query: liveUrlSearchQuery,
  });

  if (
    isVisible &&
    (frozenParams.sort !== urlSortType || frozenParams.query !== liveUrlSearchQuery)
  ) {
    setFrozenParams({sort: urlSortType, query: liveUrlSearchQuery});
  }

  const sortType = isVisible ? urlSortType : frozenParams.sort;
  const urlSearchQuery = isVisible ? liveUrlSearchQuery : frozenParams.query;

  const [searchDraft, setSearchDraft] = useState<{syncedUrl: string; input: string}>({
    syncedUrl: urlSearchQuery,
    input: urlSearchQuery,
  });
  const searchQuery =
    searchDraft.syncedUrl === urlSearchQuery ? searchDraft.input : urlSearchQuery;

  const debouncedApplySearch = useDebouncedCallback((query: string) => {
    setUrlSearchQuery(query);
  }, VARIANT_CONFIG.searchDelayMs);

  const normalizedQuery = urlSearchQuery.trim().toLowerCase();
  const filteredOffers = normalizedQuery
    ? cityOffers.filter((offer) => offer.title.toLowerCase().includes(normalizedQuery))
    : cityOffers;
  const visibleOffers = sortOffers(filteredOffers, sortType);
  const resetKey = `${activeCity}|${sortType}|${normalizedQuery}`;
  const {visibleItems: pagedOffers, hasMore, sentinelRef} = usePagedList(
    visibleOffers,
    VARIANT_CONFIG.pageSize,
    resetKey,
  );

  useScrollRestoration('main', offersStatus === RequestStatus.Success && pagedOffers.length > 0, isVisible);

  useEffect(() => {
    if (isOnline && wasOfflineRef.current && offersStatus === RequestStatus.Error) {
      void dispatch(fetchOffersAction());
    }
    wasOfflineRef.current = !isOnline;
  }, [dispatch, isOnline, offersStatus]);

  const isEmpty = cityOffers.length === 0;
  const cityInfo = cityOffers[0]?.city ?? CITY_LOCATIONS[activeCity];
  const showList = !isMobile || mobileView === 'list';
  const showMap = !isMobile || mobileView === 'map';

  const handleCityClick = (event: MouseEvent<HTMLAnchorElement>, city: CityName) => {
    event.preventDefault();
    if (city === activeCity) {
      return;
    }

    const currentIndex = CITIES.indexOf(activeCity);
    const nextIndex = CITIES.indexOf(city);

    startTransition(() => {
      addTransitionType(nextIndex >= currentIndex ? 'city-forward' : 'city-backward');
      dispatch(changeCity(city));
      setActiveOfferId(null);
    });
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setSearchDraft({syncedUrl: urlSearchQuery, input: nextValue});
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
    setSearchDraft({syncedUrl: '', input: ''});
    setUrlSearchQuery('');
  };

  const handleSortChange = (nextSort: SortType) => {
    setSortType(nextSort);
  };

  const handleSelectListView = () => {
    setMobileView('list');
  };

  const handleSelectMapView = () => {
    setMobileView('map');
  };

  return (
    <div className="page">
      {isVisible && (
        <>
          <title>{`${PAGE_TITLE_PREFIX} - ${activeCity}`}</title>
          <meta name="description" content={`Places to stay in ${activeCity}`} />
        </>
      )}

      <Header />

      <main className="page__main">
        {offersStatus === RequestStatus.Loading && (
          <div className="container">
            <Spinner text="Loading offers..." />
          </div>
        )}
        {offersStatus === RequestStatus.Error && (
          <div className="container">
            <ServerError
              message={
                offersError ??
                'We could not load the data. Check your connection and try again in a minute.'
              }
              onRetry={() => {
                void dispatch(fetchOffersAction());
              }}
            />
          </div>
        )}
        {offersStatus !== RequestStatus.Loading && offersStatus !== RequestStatus.Error && (
          <>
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
                          onClick={(event) => {
                            handleCityClick(event, city);
                          }}
                        >
                          {city}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </nav>

            <ViewTransition
              update={{
                'city-forward': 'vt-slide-left',
                'city-backward': 'vt-slide-right',
                'default': 'none',
              }}
            >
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
                        offers={visibleOffers}
                        activeOfferId={activeOfferId}
                      />
                    </section>
                  )}

                  {showList && (
                    <section className="places places-layout__list">
                      <div className="places__head">
                        <h2 className="places__title">
                          {formatPlacesCount(visibleOffers.length, activeCity)}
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
                          <SortMenu activeSort={sortType} onSortChange={handleSortChange} />
                        </div>
                      </div>

                      {visibleOffers.length > 0 ? (
                        <>
                          <OfferList
                            offers={pagedOffers}
                            activeOfferId={activeOfferId}
                            onCardHover={setActiveOfferId}
                          />
                          {hasMore && (
                            <div
                              ref={sentinelRef}
                              className="places__sentinel"
                              aria-hidden="true"
                            />
                          )}
                        </>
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
                            Nothing matched &ldquo;{urlSearchQuery.trim()}&rdquo; in {activeCity}.
                          </p>
                        </div>
                      )}

                      {recentItems.length > 0 && (
                        <section className="recent" aria-labelledby="recent-title">
                          <h2 className="recent__title" id="recent-title">
                            Recently viewed
                          </h2>
                          <div className="recent__list">
                            {recentItems.map((offer) => (
                              <OfferCard key={offer.id} offer={offer} />
                            ))}
                          </div>
                        </section>
                      )}
                    </section>
                  )}
                </div>
              )}
            </ViewTransition>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default MainPage;
