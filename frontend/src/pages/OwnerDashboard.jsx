import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import { useHostels } from '../context/HostelContext.jsx';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export default function OwnerDashboard() {
  const { user, logout } = useAuth();
  const { getOwnerHostels, deleteHostel } = useHostels();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingError, setBookingError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const myHostels = getOwnerHostels(user.id);

  const totalBeds = myHostels.reduce(
    (total, hostel) => total + Number(hostel.beds || 0),
    0
  );

  const totalRooms = myHostels.reduce(
    (total, hostel) => total + (hostel.rooms?.length || 0),
    0
  );

  // Load booking requests belonging to this owner from PostgreSQL.
  const fetchBookings = async () => {
    const token = localStorage.getItem('hostelhub_token');

    if (!token) {
      setBookingError('Your session has expired. Please log in again.');
      setBookingsLoading(false);
      return;
    }

    try {
      setBookingsLoading(true);
      setBookingError('');

      const response = await fetch(`${API_BASE}/api/bookings/owner`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load customer bookings.');
      }

      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Owner bookings loading error:', error);
      setBookingError(error.message || 'Unable to load customer bookings.');
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user.id]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this complete hostel listing?'
    );

    if (!confirmed) return;

    try {
      await deleteHostel(id, user.id);
    } catch (error) {
      window.alert(error.message || 'Unable to delete this hostel.');
    }
  };

  // Owner approves or rejects a booking through the backend.
  const updateBooking = async (bookingId, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} this booking?`
    );

    if (!confirmed) return;

    const token = localStorage.getItem('hostelhub_token');
    if (!token) {
      setBookingError('Your session has expired. Please log in again.');
      return;
    }

    try {
      setActionLoading(bookingId);
      setBookingError('');

      const response = await fetch(
        `${API_BASE}/api/bookings/${bookingId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ booking_status: status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to update booking.');
      }

      await fetchBookings();
    } catch (error) {
      console.error('Booking status update error:', error);
      setBookingError(error.message || 'Unable to update booking.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not provided';

    const dateOnly = String(date).slice(0, 10);

    return new Date(`${dateOnly}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="dashboard-page owner-dashboard">
      <style>{`
        .owner-dashboard { max-width: 1250px; margin: auto; }
        .owner-profile-banner {
          display:flex; align-items:center; justify-content:space-between;
          gap:20px; padding:28px; border-radius:16px;
          background:linear-gradient(120deg,#205c3b,#43875a);
          color:white; margin:25px 0; box-shadow:0 8px 24px rgba(32,92,59,.15);
        }
        .owner-profile-left { display:flex; align-items:center; gap:20px; min-width:0; }
        .owner-avatar {
          width:76px; height:76px; flex-shrink:0; border-radius:50%;
          display:grid; place-items:center; background:rgba(255,255,255,.2);
          border:2px solid rgba(255,255,255,.65); font-size:32px; font-weight:800;
        }
        .owner-profile-info h2 { color:white; margin:0 0 8px; font-size:25px; }
        .owner-profile-info p { color:#e6f2e8; margin:5px 0; font-size:14px; overflow-wrap:anywhere; }
        .owner-account-tag {
          display:inline-block; margin-top:8px; padding:6px 12px;
          border-radius:20px; background:rgba(255,255,255,.17);
          color:white; font-size:12px; font-weight:700;
        }
        .owner-logout {
          border:1px solid white; color:white; background:transparent;
          border-radius:8px; padding:11px 18px; font-weight:700;
          cursor:pointer; flex-shrink:0;
        }
        .owner-logout:hover { background:white; color:#245c39; }
        .owner-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; margin:24px 0 35px; }
        .owner-stat-card {
          background:white; border:1px solid #e5ebe4; border-radius:12px;
          padding:22px; box-shadow:0 3px 12px rgba(0,0,0,.03);
        }
        .owner-stat-card p { color:#68766b; margin:0; }
        .owner-stat-card h2 { font-size:30px; margin:10px 0 0; color:#34734b; }
        .owner-shortcuts { display:grid; grid-template-columns:repeat(2,1fr); gap:18px; margin-bottom:35px; }
        .owner-shortcut { background:white; border:1px solid #e5ebe4; border-radius:12px; padding:22px; }
        .owner-shortcut h3 { margin-top:0; }
        .owner-shortcut p { color:#788278; font-size:14px; }
        .owner-shortcut a { color:#34734b; font-weight:700; text-decoration:none; }
        .owner-listing { background:white; border:1px solid #e5ebe4; border-radius:13px; overflow:hidden; }
        .owner-listing img { width:100%; height:190px; object-fit:cover; }
        .owner-listing-body { padding:18px; }
        .owner-room-row { display:flex; justify-content:space-between; gap:8px; padding:9px 0; border-bottom:1px solid #edf0eb; font-size:13px; }
        .owner-actions { display:flex; gap:8px; flex-wrap:wrap; margin-top:16px; }
        .owner-actions a,.owner-actions button {
          display:inline-flex; align-items:center; justify-content:center;
          border-radius:7px; padding:10px 12px; font-weight:600;
          font-size:12px; cursor:pointer; text-decoration:none;
        }
        .owner-edit { background:#34734b; color:white; border:1px solid #34734b; }
        .owner-view { background:white; color:#34734b; border:1px solid #34734b; }
        .owner-delete { background:#fff1f1; color:#b52e2e; border:1px solid #e5bcbc; }
        .owner-empty { padding:35px; background:white; border:1px dashed #cbd8ca; border-radius:12px; text-align:center; }
        .booking-list { display:grid; gap:14px; }
        .booking-card { background:white; border:1px solid #e5ebe4; border-radius:12px; padding:18px; }
        .booking-card h3 { margin:0 0 8px; }
        .booking-meta { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px 18px; margin:14px 0; font-size:13px; }
        .booking-status { display:inline-block; padding:5px 10px; border-radius:20px; background:#fff4d8; color:#805b0c; font-size:12px; font-weight:700; }
        .booking-actions { display:flex; flex-wrap:wrap; gap:9px; margin-top:14px; }
        .booking-actions button { border:0; border-radius:7px; padding:9px 13px; cursor:pointer; font-weight:700; }
        .booking-confirm { background:#34734b; color:white; }
        .booking-reject { background:#fff0ef; color:#a6322a; }
        .booking-note { color:#788278; font-size:12px; line-height:1.5; }
        .booking-error { color:#a6322a; background:#fff0ef; padding:12px; border-radius:8px; }
        .booking-actions button:disabled { opacity:.6; cursor:not-allowed; }
        @media(max-width:700px) {
          .owner-profile-banner { align-items:flex-start; flex-direction:column; }
          .owner-stats,.owner-shortcuts { grid-template-columns:1fr; }
          .owner-profile-left { align-items:flex-start; }
          .owner-avatar { width:58px; height:58px; font-size:24px; }
          .booking-meta { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="dashboard-header">
        <div>
          <span className="dashboard-label">HOSTEL OWNER PORTAL</span>
          <h1>Owner Dashboard</h1>
          <p>Manage your properties and grow your hostel business.</p>
        </div>
      </div>

      <section className="owner-profile-banner">
        <div className="owner-profile-left">
          <div className="owner-avatar">{user.name?.charAt(0).toUpperCase()}</div>
          <div className="owner-profile-info">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <span className="owner-account-tag">✓ Verified account type: Hostel Owner</span>
          </div>
        </div>
        <button className="owner-logout" onClick={handleLogout}>Logout</button>
      </section>

      <div className="owner-stats">
        <div className="owner-stat-card"><p>Total hostels</p><h2>{myHostels.length}</h2></div>
        <div className="owner-stat-card"><p>Available beds</p><h2>{totalBeds}</h2></div>
        <div className="owner-stat-card"><p>Room types</p><h2>{totalRooms}</h2></div>
      </div>

      <div className="owner-shortcuts">
        <div className="owner-shortcut">
          <h3>+ Add a hostel</h3>
          <p>Publish a new hostel with photos, room options and prices.</p>
          <Link to="/owner/add-hostel">Add New Hostel →</Link>
        </div>
        <div className="owner-shortcut">
          <h3>Customer listings</h3>
          <p>See how your published properties appear to customers.</p>
          <Link to="/hostels">View public listings →</Link>
        </div>
      </div>

      <section className="section">
        <div className="section-head">
          <div>
            <label className="eyebrow">BOOKING MANAGEMENT</label>
            <h2>Customer bookings ({bookings.length})</h2>
          </div>
          <button type="button" onClick={fetchBookings} disabled={bookingsLoading}>
            {bookingsLoading ? 'Loading...' : 'Refresh bookings'}
          </button>
        </div>

        {bookingError && <p className="booking-error">{bookingError}</p>}

        {bookingsLoading ? (
          <div className="owner-empty">
            <p>Loading customer bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="owner-empty">
            <h3>No bookings yet</h3>
            <p>Customer booking requests for your hostels will appear here.</p>
          </div>
        ) : (
          <div className="booking-list">
            {bookings.map((booking) => (
              <article className="booking-card" key={booking.id}>
                <h3>{booking.customerName}</h3>
                <p className="booking-note">
                  {booking.customerEmail}
                  {booking.customerPhone ? ` · ${booking.customerPhone}` : ''}
                </p>

                <div className="booking-meta">
                  <span><strong>Hostel:</strong> {booking.hostelName}</span>
                  <span><strong>Room:</strong> {booking.roomType} Sharing</span>
                  <span><strong>Joining date:</strong> {formatDate(booking.joiningDate)}</span>
                  <span><strong>Monthly rent:</strong> ₹{Number(booking.monthlyPrice).toLocaleString('en-IN')}</span>
                  <span><strong>Advance:</strong> ₹{Number(booking.advanceAmount).toLocaleString('en-IN')}</span>
                  <span><strong>Payment:</strong> {booking.paymentStatus}</span>
                </div>

                <p>
                  <span className="booking-status">{booking.bookingStatus}</span>
                </p>

                {booking.bookingStatus === 'Pending owner confirmation' && (
                  <div className="booking-actions">
                    <button
                      className="booking-confirm"
                      disabled={actionLoading === booking.id}
                      onClick={() => updateBooking(booking.id, 'Approved')}
                    >
                      {actionLoading === booking.id ? 'Processing...' : 'Approve booking'}
                    </button>
                    <button
                      className="booking-reject"
                      disabled={actionLoading === booking.id}
                      onClick={() => updateBooking(booking.id, 'Rejected')}
                    >
                      Reject booking
                    </button>
                  </div>
                )}

                {booking.bookingStatus === 'Approved' && (
                  <p className="booking-note">
                    This booking has been approved. The customer can view the updated status in their dashboard.
                  </p>
                )}

                {booking.bookingStatus === 'Rejected' && (
                  <p className="booking-note">
                    This booking was rejected. The available bed has been returned to your listing.
                  </p>
                )}

                <p className="booking-note">
                  Demo booking record only. No real payment or refund is processed.
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <label className="eyebrow">PROPERTY MANAGEMENT</label>
            <h2>My hostel listings</h2>
          </div>
          <Link to="/owner/add-hostel">+ Add hostel</Link>
        </div>

        {myHostels.length === 0 ? (
          <div className="owner-empty">
            <h3>No hostels added yet</h3>
            <p>Create your first hostel listing to get started.</p>
            <Link to="/owner/add-hostel">Add your first hostel →</Link>
          </div>
        ) : (
          <div className="grid">
            {myHostels.map((hostel) => (
              <article className="owner-listing" key={hostel.id}>
                <img src={hostel.image} alt={hostel.name} />
                <div className="owner-listing-body">
                  <h3>{hostel.name}</h3>
                  <p>{hostel.area}</p>
                  <p>
                    Starting from ₹{Number(hostel.price).toLocaleString('en-IN')}/month
                  </p>
                  <h4>Room availability</h4>
                  {(hostel.rooms || []).map((room, index) => (
                    <div className="owner-room-row" key={`${room[0]}-${index}`}>
                      <span>{room[0]} sharing</span>
                      <span>₹{Number(room[1]).toLocaleString('en-IN')}</span>
                      <strong>{Number(room[2]) === 0 ? 'Fully occupied' : `${room[2]} beds`}</strong>
                    </div>
                  ))}
                  <div className="owner-actions">
                    <Link className="owner-edit" to={`/owner/edit-hostel/${hostel.id}`}>
                      Edit / Manage rooms
                    </Link>
                    <Link className="owner-view" to={`/hostels/${hostel.id}`}>
                      View listing
                    </Link>
                    <button className="owner-delete" type="button" onClick={() => handleDelete(hostel.id)}>
                      Delete hostel
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
