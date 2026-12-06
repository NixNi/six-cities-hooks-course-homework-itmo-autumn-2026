import {act, renderHook} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {VARIANT_CONFIG} from '../../const';
import {useReviewForm} from './use-review-form';
import type {ReviewSubmission} from './use-review-form';

const VALID_COMMENT =
  'A very cozy apartment near the river with great natural light and quiet streets.';

describe('Hook: useReviewForm', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('validates rating (1-5) and comment length (50-300)', () => {
    const {result} = renderHook(() => useReviewForm('offer-1'));

    expect(result.current.isValid).toBe(false);

    act(() => {
      result.current.setRating(4);
      result.current.setComment('Too short');
    });
    expect(result.current.isValid).toBe(false);

    act(() => {
      result.current.setComment(VALID_COMMENT);
    });
    expect(result.current.isValid).toBe(true);

    act(() => {
      result.current.setComment('a'.repeat(301));
    });
    expect(result.current.isValid).toBe(false);
  });

  it('persists draft under variant prefix key and clears it after successful submit', async () => {
    const submitMock = vi.fn<(payload: ReviewSubmission) => Promise<void>>().mockResolvedValue();
    const {result} = renderHook(() => useReviewForm('offer-1', submitMock));
    const draftKey = `${VARIANT_CONFIG.storagePrefix}-draft-offer-1`;

    act(() => {
      result.current.setRating(5);
      result.current.setComment(VALID_COMMENT);
    });

    expect(window.localStorage.getItem(draftKey)).toBe(
      JSON.stringify({rating: 5, comment: VALID_COMMENT}),
    );

    await act(async () => {
      await result.current.submit();
    });

    expect(submitMock).toHaveBeenCalledWith({
      offerId: 'offer-1',
      rating: 5,
      comment: VALID_COMMENT,
    });
    expect(result.current.status).toBe('success');
    expect(result.current.rating).toBe(0);
    expect(result.current.comment).toBe('');
    expect(window.localStorage.getItem(draftKey)).toBeNull();
  });

  it('preserves draft and sets error status when submission fails', async () => {
    const submitMock = vi
      .fn<(payload: ReviewSubmission) => Promise<void>>()
      .mockRejectedValue(new Error('Server unavailable'));
    const {result} = renderHook(() => useReviewForm('offer-1', submitMock));
    const draftKey = `${VARIANT_CONFIG.storagePrefix}-draft-offer-1`;

    act(() => {
      result.current.setRating(4);
      result.current.setComment(VALID_COMMENT);
    });

    await act(async () => {
      await result.current.submit();
    });

    expect(result.current.status).toBe('error');
    expect(result.current.errorMessage).toBe('Server unavailable');
    expect(result.current.rating).toBe(4);
    expect(result.current.comment).toBe(VALID_COMMENT);
    expect(window.localStorage.getItem(draftKey)).not.toBeNull();
  });

  it('ignores submit when form is invalid and supports default stub submit and reset', async () => {
    vi.useFakeTimers();
    const {result} = renderHook(() => useReviewForm('offer-1'));

    await act(async () => {
      await result.current.submit();
    });
    expect(result.current.status).toBe('editing');

    act(() => {
      result.current.setRating(3);
      result.current.setComment(VALID_COMMENT);
    });

    let submitPromise: Promise<void> | undefined;
    act(() => {
      submitPromise = result.current.submit();
    });
    expect(result.current.status).toBe('submitting');
    expect(result.current.isSubmitting).toBe(true);

    await act(async () => {
      vi.runAllTimers();
      await submitPromise;
    });
    expect(result.current.status).toBe('success');

    act(() => {
      result.current.setRating(2);
      result.current.reset();
    });
    expect(result.current.status).toBe('editing');
    expect(result.current.rating).toBe(0);
  });

  it('ignores a second synchronous submit while first submission is already in flight', async () => {
    const resolvers: (() => void)[] = [];
    const submitMock = vi.fn<(payload: ReviewSubmission) => Promise<void>>(
      () =>
        new Promise<void>((resolve) => {
          resolvers.push(resolve);
        }),
    );

    const {result} = renderHook(() => useReviewForm('offer-1', submitMock));

    act(() => {
      result.current.setRating(5);
      result.current.setComment(VALID_COMMENT);
    });

    await act(async () => {
      const firstSubmit = result.current.submit();
      const secondSubmit = result.current.submit();
      for (const resolve of resolvers) {
        resolve();
      }
      await Promise.all([firstSubmit, secondSubmit]);
    });

    expect(submitMock).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('success');
  });
});
