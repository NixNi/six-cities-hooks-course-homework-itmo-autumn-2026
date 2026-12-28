import {startTransition, useCallback, useEffect, useOptimistic, useRef, useState} from 'react';
import {useNavigate} from 'react-router';
import {AppRoute, AuthorizationStatus} from '../../const';
import {toggleFavoriteAction} from '../../store/api-actions';
import {setFavoriteError} from '../../store/favorites-slice';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {selectAuthorizationStatus} from '../../store/selectors';

export interface UseOptimisticFavoriteResult {
  isFavorite: boolean;
  isPending: boolean;
  error: string | null;
  toggleFavorite: () => void;
  clearError: () => void;
}

function getErrorMessage(error: unknown): string {
  return typeof error === 'string' && error.trim().length > 0
    ? error
    : 'Could not update favorites. Please try again.';
}

export function useOptimisticFavorite(
  offerId: string,
  isFavorite: boolean,
): UseOptimisticFavoriteResult {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const [optimisticFavorite, setOptimisticFavorite] = useOptimistic(isFavorite);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inFlightRef = useRef(false);
  const desiredRef = useRef<boolean | null>(null);
  const currentValueRef = useRef(isFavorite);
  const queuePromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (!inFlightRef.current) {
      currentValueRef.current = isFavorite;
    }
  }, [isFavorite]);

  const clearError = useCallback(() => {
    setError(null);
    dispatch(setFavoriteError(null));
  }, [dispatch]);

  const toggleFavorite = useCallback(() => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      void navigate(AppRoute.Login);
      return;
    }

    const baseValue = desiredRef.current ?? currentValueRef.current;
    const nextValue = !baseValue;

    setError(null);
    desiredRef.current = nextValue;

    if (!inFlightRef.current) {
      inFlightRef.current = true;
      setIsPending(true);

      const processQueue = async (): Promise<void> => {
        try {
          while (desiredRef.current !== null) {
            const target = desiredRef.current;
            await dispatch(toggleFavoriteAction({offerId, isFavorite: target})).unwrap();
            currentValueRef.current = target;

            if (desiredRef.current === target) {
              desiredRef.current = null;
            }
          }
        } catch (caughtError) {
          const message = getErrorMessage(caughtError);
          desiredRef.current = null;
          setError(message);
          dispatch(setFavoriteError(message));
        } finally {
          inFlightRef.current = false;
          queuePromiseRef.current = null;
          setIsPending(false);
        }
      };

      queuePromiseRef.current = processQueue();
    }

    const activeQueue = queuePromiseRef.current;

    startTransition(async () => {
      setOptimisticFavorite(nextValue);
      if (activeQueue) {
        await activeQueue;
      }
    });
  }, [authorizationStatus, dispatch, navigate, offerId, setOptimisticFavorite]);

  return {
    isFavorite: optimisticFavorite,
    isPending,
    error,
    toggleFavorite,
    clearError,
  };
}
