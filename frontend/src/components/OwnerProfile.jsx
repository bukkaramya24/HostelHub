
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const emptyProfile = {
  phone: '',
  occupation: '',
  organization: '',
  preferredArea: ''
};

export default function OwnerProfile() {
  const { user, updateProfile } = useAuth();

  const [profile, setProfile] = useState({
    ...emptyProfile,
    ...(user?.profile || {})
  });

  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setProfile({
      ...emptyProfile,
      ...(user?.profile || {})
    });
  }, [user?.profile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const result = await updateProfile(profile);

      if (result.success) {
        setProfile({
          ...emptyProfile,
          ...(result.profile || profile)
        });

        setEditing(false);
        setMessage('Owner profile saved successfully!');
      } else {
        setMessage(result.message || 'Unable to save profile.');
      }
    } catch (error) {
      console.error('Profile save error:', error);
      setMessage('Unable to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setProfile({
      ...emptyProfile,
      ...(user?.profile || {})
    });
    setEditing(false);
    setMessage('');
  };

  return (
    <section className="owner-profile-card">
      <style>{`
        .owner-profile-card {
          width: 100%;
          box-sizing: border-box;
          background: #fff;
          color: #26352b;
          border: 1px solid #e3eae3;
          border-radius: 16px;
          padding: 28px;
          margin-bottom: 24px;
          box-shadow: 0 5px 18px rgba(0,0,0,0.04);
        }

        .owner-profile-card *,
        .owner-profile-card *::before,
        .owner-profile-card *::after {
          box-sizing: border-box;
        }

        .owner-profile-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .owner-profile-header h2 {
          margin: 0 0 7px;
          font-size: 23px;
          color: #244c35;
        }

        .owner-profile-header p {
          margin: 0;
          color: #718075;
          font-size: 14px;
        }

        .owner-profile-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .owner-profile-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .owner-profile-field label {
          font-size: 14px;
          font-weight: 600;
          color: #425448;
        }

        .owner-profile-field input {
          width: 100%;
          min-width: 0;
          height: 46px;
          padding: 10px 13px;
          border: 1px solid #d8e2d9;
          border-radius: 8px;
          background: #fff;
          color: #26352b;
          font-size: 14px;
          font-family: inherit;
          outline: none;
        }

        .owner-profile-field input:focus {
          border-color: #34734b;
          box-shadow: 0 0 0 3px rgba(52,115,75,0.10);
        }

        .owner-profile-field input:disabled {
          background: #f4f7f4;
          color: #657269;
          cursor: not-allowed;
          opacity: 1;
        }

        .owner-profile-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 24px;
        }

        .owner-profile-button {
          border: 0;
          border-radius: 8px;
          padding: 11px 20px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .owner-profile-edit,
        .owner-profile-save {
          background: #34734b;
          color: white;
        }

        .owner-profile-cancel {
          background: #edf1ed;
          color: #46554a;
        }

        .owner-profile-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .owner-profile-message {
          margin: 18px 0 0;
          padding: 11px 14px;
          border-radius: 8px;
          background: #edf7ef;
          color: #28613b;
          font-size: 14px;
        }

        @media (max-width: 650px) {
          .owner-profile-card {
            padding: 20px 16px;
          }

          .owner-profile-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .owner-profile-header h2 {
            font-size: 20px;
          }
        }
      `}</style>

      <div className="owner-profile-header">
        <div>
          <h2>My Owner Profile</h2>
          <p>Manage your contact and business details.</p>
        </div>

        {!editing && (
          <button
            type="button"
            className="owner-profile-button owner-profile-edit"
            onClick={() => {
              setMessage('');
              setEditing(true);
            }}
          >
            Edit Profile
          </button>
        )}
      </div>

      <form onSubmit={handleSave}>
        <div className="owner-profile-grid">
          <div className="owner-profile-field">
            <label>Full name</label>
            <input value={user?.name || ''} disabled />
          </div>

          <div className="owner-profile-field">
            <label>Email address</label>
            <input value={user?.email || ''} disabled />
          </div>

          <div className="owner-profile-field">
            <label>Phone number</label>
            <input
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Enter phone number"
            />
          </div>

          <div className="owner-profile-field">
            <label>Occupation</label>
            <input
              name="occupation"
              value={profile.occupation}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Hostel owner"
            />
          </div>

          <div className="owner-profile-field">
            <label>Organization / Business</label>
            <input
              name="organization"
              value={profile.organization}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Business name"
            />
          </div>

          <div className="owner-profile-field">
            <label>Business location</label>
            <input
              name="preferredArea"
              value={profile.preferredArea}
              onChange={handleChange}
              disabled={!editing}
              placeholder="City or area"
            />
          </div>
        </div>

        {message && (
          <p className="owner-profile-message" role="status">
            {message}
          </p>
        )}

        {editing && (
          <div className="owner-profile-actions">
            <button
              type="submit"
              className="owner-profile-button owner-profile-save"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              className="owner-profile-button owner-profile-cancel"
              onClick={cancelEdit}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
