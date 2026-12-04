
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const emptyProfile = {
  phone: '',
  occupation: '',
  organization: '',
  preferredArea: '',
  budget: '',
  roomPreference: '',
  moveInDate: ''
};

const formatDate = (date) => {
  if (!date) return 'Not provided';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export default function CustomerDashboard() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const bookingSuccess = Boolean(location.state?.bookingSuccess);

  const savedProfile = { ...emptyProfile, ...(user.profile || {}) };

  const [profile, setProfile] = useState(savedProfile);
  const [originalProfile, setOriginalProfile] = useState(savedProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  // SYNC PROFILE WHEN DATABASE PROFILE LOADS
useEffect(() => {
  const updatedProfile = {
    ...emptyProfile,
    ...(user.profile || {})
  };

  setProfile(updatedProfile);
  setOriginalProfile(updatedProfile);
}, [user.profile]);

  // LOAD CUSTOMER BOOKINGS FROM POSTGRESQL
  useEffect(() => {
    const fetchBookings = async () => {
      const token = localStorage.getItem('hostelhub_token');

      if (!token) {
        setBookingsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE}/api/bookings/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load bookings.');
        }

        setBookings(data);
      } catch (error) {
        console.error('Booking loading error:', error);
        setMessage(error.message || 'Unable to load bookings.');
      } finally {
        setBookingsLoading(false);
      }
    };

    fetchBookings();
  }, [user.id]);

  // CUSTOMER: CANCEL BOOKING
  const requestCancellation = async (booking) => {
    if (
      !['Pending owner confirmation', 'Approved', 'Confirmed'].includes(
        booking.bookingStatus
      )
    ) {
      return;
    }

    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    const token = localStorage.getItem('hostelhub_token');

    try {
      const response = await fetch(
        `${API_BASE}/api/bookings/${booking.id}/cancel`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to cancel booking.');
      }

      setBookings((previous) =>
        previous.map((item) =>
          item.id === booking.id
            ? { ...item, bookingStatus: 'Cancelled' }
            : item
        )
      );

      setMessage('Booking cancelled successfully.');
    } catch (error) {
      setMessage(error.message || 'Unable to cancel booking.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProfile((previous) => ({ ...previous, [name]: value }));
  };

  const handleEdit = () => {
    setOriginalProfile({ ...profile });
    setMessage('');
    setIsEditing(true);
  };

  const handleCancel = () => {
    setProfile({ ...originalProfile });
    setIsEditing(false);
    setMessage('');
  };

  const handleSave = async (event) => {
  event.preventDefault();

  const result = await updateProfile(profile);

  if (result.success) {
    const savedProfile = {
      ...emptyProfile,
      ...(result.profile || profile)
    };

    setProfile(savedProfile);
    setOriginalProfile(savedProfile);
    setIsEditing(false);
    setMessage('Profile updated successfully!');
  } else {
    setMessage(result.message || 'Unable to save profile.');
  }
};

  const fields = [
    profile.phone,
    profile.occupation,
    profile.organization,
    profile.preferredArea,
    profile.budget,
    profile.roomPreference,
    profile.moveInDate
  ];

  const completedFields = fields.filter(
    (value) => String(value || '').trim() !== ''
  ).length;

  const completion = Math.round(
    (completedFields / fields.length) * 100
  );

  const profileFields = [
    {
      name: 'phone',
      label: 'Phone number',
      type: 'tel',
      placeholder: 'Enter contact number'
    },
    {
      name: 'occupation',
      label: 'Occupation',
      type: 'select',
      options: [
        ['Student', 'Student'],
        ['Working professional', 'Working professional'],
        ['Other', 'Other']
      ]
    },
    {
      name: 'organization',
      label: 'College / Company',
      type: 'text',
      placeholder: 'Enter college or company'
    },
    {
      name: 'preferredArea',
      label: 'Preferred location',
      type: 'text',
      placeholder: 'e.g. Madhapur, Hyderabad'
    },
    {
      name: 'budget',
      label: 'Monthly budget (₹)',
      type: 'number',
      placeholder: 'e.g. 8000'
    },
    {
      name: 'roomPreference',
      label: 'Room preference',
      type: 'select',
      options: [
        ['Single', 'Single sharing'],
        ['Double', 'Double sharing'],
        ['Triple', 'Triple sharing'],
        ['Four', 'Four sharing'],
        ['Any', 'Any sharing']
      ]
    },
    {
      name: 'moveInDate',
      label: 'Expected move-in date',
      type: 'date'
    }
  ];

  const statusColor = (status) => {
    if (['Confirmed', 'Approved'].includes(status)) return '#e7f5e9';
    if (status === 'Rejected' || status === 'Cancelled') return '#fff0ef';
    return '#fff5dc';
  };

  // FULL-SCREEN BOOKING SUCCESS PAGE
  if (bookingSuccess) {
    return (
      <div className="booking-success-page">
        <style>{`
          .booking-success-page {
            min-height:100vh;
            width:100%;
            display:flex;
            justify-content:center;
            align-items:center;
            background:#f5faf4;
            padding:24px;
            box-sizing:border-box;
            text-align:center;
          }

          .booking-success-content {
            width:100%;
            max-width:550px;
            background:white;
            border:1px solid #dcebdd;
            border-radius:22px;
            padding:55px 30px;
            box-shadow:0 12px 35px rgba(30,70,40,0.08);
          }

          .booking-success-smile {
            display:block;
            font-size:100px;
            line-height:1.3;
            margin-bottom:22px;
            animation:booking-success-bounce 1.5s ease-in-out infinite;
          }

          .booking-success-content h1 {
            color:#28623c;
            font-size:30px;
            margin:0 0 12px;
          }

          .booking-success-content p {
            color:#657267;
            font-size:15px;
            line-height:1.6;
            margin:0 0 28px;
          }

          .success-dashboard-btn {
            background:#34734b;
            color:white;
            border:0;
            border-radius:9px;
            padding:14px 25px;
            font-size:15px;
            font-weight:700;
            cursor:pointer;
          }

          @keyframes booking-success-bounce {
            0%,100% { transform:translateY(0) scale(1); }
            50% { transform:translateY(-12px) scale(1.08); }
          }
        `}</style>

        <main className="booking-success-content" role="status">
          <span className="booking-success-smile" aria-hidden="true">
            😊
          </span>

          <h1>Thank you for booking!</h1>

          <p>
            Your booking request has been submitted successfully.
            You can track your booking status from your dashboard.
          </p>

          <button
            className="success-dashboard-btn"
            onClick={() =>
              navigate('/customer-dashboard', { replace: true })
            }
          >
            Continue to Dashboard
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <style>{`
        .customer-layout {
          display:grid;
          grid-template-columns:280px 1fr;
          gap:25px;
          align-items:start;
        }

        .customer-profile-card,.customer-main-card {
          background:white;
          border:1px solid #e5ebe4;
          border-radius:14px;
          padding:24px;
        }

        .customer-profile-card {
          position:sticky;
          top:20px;
        }

        .customer-avatar {
          width:65px;
          height:65px;
          border-radius:50%;
          background:#e9f2e9;
          color:#34734b;
          display:grid;
          place-items:center;
          font-size:25px;
          font-weight:800;
          margin-bottom:15px;
        }

        .profile-progress {
          height:8px;
          background:#e8eee7;
          border-radius:20px;
          overflow:hidden;
          margin:10px 0;
        }

        .profile-progress div {
          height:100%;
          background:#34734b;
        }

        .profile-form-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:0 18px;
        }

        .profile-form label {
          display:block;
          font-size:13px;
          font-weight:600;
          margin:12px 0 7px;
        }

        .profile-form input,.profile-form select {
          width:100%;
          padding:12px;
          border:1px solid #dce5db;
          border-radius:8px;
          box-sizing:border-box;
          font:inherit;
        }

        .profile-form input:disabled,.profile-form select:disabled {
          background:#f5f7f4;
          color:#657067;
        }

        .profile-actions {
          display:flex;
          gap:12px;
          flex-wrap:wrap;
          margin-top:22px;
        }

        .profile-actions button,.edit-profile-btn {
          padding:12px 20px;
          border-radius:8px;
          font-weight:700;
          cursor:pointer;
        }

        .profile-save,.edit-profile-btn {
          background:#34734b;
          color:white;
          border:1px solid #34734b;
        }

        .profile-cancel {
          background:white;
          border:1px solid #cbd5cb;
          color:#425047;
        }

        .profile-message {
          color:#34734b;
          font-size:13px;
        }

        .profile-view-value {
          padding:12px;
          border:1px solid #e5ebe4;
          border-radius:8px;
          background:#f8faf7;
          min-height:20px;
          color:#465349;
          overflow-wrap:anywhere;
        }

        .customer-booking {
          border:1px solid #e5ebe4;
          border-radius:11px;
          padding:17px;
          margin-top:14px;
        }

        .customer-booking h3 {
          margin:0 0 8px;
        }

        .customer-booking-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:8px 18px;
          font-size:13px;
          margin:13px 0;
        }

        .customer-booking-status {
          display:inline-block;
          padding:6px 11px;
          border-radius:20px;
          font-size:12px;
          font-weight:700;
        }

        .cancel-booking-btn {
          background:#fff0ef;
          color:#a6322a;
          border:1px solid #e5bcbc;
          padding:10px 14px;
          border-radius:7px;
          cursor:pointer;
          font-weight:700;
        }

        .delete-booking-btn {
          background:#a83232;
          color:white;
          border:1px solid #a83232;
          padding:10px 14px;
          border-radius:7px;
          cursor:pointer;
          font-weight:700;
          margin-top:12px;
        }

        .delete-booking-btn:hover {
          background:#842525;
        }

        .booking-muted {
          font-size:12px;
          color:#788278;
          line-height:1.5;
        }

        @media(max-width:750px) {
          .customer-layout,.profile-form-grid,.customer-booking-grid {
            grid-template-columns:1fr;
          }

          .customer-profile-card {
            position:static;
          }
        }
      `}</style>

      <div className="dashboard-header">
        <div>
          <span className="dashboard-label">CUSTOMER PORTAL</span>
          <h1>Hello, {user.name}!</h1>
          <p>Manage your profile, bookings and preferred hostel.</p>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="customer-layout">
        <aside className="customer-profile-card">
          <div className="customer-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <h2>{user.name}</h2>
          <p>{user.email}</p>

          <h3>Profile completion</h3>

          <div className="profile-progress">
            <div style={{ width: `${completion}%` }} />
          </div>

          <strong>{completion}% completed</strong>

          <p style={{ fontSize:12, color:'#788278' }}>
            Complete your details so hostel owners can understand
            your accommodation requirements.
          </p>

          <hr />
          <Link to="/hostels">Explore hostels →</Link>
        </aside>

        <div>
          <section className="customer-main-card">
            <div style={{
              display:'flex',
              justifyContent:'space-between',
              alignItems:'center',
              gap:12,
              flexWrap:'wrap'
            }}>
              <div>
                <h2>My profile</h2>
                <p>Manage your personal details and hostel preferences.</p>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  className="edit-profile-btn"
                  onClick={handleEdit}
                >
                  ✎ Edit Profile
                </button>
              )}
            </div>

            <form className="profile-form" onSubmit={handleSave}>
              <div className="profile-form-grid">
                <div>
                  <label>Full name</label>
                  <input value={user.name} disabled />
                </div>

                <div>
                  <label>Email address</label>
                  <input value={user.email} disabled />
                </div>

                {profileFields.map((field) => (
                  <div key={field.name}>
                    <label>{field.label}</label>

                    {field.type === 'select' ? (
                      <select
                        name={field.name}
                        value={profile[field.name]}
                        onChange={handleChange}
                        disabled={!isEditing}
                      >
                        <option value="">
                          Select {field.label.toLowerCase()}
                        </option>

                        {field.options.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    ) : isEditing ? (
                      <input
                        type={field.type}
                        name={field.name}
                        value={profile[field.name]}
                        onChange={handleChange}
                        placeholder={field.placeholder || ''}
                        min={field.type === 'number' ? '0' : undefined}
                      />
                    ) : (
                      <div className="profile-view-value">
                        {profile[field.name] || 'Not provided'}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {message && (
                <p className="profile-message" role="status">
                  {message}
                </p>
              )}

              {isEditing && (
                <div className="profile-actions">
                  <button type="submit" className="profile-save">
                    Save Changes
                  </button>

                  <button
                    type="button"
                    className="profile-cancel"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </section>

          <section className="customer-main-card" style={{ marginTop:22 }}>
            <div className="section-head">
              <div>
                <label className="eyebrow">BOOKING HISTORY</label>
                <h2>My bookings ({bookings.length})</h2>
              </div>

              <Link to="/hostels">Find a hostel</Link>
            </div>

            {bookingsLoading ? (
              <p>Loading your bookings...</p>
            ) : bookings.length === 0 ? (
              <p>
                You haven't made any bookings yet.
                Explore hostels to book a room.
              </p>
            ) : (
              [...bookings]
                .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((booking) => (
                  <article className="customer-booking" key={booking.id}>
                    <h3>{booking.hostelName}</h3>

                    <span
                      className="customer-booking-status"
                      style={{
                        background:statusColor(booking.bookingStatus)
                      }}
                    >
                      {booking.bookingStatus}
                    </span>

                    <div className="customer-booking-grid">
                      <span>
                        <strong>Room:</strong> {booking.roomType} Sharing
                      </span>

                      <span>
                        <strong>Joining date:</strong> {formatDate(booking.joiningDate)}
                      </span>

                      <span>
                        <strong>Monthly rent:</strong> ₹{Number(booking.monthlyPrice).toLocaleString('en-IN')}
                      </span>

                      <span>
                        <strong>Advance:</strong> ₹{booking.advanceAmount}
                      </span>

                      <span>
                        <strong>Payment:</strong> {booking.paymentStatus}
                      </span>

                      <span>
                        <strong>Booked on:</strong> {formatDate(booking.createdAt?.slice(0,10))}
                      </span>
                    </div>

                    {booking.bookingStatus === 'Cancelled' && (
                      <p className="booking-muted">
                        This booking has been cancelled. No real payment or refund was processed.
                      </p>
                    )}

                    {booking.bookingStatus === 'Rejected' && (
                      <p className="booking-muted">
                        The owner rejected this booking request.
                      </p>
                    )}

                    {['Confirmed', 'Approved'].includes(booking.bookingStatus) && (
                      <p className="booking-muted">
                        Your booking is confirmed.
                        Please coordinate your arrival with the hostel owner.
                      </p>
                    )}

                    {[
                      'Pending owner confirmation',
                      'Approved',
                      'Confirmed'
                    ].includes(booking.bookingStatus) && (
                      <button
                        className="cancel-booking-btn"
                        onClick={() => requestCancellation(booking)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </article>
                ))
            )}

            <p className="booking-muted">
              Booking details are loaded from the HostelHub database. This is a demo payment system; no real payment or refund is processed.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
