import {useActionState, useEffect, useRef} from 'react';
import type {ChangeEvent} from 'react';
import {
  MAX_RATING,
  MAX_REVIEW_LENGTH,
  MIN_REVIEW_LENGTH,
  MIN_REVIEW_RATING,
  RATING_OPTIONS,
  VARIANT_CONFIG,
} from '../../const';
import {usePersistentState} from '../../hooks/use-persistent-state/use-persistent-state';
import {
  INITIAL_DRAFT,
  defaultSubmitReview,
  isReviewDraft,
} from '../../hooks/use-review-form/use-review-form';
import type {ReviewDraft, ReviewSubmitHandler} from '../../hooks/use-review-form/use-review-form';
import ReviewSubmitButton from './review-submit-button';

interface ReviewFormProps {
  offerId: string;
  onSubmit?: ReviewSubmitHandler;
}

function ReviewForm({offerId, onSubmit = defaultSubmitReview}: ReviewFormProps) {
  const storageKey = `${VARIANT_CONFIG.storagePrefix}-draft-${offerId}`;
  const formRef = useRef<HTMLFormElement | null>(null);
  const [draft, setDraft, removeDraft] = usePersistentState<ReviewDraft>(
    storageKey,
    INITIAL_DRAFT,
    isReviewDraft,
  );

  useEffect(() => {
    const formElement = formRef.current;
    if (!formElement) {
      return undefined;
    }

    const handleCaptureSubmit = (event: Event) => {
      if (event.target !== formElement) {
        event.preventDefault();
        event.stopPropagation();
        formElement.requestSubmit();
      }
    };

    formElement.addEventListener('submit', handleCaptureSubmit, true);

    return () => {
      formElement.removeEventListener('submit', handleCaptureSubmit, true);
    };
  }, []);

  const trimmedLength = draft.comment.trim().length;
  const isValid =
    draft.rating >= MIN_REVIEW_RATING &&
    draft.rating <= MAX_RATING &&
    trimmedLength >= MIN_REVIEW_LENGTH &&
    draft.comment.length <= MAX_REVIEW_LENGTH;

  const [errorMessage, submitAction, isPending] = useActionState<string | null, FormData>(
    async (_prevError, formData) => {
      const rawRating = Number(formData.get('rating'));
      const rating = Number.isInteger(rawRating) && rawRating > 0 ? rawRating : draft.rating;
      const rawComment = formData.get('review');
      const comment = typeof rawComment === 'string' ? rawComment : draft.comment;

      if (
        rating < MIN_REVIEW_RATING ||
        rating > MAX_RATING ||
        comment.trim().length < MIN_REVIEW_LENGTH ||
        comment.length > MAX_REVIEW_LENGTH
      ) {
        return null;
      }

      try {
        await onSubmit({offerId, rating, comment});
        removeDraft();
        return null;
      } catch (error) {
        return error instanceof Error && error.message.trim().length > 0
          ? error.message
          : 'Failed to submit review. Please try again.';
      }
    },
    null,
  );

  const handleRatingChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextRating = Number(event.target.value);
    setDraft((prev) => ({...prev, rating: nextRating}));
  };

  const handleCommentChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextComment = event.target.value;
    setDraft((prev) => ({...prev, comment: nextComment}));
  };

  return (
    <form ref={formRef} className="review-form" action={submitAction}>
      <h3 className="review-form__title">Your review</h3>
      <fieldset className="rating-input" disabled={isPending}>
        <legend className="rating-input__legend">Your rating</legend>
        <div className="rating-input__stars">
          {RATING_OPTIONS.map((option) => (
            <label className="rating-input__star" key={option.value}>
              <input
                className="rating-input__control"
                type="radio"
                name="rating"
                value={option.value}
                checked={draft.rating === option.value}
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
        value={draft.comment}
        disabled={isPending}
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
        <ReviewSubmitButton isValid={isValid} />
      </div>
    </form>
  );
}

export default ReviewForm;
