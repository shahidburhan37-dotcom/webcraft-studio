import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="container notfound">
      <span className="mono muted">[ ERROR / 404 ]</span>
      <h1>404</h1>
      <p className="muted" style={{ maxWidth: '30rem' }}>
        This route does not exist in the system. Return to base and try again.
      </p>
      <Link to="/" className="btn btn-signal" data-cursor="hover">
        ← Return home
      </Link>
    </section>
  );
}
