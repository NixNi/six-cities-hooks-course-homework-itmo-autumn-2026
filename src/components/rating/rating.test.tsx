import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import Rating from './rating';

describe('Component: Rating', () => {
  it('renders default aria-label and --rating CSS variable', () => {
    const {container} = render(<Rating rating={3.6} />);

    const ratingElement = screen.getByLabelText('Rating 4 of 5');
    expect(ratingElement).toHaveClass('rating');
    expect(ratingElement).not.toHaveClass('rating--large');

    const fill = container.querySelector('.rating__fill');
    expect(fill).toHaveStyle({'--rating': '80%'});
  });

  it('renders large variant and numeric value when showValue is true', () => {
    render(<Rating rating={4.2} variant="large" showValue />);

    expect(screen.getByText('4.2')).toBeInTheDocument();
    expect(screen.getByText('Rating')).toHaveClass('visually-hidden');

    const largeRating = document.querySelector('.rating--large');
    expect(largeRating).toBeInTheDocument();
    expect(largeRating).toHaveAttribute('aria-hidden', 'true');
  });
});
