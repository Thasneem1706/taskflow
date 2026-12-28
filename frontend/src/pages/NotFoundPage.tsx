import { Link } from 'react-router-dom';

export function NotFoundPage({
  title = 'Page not found',
  message = 'The address may be mistyped, or the page has moved.',
  to = '/',
  linkLabel = 'Go to dashboard',
}) {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted">{message}</p>
      <Link to={to} className="btn btn-primary mt-6">
        {linkLabel}
      </Link>
    </div>
  );
}
