import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {Provider} from 'react-redux';
import {MemoryRouter, Route, Routes} from 'react-router';
import {beforeEach, describe, expect, it} from 'vitest';
import {APIRoute, AUTH_TOKEN_KEY, AppRoute, AuthorizationStatus, RequestStatus} from '../../const';
import {createAppStore} from '../../store';
import {TEST_OFFER_PREVIEWS, TEST_USER} from '../../test-utils/fixtures';
import LoginPage from './login-page';

describe('Page: LoginPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates password requires at least one letter and one digit', async () => {
    const user = userEvent.setup();
    const store = createAppStore();

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[AppRoute.Login]}>
          <LoginPage city="Amsterdam" />
        </MemoryRouter>
      </Provider>,
    );

    await user.type(screen.getByLabelText('E-mail'), 'test-user@example.com');
    await user.type(screen.getByLabelText('Password'), 'onlyletters');
    await user.click(screen.getByRole('button', {name: 'Sign in'}));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must contain at least one letter and one digit.',
    );
  });

  it('submits valid credentials, saves token, and redirects to MainPage', async () => {
    const user = userEvent.setup();
    const api = axios.create();
    const mockApi = new MockAdapter(api);
    mockApi.onPost(APIRoute.Login).reply(201, TEST_USER);
    mockApi.onGet(APIRoute.Offers).reply(200, TEST_OFFER_PREVIEWS);

    const store = createAppStore(
      {
        user: {
          authorizationStatus: AuthorizationStatus.NoAuth,
          user: null,
          loginStatus: RequestStatus.Idle,
          loginError: null,
        },
      },
      api,
    );

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[AppRoute.Login]}>
          <Routes>
            <Route path={AppRoute.Login} element={<LoginPage city="Paris" />} />
            <Route path={AppRoute.Main} element={<div>Main destination</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    await user.type(screen.getByLabelText('E-mail'), TEST_USER.email);
    await user.type(screen.getByLabelText('Password'), 'pass1');
    await user.click(screen.getByRole('button', {name: 'Sign in'}));

    expect(await screen.findByText('Main destination')).toBeInTheDocument();
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBe(TEST_USER.token);
  });

  it('changes city in Redux when clicking the city quick link', async () => {
    const user = userEvent.setup();
    const store = createAppStore();

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[AppRoute.Login]}>
          <Routes>
            <Route path={AppRoute.Login} element={<LoginPage city="Hamburg" />} />
            <Route path={AppRoute.Main} element={<div>Main destination</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    await user.click(screen.getByRole('link', {name: /Hamburg/}));

    expect(store.getState().offers.city).toBe('Hamburg');
  });
});
