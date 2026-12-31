import {render, screen} from '@testing-library/react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {CITY_LOCATIONS} from '../../const';
import {TEST_OFFER_PREVIEWS} from '../../test-utils/fixtures';
import type {UseYandexMapResult} from '../../hooks/use-yandex-map/use-yandex-map';
import OffersMap from './offers-map';

const mockUseYandexMap = vi.fn<() => UseYandexMapResult>();

vi.mock('../../hooks/use-yandex-map/use-yandex-map', () => ({
  useYandexMap: () => mockUseYandexMap(),
}));

describe('Component: OffersMap', () => {
  beforeEach(() => {
    mockUseYandexMap.mockReset();
  });

  it('renders map container without error note when status is ready', () => {
    mockUseYandexMap.mockReturnValue({status: 'ready', errorMessage: null});

    const {container} = render(
      <OffersMap city={CITY_LOCATIONS.Paris} offers={TEST_OFFER_PREVIEWS.slice(0, 2)} />,
    );

    expect(container.querySelector('.map')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('renders status message when map hook returns error state', () => {
    mockUseYandexMap.mockReturnValue({status: 'error', errorMessage: 'API key missing'});

    render(
      <OffersMap city={CITY_LOCATIONS.Paris} offers={TEST_OFFER_PREVIEWS.slice(0, 2)} />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('API key missing');
  });
});
