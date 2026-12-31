import {render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {AppRoute, PAGE_TITLE_PREFIX} from '../../const';
import {createAppStore} from '../../store';
import NotFoundPage from './not-found-page';

describe('Page: NotFoundPage', () => {
  it('renders 404 heading, document title, and link back to main page', () => {
    const store = createAppStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <NotFoundPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(document.title).toBe(`${PAGE_TITLE_PREFIX} - 404`);
    expect(screen.getByRole('heading', {name: /404\s*Not Found/i})).toBeInTheDocument();
    expect(screen.getByText(/We could not find this page/i)).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'Back to main page'})).toHaveAttribute(
      'href',
      AppRoute.Main,
    );
  });
});
