import {Activity} from 'react';
import {Outlet, useLocation} from 'react-router';
import {AppRoute} from '../../const';
import MainPage from '../../pages/main-page/main-page';

const MAIN_PATH: string = AppRoute.Main;

function AppLayout() {
  const {pathname} = useLocation();
  const isMainRoute = pathname === MAIN_PATH;

  return (
    <>
      <Activity mode={isMainRoute ? 'visible' : 'hidden'}>
        <MainPage isVisible={isMainRoute} />
      </Activity>
      {!isMainRoute && <Outlet />}
    </>
  );
}

export default AppLayout;
