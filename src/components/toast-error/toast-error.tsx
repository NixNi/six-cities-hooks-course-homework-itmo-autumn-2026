import {useEffect} from 'react';
import {clearFavoriteError} from '../../store/favorites-slice';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {selectFavoriteToastError} from '../../store/selectors';

const TOAST_TIMEOUT_MS = 4000;

function ToastError() {
  const dispatch = useAppDispatch();
  const errorMessage = useAppSelector(selectFavoriteToastError);

  useEffect(() => {
    if (!errorMessage) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      dispatch(clearFavoriteError());
    }, TOAST_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [dispatch, errorMessage]);

  if (!errorMessage) {
    return null;
  }

  return (
    <div className="toast-region" aria-live="polite">
      <div className="toast toast--error" role="alert">
        <svg className="toast__icon" aria-hidden="true">
          <use href="#icon-alert" />
        </svg>
        <p className="toast__text">{errorMessage}</p>
        <button
          className="toast__close"
          type="button"
          onClick={() => {
            dispatch(clearFavoriteError());
          }}
        >
          <svg aria-hidden="true">
            <use href="#icon-close" />
          </svg>
          <span className="visually-hidden">Close</span>
        </button>
      </div>
    </div>
  );
}

export default ToastError;
