import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import type {Review} from '../../types';
import ReviewList from './review-list';

function createMockReviews(count: number): Review[] {
  return Array.from({length: count}, (_, index) => {
    const day = String(index + 1).padStart(2, '0');

    return {
      id: `review-${String(index + 1)}`,
      date: `2019-04-${day}T12:00:00.000Z`,
      user: {
        name: `Author ${String(index + 1)}`,
        avatarUrl: '/img/avatars/user-1.svg',
        isPro: false,
      },
      comment: `Review comment number ${String(index + 1)} with enough detail for display.`,
      rating: 4,
    };
  });
}

describe('Component: ReviewList', () => {
  it('displays total count, renders at most 10 reviews newest first, and formats dates as Month Year', () => {
    const reviews = createMockReviews(12);

    const {container} = render(<ReviewList reviews={reviews} />);

    expect(container.querySelector('.reviews__amount')).toHaveTextContent('12');

    const renderedItems = screen.getAllByRole('listitem');
    expect(renderedItems).toHaveLength(10);

    expect(renderedItems[0]).toHaveTextContent('Author 12');
    expect(renderedItems[9]).toHaveTextContent('Author 3');
    expect(screen.queryByText('Author 2')).not.toBeInTheDocument();
    expect(screen.queryByText('Author 1')).not.toBeInTheDocument();

    const timeElements = container.querySelectorAll('time.review__date');
    expect(timeElements[0]).toHaveTextContent('April 2019');
    expect(timeElements[0]).toHaveAttribute('datetime', '2019-04-12');
  });
});
