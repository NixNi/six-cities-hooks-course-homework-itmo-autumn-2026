import {useOnlineStatus} from '../../hooks/use-online-status/use-online-status';

function OfflineBar() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div className="offline-bar" role="status">
      <svg className="offline-bar__icon" aria-hidden="true">
        <use href="#icon-alert" />
      </svg>
      <span>No connection. Some actions are unavailable.</span>
    </div>
  );
}

export default OfflineBar;
