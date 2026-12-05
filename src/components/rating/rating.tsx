import type {CSSProperties} from 'react';
import {MAX_RATING} from '../../const';
import {getRatingPercent, getRoundedRating} from '../../utils/format';

interface RatingProps {
  rating: number;
  variant?: 'default' | 'large';
  showValue?: boolean;
}

type RatingStyle = CSSProperties & {
  '--rating': string;
};

function Rating({rating, variant = 'default', showValue = false}: RatingProps) {
  const roundedRating = getRoundedRating(rating);
  const ratingPercent = getRatingPercent(rating);
  const ratingStyle: RatingStyle = {'--rating': `${String(ratingPercent)}%`};
  const starsClassName = variant === 'large' ? 'rating rating--large' : 'rating';

  if (showValue) {
    return (
      <div className="offer__rating">
        <div className={starsClassName} aria-hidden="true">
          <span className="rating__fill" style={ratingStyle} />
        </div>
        <span className="offer__rating-value">
          <span className="visually-hidden">Rating </span>
          {rating}
        </span>
      </div>
    );
  }

  return (
    <div
      className={starsClassName}
      aria-label={`Rating ${String(roundedRating)} of ${String(MAX_RATING)}`}
    >
      <span className="rating__fill" style={ratingStyle} />
    </div>
  );
}

export default Rating;
