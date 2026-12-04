
import { useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import { useHostels } from '../context/HostelContext.jsx';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export default function Booking() {
  const { id } = useParams();
  const [params] = useSearchParams();

  const { user } = useAuth();
  const { hostels, loadingHostels } = useHostels();

  const navigate = useNavigate();

  const hostel = hostels.find(
    (item) => String(item.id) === String(id)
  );

  const roomType = params.get('room');

  const room = hostel?.rooms?.find(
    (item) => item[0] === roomType
  );

  const [joiningDate, setJoiningDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const date = new Date();

  const today = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');

  if (loadingHostels) {
    return (
      <section className="section">
        <h2>Loading booking details...</h2>
      </section>
    );
  }

  if (!hostel || !room) {
    return (
      <section className="section">
        <h2>Booking details not found</h2>
        <p className="muted">
          The selected hostel or room could not be found.
        </p>
        <Link to="/hostels">Explore hostels</Link>
      </section>
    );
  }

  const handleBooking = async (event) => {
    event.preventDefault();
    setError('');

    if (!user) {
      navigate('/login');
      return;
    }

    const token = localStorage.getItem('hostelhub_token');

    if (!token) {
      setError('Your session has expired. Please log in again.');
      return;
    }

    if (!room[4]) {
      setError('Room ID is missing. Please refresh the page and try again.');
      return;
    }

    if (Number(room[2]) <= 0) {
      setError('Sorry, this room has no available beds.');
      return;
    }

    if (!joiningDate || joiningDate < today) {
      setError('Please select today or a future joining date.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/bookings/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          hostel_id: Number(hostel.id),
          room_id: Number(room[4]),
          joining_date: joiningDate,
          advance_amount: 2000
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to complete your booking.'
        );
      }

      navigate('/customer-dashboard', {
        state: { bookingSuccess: true }
      });

    } catch (err) {
      console.error('Booking error:', err);
      setError(err.message || 'Unable to save booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="section"
      style={{ maxWidth: 750, margin: 'auto' }}
    >
      <Link
        to={`/hostels/${hostel.id}`}
        className="details-back"
      >
        ← Back to hostel
      </Link>

      <h1>Book Your Room</h1>

      <p className="muted">
        Complete your booking details to reserve your selected room.
      </p>

      <div
        className="card"
        style={{ padding: 24, marginTop: 22 }}
      >
        <h2>{hostel.name}</h2>

        <p className="muted">{hostel.area}</p>

        <hr />

        <p>
          <strong>Room:</strong> {room[0]} Sharing
        </p>

        <p>
          <strong>Monthly rent:</strong>{' '}
          ₹{Number(room[1]).toLocaleString('en-IN')}
        </p>

        <p>
          <strong>Available beds:</strong> {room[2]}
        </p>

        <hr />

        <form onSubmit={handleBooking}>
          <label htmlFor="joiningDate">
            Expected joining date
          </label>

          <input
            id="joiningDate"
            type="date"
            min={today}
            value={joiningDate}
            onChange={(event) => setJoiningDate(event.target.value)}
            required
            style={{
              display: 'block',
              width: '100%',
              padding: 12,
              margin: '10px 0 22px',
              border: '1px solid #ddd',
              borderRadius: 8
            }}
          />

          <div
            style={{
              background: '#eff6ee',
              padding: 18,
              borderRadius: 10,
              marginBottom: 20
            }}
          >
            <p className="muted">Booking advance</p>

            <h1
              style={{
                color: '#34734b',
                margin: '5px 0'
              }}
            >
              ₹2,000
            </h1>

            <p className="muted">
              Demo booking only. No real money will be charged.
            </p>
          </div>

          <div
            style={{
              background: '#fff8e8',
              padding: 18,
              borderRadius: 10,
              marginBottom: 22
            }}
          >
            <h3>Cancellation Policy</h3>
            <p>
              Cancellation and refunds are subject to owner confirmation
              and the applicable policy.
            </p>
            <small>
              No real payment or refund is processed by this demo.
            </small>
          </div>

          {error && (
            <p style={{ color: '#b33a32' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="hostel-submit"
          >
            {loading ? 'Processing...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </section>
  );
}
