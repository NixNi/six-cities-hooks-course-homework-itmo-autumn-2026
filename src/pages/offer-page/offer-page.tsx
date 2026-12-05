import {useParams} from 'react-router';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import OfferList from '../../components/offer-list/offer-list';
import Rating from '../../components/rating/rating';
import {
  MAX_NEARBY_OFFERS,
  MAX_OFFER_IMAGES,
  MAX_REVIEWS_COUNT,
  PAGE_TITLE_PREFIX,
  RATING_OPTIONS,
} from '../../const';
import '../../styles/pages/offer.css';
import type {AuthInfo, Offer, OfferPreview, Review} from '../../types';
import {
  formatBedrooms,
  formatMaxAdults,
  formatOfferType,
  formatReviewDate,
  formatReviewDateAttr,
} from '../../utils/format';
import NotFoundPage from '../not-found-page/not-found-page';

interface OfferPageProps {
  offers: Offer[];
  offerPreviews: OfferPreview[];
  reviews: Review[];
  user?: AuthInfo | null;
  favoritesCount?: number;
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
  const visibleReviews = [...reviews]
    .sort((first, second) => Date.parse(second.date) - Date.parse(first.date))
    .slice(0, MAX_REVIEWS_COUNT);
  const visibleNearbyOffers = offerPreviews
    .filter((item) => item.id !== offer.id)
    .slice(0, MAX_NEARBY_OFFERS);
  const bookmarkClassName = offer.isFavorite
    ? 'bookmark offer-summary__bookmark bookmark--active'
    : 'bookmark offer-summary__bookmark';
  const bookmarkLabel = offer.isFavorite ? 'Remove from favorites' : 'Add to favorites';

  return (
    <div className="page">
      <title>{`${PAGE_TITLE_PREFIX} - ${offer.title}`}</title>
      <meta name="description" content={offer.description} />

      <Header user={user} favoritesCount={favoritesCount} />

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
              <h2 className="offer__section-title" id="reviews-title">
                Reviews &middot; <span className="reviews__amount">{reviews.length}</span>
              </h2>
              <ul className="reviews__list">
                {visibleReviews.map((review) => (
                  <li className="review" key={review.id}>
                    <img
                      className="review__avatar"
                      src={review.user.avatarUrl}
                      width="54"
                      height="54"
                      alt=""
                    />
                    <div className="review__body">
                      <div className="review__head">
                        <p className="review__name">{review.user.name}</p>
                        <time className="review__date" dateTime={formatReviewDateAttr(review.date)}>
                          {formatReviewDate(review.date)}
                        </time>
                      </div>
                      <Rating rating={review.rating} />
                      <p className="review__text">{review.comment}</p>
                    </div>
                  </li>
                ))}
              </ul>

              {user && (
                <form className="review-form" action="#" method="post">
                  <h3 className="review-form__title">Your review</h3>
                  <fieldset className="rating-input">
                    <legend className="rating-input__legend">Your rating</legend>
                    <div className="rating-input__stars">
                      {RATING_OPTIONS.map((option) => (
                        <label className="rating-input__star" key={option.value}>
                          <input
                            className="rating-input__control"
                            type="radio"
                            name="rating"
                            value={option.value}
                          />
                          <svg aria-hidden="true">
                            <use href="#icon-star" />
                          </svg>
                          <span className="visually-hidden">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label className="visually-hidden" htmlFor="review-text">
                    Review text
                  </label>
                  <textarea
                    className="field review-form__textarea"
                    id="review-text"
                    name="review"
                    rows={5}
                    minLength={50}
                    maxLength={300}
                    aria-describedby="review-hint"
                    placeholder="Tell how was your stay, what you like and what can be improved"
                  />
                  <div className="review-form__footer">
                    <p className="review-form__hint" id="review-hint">
                      To submit review please make sure to set rating and describe your stay with at
                      least <b>50 characters</b>.
                    </p>
                    <button className="button review-form__submit" type="submit" disabled>
                      Submit
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        </div>

        <section className="container offer__map" aria-label="Map of places nearby">
          <div className="map">
            <span className="map__note">Здесь - Яндекс Карты</span>
          </div>
        </section>

        <section className="container near-places" aria-labelledby="near-title">
          <h2 className="near-places__title" id="near-title">
            Other places in the neighbourhood
          </h2>
          <OfferList offers={visibleNearbyOffers} className="near-places__list" />
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default OfferPage;
