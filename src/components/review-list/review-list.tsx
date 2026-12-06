import {MAX_REVIEWS_COUNT} from '../../const';
import type {Review} from '../../types';
import {formatReviewDate, formatReviewDateAttr} from '../../utils/format';
import Rating from '../rating/rating';

interface ReviewListProps {
  reviews: Review[];
}

function ReviewList({reviews}: ReviewListProps) {
  const visibleReviews = [...reviews]
    .sort((first, second) => Date.parse(second.date) - Date.parse(first.date))
    .slice(0, MAX_REVIEWS_COUNT);

  return (
    <>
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
    </>
  );
}

export default ReviewList;
