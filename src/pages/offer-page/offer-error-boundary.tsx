import {useEffect, useRef} from 'react';
import {isRouteErrorResponse, useRevalidator, useRouteError} from 'react-router';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import ServerError from '../../components/server-error/server-error';
import {PAGE_TITLE_PREFIX} from '../../const';
import {useOnlineStatus} from '../../hooks/use-online-status/use-online-status';
import NotFoundPage from '../not-found-page/not-found-page';
import {OfferRouteError} from './offer-loader';

const DEFAULT_ERROR_MESSAGE =
  'We could not load the data. Check your connection and try again in a minute.';

function getErrorMessage(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    if (typeof error.data === 'string' && error.data.trim().length > 0) {
      return error.data;
    }

    if (error.statusText.trim().length > 0) {
      return error.statusText;
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return DEFAULT_ERROR_MESSAGE;
}

function OfferErrorBoundary() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const isOnline = useOnlineStatus();
  const wasOfflineRef = useRef(!isOnline);
  const isNotFound =
    (isRouteErrorResponse(error) && error.status === 404) ||
    (error instanceof OfferRouteError && error.status === 404);

  useEffect(() => {
    if (!isNotFound && isOnline && wasOfflineRef.current && revalidator.state === 'idle') {
      void revalidator.revalidate();
    }
    wasOfflineRef.current = !isOnline;
  }, [isNotFound, isOnline, revalidator]);

  if (isNotFound) {
    return <NotFoundPage />;
  }

  return (
    <div className="page">
      <title>{`${PAGE_TITLE_PREFIX} - Error`}</title>
      <Header />
      <main className="page__main">
        <div className="container">
          <ServerError
            message={getErrorMessage(error)}
            onRetry={() => {
              void revalidator.revalidate();
            }}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default OfferErrorBoundary;
