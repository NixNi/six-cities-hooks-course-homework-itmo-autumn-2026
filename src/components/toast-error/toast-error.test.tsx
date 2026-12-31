import {act, fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import ToastError from './toast-error';

describe('Component: ToastError', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders nothing when toastError is null', () => {
    const store = createAppStore();
    const {container} = render(
      <Provider store={store}>
        <ToastError />
      </Provider>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('renders alert message and clears it when Close button is clicked', () => {
    const store = createAppStore({
      favorites: {
        favorites: [],
        status: RequestStatus.Idle,
        error: null,
        toastError: 'Network error',
      },
    });

    render(
      <Provider store={store}>
        <ToastError />
      </Provider>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Network error');

    fireEvent.click(screen.getByRole('button', {name: 'Close'}));
    expect(store.getState().favorites.toastError).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('auto-clears error after 4000 ms', () => {
    vi.useFakeTimers();
    const store = createAppStore({
      favorites: {
        favorites: [],
        status: RequestStatus.Idle,
        error: null,
        toastError: 'Temporary failure',
      },
    });

    render(
      <Provider store={store}>
        <ToastError />
      </Provider>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Temporary failure');

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(store.getState().favorites.toastError).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
