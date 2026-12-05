import type {ReactNode} from 'react';
import {Navigate} from 'react-router';
import {AppRoute, AuthorizationStatus} from '../../const';

interface PrivateRouteProps {
  authorizationStatus: AuthorizationStatus;
  children: ReactNode;
}

function PrivateRoute({authorizationStatus, children}: PrivateRouteProps) {
  return authorizationStatus === AuthorizationStatus.Auth ? (
    children
  ) : (
    <Navigate to={AppRoute.Login} replace />
  );
}

export default PrivateRoute;
