
import {
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Home from '../pages/Home.jsx';
import Explore from '../pages/Explore.jsx';
import Details from '../pages/Details.jsx';
import Booking from '../pages/Booking.jsx';

import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';

import CustomerDashboard from '../pages/CustomerDashboard.jsx';
import OwnerDashboard from '../pages/OwnerDashboard.jsx';
import AddHostel from '../pages/AddHostel.jsx';
import EditHostel from '../pages/EditHostel.jsx';

import ProtectedRoute from '../components/ProtectedRoute.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function DashboardRedirect() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={user.role === 'owner' ? '/owner' : '/customer-dashboard'}
      replace
    />
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/hostels" element={<Explore />} />
      <Route path="/hostels/:id" element={<Details />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<DashboardRedirect />} />

      <Route element={<ProtectedRoute allowedRole="customer" />}>
        <Route
          path="/customer-dashboard"
          element={<CustomerDashboard />}
        />

        <Route
          path="/hostels/:id/book"
          element={<Booking />}
        />
      </Route>

      <Route element={<ProtectedRoute allowedRole="owner" />}>
        <Route path="/owner" element={<OwnerDashboard />} />

        <Route
          path="/owner/add-hostel"
          element={<AddHostel />}
        />

        <Route
          path="/owner/edit-hostel/:id"
          element={<EditHostel />}
        />
      </Route>

      <Route
        path="/owner-old"
        element={<Navigate to="/owner" replace />}
      />

      <Route
        path="*"
        element={
          <section className="section">
            <h1>Page not found</h1>
          </section>
        }
      />
    </Routes>
  );
}
