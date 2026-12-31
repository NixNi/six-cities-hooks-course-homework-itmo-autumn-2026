import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import ServerError from './server-error';

describe('Component: ServerError', () => {
  it('renders default title and message and invokes onRetry on button click', () => {
    const onRetry = vi.fn();
    render(<ServerError onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', {name: 'Server is unavailable'})).toBeInTheDocument();
    expect(
      screen.getByText(
        'We could not load the data. Check your connection and try again in a minute.',
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: 'Try again'}));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders custom title and message', () => {
    render(
      <ServerError
        title="Custom outage"
        message="Please retry later."
        onRetry={() => undefined}
      />,
    );

    expect(screen.getByRole('heading', {name: 'Custom outage'})).toBeInTheDocument();
    expect(screen.getByText('Please retry later.')).toBeInTheDocument();
  });
});
