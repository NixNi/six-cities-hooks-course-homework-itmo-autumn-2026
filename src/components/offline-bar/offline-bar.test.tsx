import {act, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it} from 'vitest';
import OfflineBar from './offline-bar';

function setNavigatorOnline(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', {
    value,
    configurable: true,
  });
}

describe('Component: OfflineBar', () => {
  afterEach(() => {
    setNavigatorOnline(true);
  });

  it('hides banner when online and shows it when offline', () => {
    setNavigatorOnline(true);
    render(<OfflineBar />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      setNavigatorOnline(false);
      window.dispatchEvent(new Event('offline'));
    });

    expect(screen.getByRole('status')).toHaveTextContent(
      'No connection. Some actions are unavailable.',
    );

    act(() => {
      setNavigatorOnline(true);
      window.dispatchEvent(new Event('online'));
    });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
