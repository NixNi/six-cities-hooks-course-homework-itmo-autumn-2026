import {useCallback, useReducer, useRef} from 'react';
import {
  MAX_RATING,
  MAX_REVIEW_LENGTH,
  MIN_REVIEW_LENGTH,
  MIN_REVIEW_RATING,
  MOCK_REVIEW_SUBMIT_DELAY_MS,
  VARIANT_CONFIG,
} from '../../const';
import {usePersistentState} from '../use-persistent-state/use-persistent-state';
import {
  INITIAL_REVIEW_FORM_STATE,
  reviewFormReducer,
} from './review-form-reducer';
import type {ReviewFormStatus} from './review-form-reducer';

export interface ReviewDraft {
  rating: number;
  comment: string;
}

export interface ReviewSubmission {
  offerId: string;
  rating: number;
  comment: string;
}

export type ReviewSubmitHandler = (payload: ReviewSubmission) => Promise<void>;

export interface UseReviewFormResult {
  rating: number;
  comment: string;
  status: ReviewFormStatus;
  errorMessage: string | null;
  isValid: boolean;
  isSubmitting: boolean;
  setRating: (rating: number) => void;
  setComment: (comment: string) => void;
  submit: () => Promise<void>;
  reset: () => void;
}

export const INITIAL_DRAFT: ReviewDraft = {
  rating: 0,
  comment: '',
};

export function isReviewDraft(value: unknown): value is ReviewDraft {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    'rating' in value &&
    'comment' in value &&
    typeof value.rating === 'number' &&
    Number.isInteger(value.rating) &&
    value.rating >= 0 &&
    value.rating <= MAX_RATING &&
    typeof value.comment === 'string'
  );
}

export function defaultSubmitReview(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, MOCK_REVIEW_SUBMIT_DELAY_MS);
  });
}

export function useReviewForm(
  offerId: string,
  submitReview: ReviewSubmitHandler = defaultSubmitReview,
): UseReviewFormResult {
  const storageKey = `${VARIANT_CONFIG.storagePrefix}-draft-${offerId}`;
  const [draft, setDraft, removeDraft] = usePersistentState<ReviewDraft>(
    storageKey,
    INITIAL_DRAFT,
    isReviewDraft,
  );
  const [state, dispatch] = useReducer(reviewFormReducer, INITIAL_REVIEW_FORM_STATE);
  const isSubmittingRef = useRef(false);

  const trimmedLength = draft.comment.trim().length;
  const isValid =
    draft.rating >= MIN_REVIEW_RATING &&
    draft.rating <= MAX_RATING &&
    trimmedLength >= MIN_REVIEW_LENGTH &&
    draft.comment.length <= MAX_REVIEW_LENGTH;

  const isSubmitting = state.status === 'submitting';

  const setRating = useCallback(
    (rating: number) => {
      dispatch({type: 'EDIT'});
      setDraft((prev) => ({...prev, rating}));
    },
    [setDraft],
  );

  const setComment = useCallback(
    (comment: string) => {
      dispatch({type: 'EDIT'});
      setDraft((prev) => ({...prev, comment}));
    },
    [setDraft],
  );

  const submit = useCallback(async () => {
    if (isSubmittingRef.current || state.status === 'submitting' || !isValid) {
      return;
    }

    isSubmittingRef.current = true;
    dispatch({type: 'SUBMIT_START'});

    try {
      await submitReview({
        offerId,
        rating: draft.rating,
        comment: draft.comment,
      });
      removeDraft();
      dispatch({type: 'SUBMIT_SUCCESS'});
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to submit review. Please try again.';
      dispatch({type: 'SUBMIT_ERROR', payload: message});
    } finally {
      isSubmittingRef.current = false;
    }
  }, [state.status, isValid, submitReview, offerId, draft.rating, draft.comment, removeDraft]);

  const reset = useCallback(() => {
    removeDraft();
    dispatch({type: 'RESET'});
  }, [removeDraft]);

  return {
    rating: draft.rating,
    comment: draft.comment,
    status: state.status,
    errorMessage: state.errorMessage,
    isValid,
    isSubmitting,
    setRating,
    setComment,
    submit,
    reset,
  };
}
