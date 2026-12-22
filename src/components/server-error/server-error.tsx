import '../../styles/pages/states.css';

interface ServerErrorProps {
  title?: string;
  message?: string;
  onRetry: () => void;
}

function ServerError({
  title = 'Server is unavailable',
  message = 'We could not load the data. Check your connection and try again in a minute.',
  onRetry,
}: ServerErrorProps) {
  return (
    <div className="empty" role="alert">
      <svg className="empty__image server-art" viewBox="0 0 160 160" aria-hidden="true">
        <circle className="server-art__bg" cx="80" cy="80" r="64" />
        <rect className="server-art__unit" x="44" y="48" width="72" height="24" rx="6" />
        <rect className="server-art__unit" x="44" y="80" width="72" height="24" rx="6" />
        <circle className="server-art__led" cx="56" cy="60" r="4" />
        <circle className="server-art__led server-art__led--error" cx="56" cy="92" r="4" />
        <path className="server-art__slot" d="M70 60h32M70 92h32" />
        <path className="server-art__cross" d="m98 112 16 16m0-16-16 16" />
      </svg>
      <h2 className="empty__title">{title}</h2>
      <p className="empty__text">{message}</p>
      <button className="button" type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export default ServerError;
