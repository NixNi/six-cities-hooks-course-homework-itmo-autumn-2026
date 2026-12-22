import {useCallback, useEffect, useRef, useState} from 'react';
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

interface OptimisticOverride {
  base: boolean;
  value: boolean;
}

function getErrorMessage(error: unknown): string {
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return error instanceof Error && error.message.trim().length > 0
    ? error.message
    : 'Could not update favorites. Please try again.';
}

export function useOptimisticFavorite(
  offerId: string,
  isFavorite: boolean,
): UseOptimisticFavoriteResult {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const [optimisticState, setOptimisticState] = useState<OptimisticOverride | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inFlightRef = useRef(false);
  const desiredRef = useRef<boolean | null>(null);
  const currentValueRef = useRef(isFavorite);

  useEffect(() => {
    if (!inFlightRef.current) {
      currentValueRef.current = isFavorite;
    }
  }, [isFavorite]);

  const displayedFavorite =
    optimisticState?.base === isFavorite ? optimisticState.value : isFavorite;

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
    setOptimisticState({base: isFavorite, value: nextValue});

    if (inFlightRef.current) {
      return;
    }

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
        setOptimisticState(null);
      } catch (caughtError) {
        const message = getErrorMessage(caughtError);
        desiredRef.current = null;
        setOptimisticState(null);
        setError(message);
        dispatch(setFavoriteError(message));
      } finally {
        inFlightRef.current = false;
        setIsPending(false);
      }
    };

    void processQueue();
  }, [authorizationStatus, dispatch, isFavorite, navigate, offerId]);

  return {
    isFavorite: displayedFavorite,
    isPending,
    error,
    toggleFavorite,
    clearError,
  };
}
