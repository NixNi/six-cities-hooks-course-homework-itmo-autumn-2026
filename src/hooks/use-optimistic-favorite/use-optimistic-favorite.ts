import {useCallback, useState} from 'react';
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
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return 'Could not update favorites. Please try again.';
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

    const nextValue = !displayedFavorite;
    setError(null);
    setOptimisticState({base: isFavorite, value: nextValue});
    setIsPending(true);

    void dispatch(toggleFavoriteAction({offerId, isFavorite: nextValue}))
      .unwrap()
      .then(() => {
        setOptimisticState(null);
      })
      .catch((caughtError: unknown) => {
        const message = getErrorMessage(caughtError);
        setOptimisticState(null);
        setError(message);
        dispatch(setFavoriteError(message));
      })
      .finally(() => {
        setIsPending(false);
      });
  }, [authorizationStatus, dispatch, displayedFavorite, isFavorite, navigate, offerId]);

  return {
    isFavorite: displayedFavorite,
    isPending,
    error,
    toggleFavorite,
    clearError,
  };
}
