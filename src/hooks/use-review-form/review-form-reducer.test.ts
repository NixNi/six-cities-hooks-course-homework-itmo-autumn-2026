import {describe, expect, it} from 'vitest';
import {
  INITIAL_REVIEW_FORM_STATE,
  reviewFormReducer,
} from './review-form-reducer';
import type {ReviewFormState} from './review-form-reducer';

describe('Reducer: reviewFormReducer', () => {
  it('transitions from editing to submitting and then to success', () => {
    const submittingState = reviewFormReducer(INITIAL_REVIEW_FORM_STATE, {
      type: 'SUBMIT_START',
    });
    expect(submittingState).toEqual({status: 'submitting', errorMessage: null});

    const successState = reviewFormReducer(submittingState, {type: 'SUBMIT_SUCCESS'});
    expect(successState).toEqual({status: 'success', errorMessage: null});
  });

  it('transitions from submitting to error and back to editing on EDIT or retry', () => {
    const submittingState: ReviewFormState = {status: 'submitting', errorMessage: null};
    const errorState = reviewFormReducer(submittingState, {
      type: 'SUBMIT_ERROR',
      payload: 'Network error',
    });
    expect(errorState).toEqual({status: 'error', errorMessage: 'Network error'});

    const editedState = reviewFormReducer(errorState, {type: 'EDIT'});
    expect(editedState).toEqual({status: 'editing', errorMessage: null});

    const retriedState = reviewFormReducer(errorState, {type: 'SUBMIT_START'});
    expect(retriedState).toEqual({status: 'submitting', errorMessage: null});
  });

  it('resets to editing from success or error on RESET', () => {
    const successState: ReviewFormState = {status: 'success', errorMessage: null};
    expect(reviewFormReducer(successState, {type: 'RESET'})).toEqual(INITIAL_REVIEW_FORM_STATE);

    const errorState: ReviewFormState = {status: 'error', errorMessage: 'Failed'};
    expect(reviewFormReducer(errorState, {type: 'RESET'})).toEqual(INITIAL_REVIEW_FORM_STATE);
  });

  it('ignores invalid transitions', () => {
    expect(
      reviewFormReducer(INITIAL_REVIEW_FORM_STATE, {type: 'SUBMIT_SUCCESS'}),
    ).toBe(INITIAL_REVIEW_FORM_STATE);
    expect(
      reviewFormReducer(INITIAL_REVIEW_FORM_STATE, {
        type: 'SUBMIT_ERROR',
        payload: 'Should be ignored',
      }),
    ).toBe(INITIAL_REVIEW_FORM_STATE);
    expect(
      reviewFormReducer(INITIAL_REVIEW_FORM_STATE, {type: 'EDIT'}),
    ).toBe(INITIAL_REVIEW_FORM_STATE);

    const submittingState: ReviewFormState = {status: 'submitting', errorMessage: null};
    expect(reviewFormReducer(submittingState, {type: 'SUBMIT_START'})).toBe(submittingState);
    expect(reviewFormReducer(submittingState, {type: 'EDIT'})).toBe(submittingState);
    expect(reviewFormReducer(submittingState, {type: 'RESET'})).toBe(submittingState);
  });
});
