import {Link} from 'react-router';
import type {OfferPreview} from '../../types';
import {formatOfferType} from '../../utils/format';
import Rating from '../rating/rating';

interface OfferCardProps {
  offer: OfferPreview;
  variant?: 'default' | 'favorites';
}

function OfferCard({offer, variant = 'default'}: OfferCardProps) {
  const isFavorites = variant === 'favorites';
  const cardClassName = isFavorites ? 'place-card place-card--row' : 'place-card';
  const bookmarkClassName = offer.isFavorite
    ? 'bookmark place-card__bookmark bookmark--active'
    : 'bookmark place-card__bookmark';
  const bookmarkLabel = offer.isFavorite ? 'Remove from favorites' : 'Add to favorites';

  const bookmarkButton = (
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
  );

  return (
    <article className={cardClassName}>
      <div className="place-card__image-wrapper">
        <img
          className="place-card__image"
          src={offer.previewImage}
          width="400"
          height="300"
          alt={formatOfferType(offer.type)}
        />
        {offer.isPremium && <span className="badge place-card__badge">Premium</span>}
        {!isFavorites && bookmarkButton}
      </div>
      <div className="place-card__info">
        <p className="place-card__price">
          <b>&euro;{offer.price}</b> / night
        </p>
        <Rating rating={offer.rating} />
        <h3 className="place-card__title">
          <Link to={`/offer/${offer.id}`}>{offer.title}</Link>
        </h3>
        <p className="place-card__type">{offer.type}</p>
      </div>
      {isFavorites && bookmarkButton}
    </article>
  );
}

export default OfferCard;
