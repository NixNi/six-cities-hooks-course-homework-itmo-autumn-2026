import {act, fireEvent, render, screen} from '@testing-library/react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {VARIANT_CONFIG} from '../../const';
import type {ReviewSubmission} from '../../hooks/use-review-form/use-review-form';
import ReviewForm from './review-form';

const VALID_COMMENT =
  'A very cozy apartment near the river with great natural light and quiet streets.';

describe('Component: ReviewForm', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('disables submit until rating and 50-300 char comment are valid, and restores draft', () => {
    const {unmount} = render(<ReviewForm offerId="offer-1" />);

    const submitButton = screen.getByRole('button', {name: 'Submit'});
    expect(submitButton).toBeDisabled();

    fireEvent.click(screen.getByDisplayValue('5'));
    fireEvent.change(screen.getByLabelText('Review text'), {
      target: {value: VALID_COMMENT},
    });
    expect(submitButton).toBeEnabled();

    unmount();

    render(<ReviewForm offerId="offer-1" />);
    expect(screen.getByDisplayValue('5')).toBeChecked();
    expect(screen.getByLabelText('Review text')).toHaveValue(VALID_COMMENT);
    expect(window.localStorage.getItem(`${VARIANT_CONFIG.storagePrefix}-draft-offer-1`)).not.toBeNull();
  });

  it('preserves form data on error and clears draft on successful submit', async () => {
    const onSubmitFail = vi
      .fn<(payload: ReviewSubmission) => Promise<void>>()
      .mockRejectedValue(new Error('Network failed'));

    const {rerender} = render(<ReviewForm offerId="offer-1" onSubmit={onSubmitFail} />);

    fireEvent.click(screen.getByDisplayValue('4'));
    fireEvent.change(screen.getByLabelText('Review text'), {
      target: {value: VALID_COMMENT},
    });

    await act(async () => {
      fireEvent.submit(screen.getByRole('button', {name: 'Submit'}));
      await Promise.resolve();
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Network failed');
    expect(screen.getByLabelText('Review text')).toHaveValue(VALID_COMMENT);

    const onSubmitSuccess = vi
      .fn<(payload: ReviewSubmission) => Promise<void>>()
      .mockResolvedValue();
    rerender(<ReviewForm offerId="offer-1" onSubmit={onSubmitSuccess} />);

    await act(async () => {
      fireEvent.submit(screen.getByRole('button', {name: 'Submit'}));
      await Promise.resolve();
    });

    expect(onSubmitSuccess).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Review text')).toHaveValue('');
    expect(window.localStorage.getItem(`${VARIANT_CONFIG.storagePrefix}-draft-offer-1`)).toBeNull();
  });
});
