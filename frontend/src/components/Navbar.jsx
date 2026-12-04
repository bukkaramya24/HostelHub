
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="nav">
      <Link className="logo" to="/">
        Hostel<span>Hub</span>
      </Link>

      <nav>
        {!user && (
          <>
            <a href="/#about">About</a>
            <a href="/#how">How it works</a>
            <Link className="login" to="/login">
              Log in
            </Link>
          </>
        )}

        {user?.role === 'customer' && (
          <>
            <NavLink to="/hostels">Explore Hostels</NavLink>
            <NavLink to="/customer-dashboard">My Dashboard</NavLink>
            <button className="login" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}

        {user?.role === 'owner' && (
          <>
            <NavLink to="/owner" end>Owner Dashboard</NavLink>
            <NavLink to="/owner/add-hostel">Add Hostel</NavLink>
            <button className="login" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
