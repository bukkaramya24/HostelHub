
import { useState } from 'react';
import {
  Link,
  useNavigate,
  useSearchParams
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(
    searchParams.get('role') === 'owner'
      ? 'owner'
      : 'customer'
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await login(
      email.trim(),
      password,
      role
    );

    if (!result.success) {
      setError(result.message);
      return;
    }

    if (result.user.role === 'owner') {
      navigate('/owner');
      return;
    }

    const nextPage = searchParams.get('next');

    if (
      nextPage &&
      nextPage.startsWith('/') &&
      !nextPage.startsWith('//')
    ) {
      navigate(nextPage);
    } else {
      navigate('/customer-dashboard');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-heading">
          <h1>Welcome back!</h1>
          <p>Login to continue with HostelHub.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label>Login as</label>

          <div className="role-options">
            <button
              type="button"
              className={
                role === 'customer' ? 'role-active' : ''
              }
              onClick={() => setRole('customer')}
            >
              Customer
            </button>

            <button
              type="button"
              className={
                role === 'owner' ? 'role-active' : ''
              }
              onClick={() => setRole('owner')}
            >
              Hostel Owner
            </button>
          </div>

          <label htmlFor="email">
            Email address
          </label>

          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="auth-error">{error}</p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register">Create account</Link>
        </p>

        <p className="auth-footer">
          <Link to="/">← Back to homepage</Link>
        </p>

      </div>
    </div>
  );
}
