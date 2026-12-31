import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import Spinner from './spinner';

describe('Component: Spinner', () => {
  it('renders status role with default and custom text', () => {
    const {rerender} = render(<Spinner />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading offers...');

    rerender(<Spinner text="Fetching details..." />);
    expect(screen.getByRole('status')).toHaveTextContent('Fetching details...');
  });
});
