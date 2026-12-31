import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {describe, expect, it} from 'vitest';
import {AppRoute} from '../../const';
import Footer from './footer';

describe('Component: Footer', () => {
  it('renders footer landmark, logo link to main page, and project caption', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'Six Cities - go to main page'})).toHaveAttribute(
      'href',
      AppRoute.Main,
    );
    expect(screen.getByText('Учебный проект')).toBeInTheDocument();
  });
});
