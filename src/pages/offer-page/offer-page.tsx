import {ViewTransition} from 'react';
import {useParams} from 'react-router';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import OfferList from '../../components/offer-list/offer-list';
import OffersMap from '../../components/offers-map/offers-map';
import Rating from '../../components/rating/rating';
import ReviewForm from '../../components/review-form/review-form';
import ReviewList from '../../components/review-list/review-list';
import {
  MAX_NEARBY_OFFERS,
  MAX_OFFER_IMAGES,
  PAGE_TITLE_PREFIX,
} from '../../const';
import '../../styles/pages/offer.css';
import type {AuthInfo, Offer, OfferPreview, Review} from '../../types';
import {
  formatBedrooms,
  formatMaxAdults,
  formatOfferType,
} from '../../utils/format';
import NotFoundPage from '../not-found-page/not-found-page';

interface OfferPageProps {
  offers: Offer[];
  offerPreviews: OfferPreview[];
  reviews: Review[];
  user?: AuthInfo | null;
  favoritesCount?: number;
}

function toOfferPreview(offer: Offer): OfferPreview {
  return {
    id: offer.id,
    title: offer.title,
    type: offer.type,
    price: offer.price,
    previewImage: offer.images[0] ?? '',
    city: offer.city,
    location: offer.location,
    isFavorite: offer.isFavorite,
    isPremium: offer.isPremium,
    rating: offer.rating,
  };
}

function OfferPage({
  offers,
  offerPreviews,
  reviews,
  user = null,
  favoritesCount = 0,
}: OfferPageProps) {
  const {id} = useParams();
  const offer = offers.find((item) => item.id === id);

  if (!offer) {
    return <NotFoundPage user={user} favoritesCount={favoritesCount} />;
  }

  const galleryImages = offer.images.slice(0, MAX_OFFER_IMAGES);
  const visibleNearbyOffers = offerPreviews
    .filter((item) => item.id !== offer.id)
    .slice(0, MAX_NEARBY_OFFERS);
  const mapOffers = [...visibleNearbyOffers, toOfferPreview(offer)];
  const bookmarkClassName = offer.isFavorite
    ? 'bookmark offer-summary__bookmark bookmark--active'
    : 'bookmark offer-summary__bookmark';
  const bookmarkLabel = offer.isFavorite ? 'Remove from favorites' : 'Add to favorites';

  return (
    <div className="page">
      <title>{`${PAGE_TITLE_PREFIX} - ${offer.title}`}</title>
      <meta name="description" content={offer.description} />

      <Header user={user} favoritesCount={favoritesCount} />

      <ViewTransition
        enter={{
          'nav-forward': 'vt-page-forward',
          'default': 'none',
        }}
        exit={{
          'nav-backward': 'vt-page-backward',
          'default': 'none',
        }}
      >
        <main className="page__main offer">
          <div className="container">
            <ul className="gallery" aria-label="Photos">
              {galleryImages.map((imageUrl) => (
                <li className="gallery__item" key={imageUrl}>
                  <img
                    className="gallery__image"
                    src={imageUrl}
                    width="800"
                    height="600"
                    alt={offer.title}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="container offer__layout">
            <div className="offer__head">
              {offer.isPremium && <span className="badge offer__badge">Premium</span>}
              <h1 className="offer__title">{offer.title}</h1>
              <Rating rating={offer.rating} variant="large" showValue />
              <ul className="offer__features">
                <li className="offer__feature offer__feature--type">{formatOfferType(offer.type)}</li>
                <li className="offer__feature offer__feature--bedrooms">
                  {formatBedrooms(offer.bedrooms)}
                </li>
                <li className="offer__feature offer__feature--adults">
                  {formatMaxAdults(offer.maxAdults)}
                </li>
              </ul>
            </div>

            <aside className="offer__aside" aria-label="Booking">
              <div className="offer-summary">
                <p className="offer-summary__price">
                  <b>&euro;{offer.price}</b> / night
                </p>
                <button
                  className={bookmarkClassName}
                  type="button"
                  aria-pressed={offer.isFavorite}
                >
                  <svg aria-hidden="true">
                    <use href="#icon-bookmark" />
                  </svg>
                  <span className="visually-hidden">{bookmarkLabel}</span>
                </button>
              </div>
            </aside>

            <div className="offer__details">
              <section className="offer__section" aria-labelledby="goods-title">
                <h2 className="offer__section-title" id="goods-title">
                  What&rsquo;s inside
                </h2>
                <ul className="goods">
                  {offer.goods.map((good) => (
                    <li className="goods__item" key={good}>
                      {good}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="offer__section" aria-labelledby="host-title">
                <h2 className="offer__section-title" id="host-title">
                  Meet the host
                </h2>
                <div className={offer.host.isPro ? 'host host--pro' : 'host'}>
                  <div className="host__user">
                    <div className="host__avatar-wrapper">
                      <img
                        className="host__avatar"
                        src={offer.host.avatarUrl}
                        width="74"
                        height="74"
                        alt=""
                      />
                      {offer.host.isPro && (
                        <svg className="host__pro-icon" aria-hidden="true">
                          <use href="#icon-star" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className="host__name">{offer.host.name}</p>
                      {offer.host.isPro && <p className="host__status">Pro</p>}
                    </div>
                  </div>
                  <div className="host__description">
                    <p>{offer.description}</p>
                  </div>
                </div>
              </section>

              <section className="offer__section reviews" aria-labelledby="reviews-title">
                <ReviewList reviews={reviews} />
                {user && <ReviewForm key={offer.id} offerId={offer.id} />}
              </section>
            </div>
          </div>

          <section className="container offer__map" aria-label="Map of places nearby">
            <OffersMap city={offer.city} offers={mapOffers} activeOfferId={offer.id} />
          </section>

          <section className="container near-places" aria-labelledby="near-title">
            <h2 className="near-places__title" id="near-title">
              Other places in the neighbourhood
            </h2>
            <OfferList offers={visibleNearbyOffers} className="near-places__list" />
          </section>
        </main>
      </ViewTransition>

      <Footer />
    </div>
  );
}

export default OfferPage;
