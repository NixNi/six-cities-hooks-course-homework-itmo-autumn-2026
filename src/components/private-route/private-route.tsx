import type {ReactNode} from 'react';
import {Navigate} from 'react-router';
import {AppRoute, AuthorizationStatus} from '../../const';
import {useAppSelector} from '../../store/hooks';
import {selectAuthorizationStatus} from '../../store/selectors';
import Spinner from '../spinner/spinner';

interface PrivateRouteProps {
  authorizationStatus?: AuthorizationStatus;
  children: ReactNode;
}

function PrivateRoute({authorizationStatus, children}: PrivateRouteProps) {
  const storeStatus = useAppSelector(selectAuthorizationStatus);
  const currentStatus = authorizationStatus ?? storeStatus;

  if (currentStatus === AuthorizationStatus.Unknown) {
    return (
      <main className="page__main">
        <div className="container">
          <Spinner text="Checking authorization..." />
        </div>
      </main>
    );
  }

  return currentStatus === AuthorizationStatus.Auth ? (
    children
  ) : (
    <Navigate to={AppRoute.Login} replace />
  );
}

export default PrivateRoute;
