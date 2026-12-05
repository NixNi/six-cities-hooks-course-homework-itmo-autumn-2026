import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {MOCK_OFFER_PREVIEWS} from '../../mocks/offers';
import App from './app';

describe('Component: App', () => {
  it('renders MainPage with offers and sets document title', () => {
    render(
      <MemoryRouter>
        <App offers={MOCK_OFFER_PREVIEWS} />
      </MemoryRouter>,
    );

    expect(document.title).toBe('Six Cities - Paris');
    expect(screen.getByText('4 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getByText(MOCK_OFFER_PREVIEWS[0].title)).toBeInTheDocument();
  });
});
