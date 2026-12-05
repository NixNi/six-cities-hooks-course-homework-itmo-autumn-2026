import type {ChangeEvent, SubmitEvent} from 'react';
import {MAX_REVIEW_LENGTH, MIN_REVIEW_LENGTH, RATING_OPTIONS} from '../../const';
import {useReviewForm} from '../../hooks/use-review-form/use-review-form';
import type {ReviewSubmitHandler} from '../../hooks/use-review-form/use-review-form';

interface ReviewFormProps {
  offerId: string;
  onSubmit?: ReviewSubmitHandler;
}

function ReviewForm({offerId, onSubmit}: ReviewFormProps) {
  const {
    rating,
    comment,
    errorMessage,
    isValid,
    isSubmitting,
    setRating,
    setComment,
    submit,
  } = useReviewForm(offerId, onSubmit);

  const handleRatingChange = (event: ChangeEvent<HTMLInputElement>) => {
    setRating(Number(event.target.value));
  };

  const handleCommentChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setComment(event.target.value);
  };

  const handleFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  return (
    <form className="review-form" action="#" method="post" onSubmit={handleFormSubmit}>
      <h3 className="review-form__title">Your review</h3>
      <fieldset className="rating-input" disabled={isSubmitting}>
        <legend className="rating-input__legend">Your rating</legend>
        <div className="rating-input__stars">
          {RATING_OPTIONS.map((option) => (
            <label className="rating-input__star" key={option.value}>
              <input
                className="rating-input__control"
                type="radio"
                name="rating"
                value={option.value}
                checked={rating === option.value}
                onChange={handleRatingChange}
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
        minLength={MIN_REVIEW_LENGTH}
        maxLength={MAX_REVIEW_LENGTH}
        aria-describedby="review-hint"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={comment}
        disabled={isSubmitting}
        onChange={handleCommentChange}
      />
      {errorMessage && (
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="review-form__footer">
        <p className="review-form__hint" id="review-hint">
          To submit review please make sure to set rating and describe your stay with at least{' '}
          <b>{MIN_REVIEW_LENGTH} characters</b>.
        </p>
        <button
          className="button review-form__submit"
          type="submit"
          disabled={!isValid || isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
}

export default ReviewForm;
