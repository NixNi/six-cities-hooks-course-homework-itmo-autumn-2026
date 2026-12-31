import {ViewTransition, useEffect} from 'react';
import {useLoaderData, useNavigation} from 'react-router';
import FavoriteButton from '../../components/favorite-button/favorite-button';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import OfferList from '../../components/offer-list/offer-list';
import OffersMap from '../../components/offers-map/offers-map';
import Rating from '../../components/rating/rating';
import ReviewForm from '../../components/review-form/review-form';
import ReviewList from '../../components/review-list/review-list';
import Spinner from '../../components/spinner/spinner';
import {AuthorizationStatus, MAX_OFFER_IMAGES, PAGE_TITLE_PREFIX} from '../../const';
import {useRecentlyViewed} from '../../hooks/use-recently-viewed/use-recently-viewed';
import type {ReviewSubmission} from '../../hooks/use-review-form/use-review-form';
import {postReviewAction} from '../../store/api-actions';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {selectAuthorizationStatus, selectOfferDetails} from '../../store/selectors';
import '../../styles/pages/offer.css';
import type {Offer, OfferPreview} from '../../types';
import {formatBedrooms, formatMaxAdults, formatOfferType} from '../../utils/format';
import type {OfferLoaderData} from './offer-loader';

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

function OfferPage() {
  const loaderData = useLoaderData<OfferLoaderData>();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const offerDetails = useAppSelector(selectOfferDetails);
  const {addRecent} = useRecentlyViewed();

  const isSyncedWithStore = offerDetails.offer?.id === loaderData.offer.id;
  const offer = isSyncedWithStore && offerDetails.offer ? offerDetails.offer : loaderData.offer;
  const nearby = isSyncedWithStore ? offerDetails.nearby : loaderData.nearby;
  const reviews = isSyncedWithStore ? offerDetails.reviews : loaderData.reviews;
  const isNavigating = navigation.state === 'loading';

  useEffect(() => {
    addRecent(toOfferPreview(offer));
  }, [addRecent, offer]);

  const galleryImages = offer.images.slice(0, MAX_OFFER_IMAGES);
  const mapOffers = [...nearby, toOfferPreview(offer)];

  const handleReviewSubmit = async (payload: ReviewSubmission): Promise<void> => {
    await dispatch(
      postReviewAction({
        offerId: offer.id,
        comment: payload.comment,
        rating: payload.rating,
      }),
    ).unwrap();
  };

  return (
    <div className="page">
      <title>{`${PAGE_TITLE_PREFIX} - ${offer.title}`}</title>
      <meta name="description" content={offer.description} />

      <Header />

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
          {isNavigating && (
            <div className="container" aria-live="polite">
              <Spinner text="Loading offer..." />
            </div>
          )}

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
                <FavoriteButton
                  offerId={offer.id}
                  isFavorite={offer.isFavorite}
                  className="offer-summary__bookmark"
                />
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
                {authorizationStatus === AuthorizationStatus.Auth && (
                  <ReviewForm key={offer.id} offerId={offer.id} onSubmit={handleReviewSubmit} />
                )}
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
            <OfferList offers={nearby} className="near-places__list" />
          </section>
        </main>
      </ViewTransition>

      <Footer />
    </div>
  );
}

export default OfferPage;
