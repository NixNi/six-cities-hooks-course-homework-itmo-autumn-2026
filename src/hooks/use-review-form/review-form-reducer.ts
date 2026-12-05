export type ReviewFormStatus = 'editing' | 'submitting' | 'success' | 'error';

export interface ReviewFormState {
  status: ReviewFormStatus;
  errorMessage: string | null;
}

export type ReviewFormAction =
  | {type: 'SUBMIT_START'}
  | {type: 'SUBMIT_SUCCESS'}
  | {type: 'SUBMIT_ERROR'; payload: string}
  | {type: 'EDIT'}
  | {type: 'RESET'};

export const INITIAL_REVIEW_FORM_STATE: ReviewFormState = {
  status: 'editing',
  errorMessage: null,
};

export function reviewFormReducer(
  state: ReviewFormState,
  action: ReviewFormAction,
): ReviewFormState {
  switch (action.type) {
    case 'SUBMIT_START':
      if (state.status === 'submitting') {
        return state;
      }

      return {
        status: 'submitting',
        errorMessage: null,
      };

    case 'SUBMIT_SUCCESS':
      if (state.status !== 'submitting') {
        return state;
      }

      return {
        status: 'success',
        errorMessage: null,
      };

    case 'SUBMIT_ERROR':
      if (state.status !== 'submitting') {
        return state;
      }

      return {
        status: 'error',
        errorMessage: action.payload,
      };

    case 'EDIT':
      if (state.status !== 'error' && state.status !== 'success') {
        return state;
      }

      return {
        status: 'editing',
        errorMessage: null,
      };

    case 'RESET':
      if (state.status === 'submitting') {
        return state;
      }

      return INITIAL_REVIEW_FORM_STATE;

    default:
      return state;
  }
}
