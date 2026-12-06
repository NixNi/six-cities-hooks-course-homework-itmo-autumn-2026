import {addTransitionType, startTransition} from 'react';
import type {FocusEvent, MouseEvent} from 'react';
import {Link, useNavigate} from 'react-router';
import type {OfferPreview} from '../../types';
import {formatOfferType} from '../../utils/format';
import Rating from '../rating/rating';

interface OfferCardProps {
  offer: OfferPreview;
  variant?: 'default' | 'favorites';
  isActive?: boolean;
  onCardHover?: (offerId: string | null) => void;
}

function OfferCard({
  offer,
  variant = 'default',
  isActive = false,
  onCardHover,
}: OfferCardProps) {
  const navigate = useNavigate();
  const isFavorites = variant === 'favorites';
  const baseClassName = isFavorites ? 'place-card place-card--row' : 'place-card';
  const cardClassName = isActive ? `${baseClassName} place-card--active` : baseClassName;
  const bookmarkClassName = offer.isFavorite
    ? 'bookmark place-card__bookmark bookmark--active'
    : 'bookmark place-card__bookmark';
  const bookmarkLabel = offer.isFavorite ? 'Remove from favorites' : 'Add to favorites';
  const offerPath = `/offer/${offer.id}`;

  const handleCardMouseEnter = () => {
    onCardHover?.(offer.id);
  };

  const handleCardMouseLeave = () => {
    onCardHover?.(null);
  };

  const handleCardFocus = () => {
    onCardHover?.(offer.id);
  };

  const handleCardBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      onCardHover?.(null);
    }
  };

  const handleTitleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    startTransition(() => {
      addTransitionType('nav-forward');
      void navigate(offerPath);
    });
  };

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
    <article
      className={cardClassName}
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
      onFocus={handleCardFocus}
      onBlur={handleCardBlur}
    >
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
          <Link to={offerPath} onClick={handleTitleClick}>
            {offer.title}
          </Link>
        </h3>
        <p className="place-card__type">{offer.type}</p>
      </div>
      {isFavorites && bookmarkButton}
    </article>
  );
}

export default OfferCard;
