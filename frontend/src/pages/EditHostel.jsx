import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import { useHostels } from '../context/HostelContext.jsx';

const compressImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 1000;
        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };

      image.onerror = reject;
      image.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function EditHostel() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();

  const {
    ownerHostels,
    loadingHostels,
    updateHostel,
    fetchHostels
  } = useHostels();

  // URL IDs are strings; PostgreSQL IDs are numbers.
  // Compare both IDs as strings to avoid false "Hostel not found".
  const hostel = ownerHostels.find(
    (item) =>
      String(item.id) === String(id) &&
      String(item.ownerId) === String(user?.id)
  );

  const [form, setForm] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');

  useEffect(() => {
    if (!hostel) return;

    setForm({
      name: hostel.name || '',
      type: hostel.type || 'Boys',
      area: hostel.area || '',
      address: hostel.address || '',
      description: hostel.description || '',
      contact: hostel.contact || '',
      amenities: (hostel.amenities || []).join(', ')
    });

    setRooms(
      (hostel.rooms || []).map((room) => ({
        sharing: room[0] || '',
        price: String(room[1] ?? ''),
        beds: String(room[2] ?? ''),
        images: Array.isArray(room[3]) ? room[3] : []
      }))
    );
  }, [hostel]);

  // Wait for the API request before deciding that the hostel is missing.
  useEffect(() => {
    if (!loadingHostels && !hostel && typeof fetchHostels === 'function') {
      fetchHostels();
    }
  }, [loadingHostels, hostel, fetchHostels]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleRoomChange = (index, field, value) => {
    setRooms((previous) =>
      previous.map((room, roomIndex) =>
        roomIndex === index ? { ...room, [field]: value } : room
      )
    );
  };

  const handleRoomPhotos = async (index, files) => {
    const selectedFiles = Array.from(files || []).slice(
      0,
      Math.max(0, 3 - (rooms[index]?.images?.length || 0))
    );

    if (!selectedFiles.length) return;

    try {
      const converted = await Promise.all(selectedFiles.map(compressImage));

      setRooms((previous) =>
        previous.map((room, roomIndex) =>
          roomIndex === index
            ? { ...room, images: [...room.images, ...converted].slice(0, 3) }
            : room
        )
      );
    } catch (error) {
      console.error('Room photo error:', error);
      alert('Unable to load one or more photos. Please try again.');
    }
  };

  const removeRoomPhoto = (roomIndex, photoIndex) => {
    setRooms((previous) =>
      previous.map((room, index) =>
        index === roomIndex
          ? {
              ...room,
              images: room.images.filter((_, i) => i !== photoIndex)
            }
          : room
      )
    );
  };

  const addRoom = () => {
    if (rooms.length >= 4) return;

    setRooms((previous) => [
      ...previous,
      { sharing: '', price: '', beds: '', images: [] }
    ]);
  };

  const deleteRoom = (index) => {
    if (rooms.length === 1) {
      alert('A hostel must have at least one room type.');
      return;
    }

    if (!window.confirm('Delete this room type and its photos?')) return;

    setRooms((previous) => previous.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPageError('');

    if (!form.name.trim() || !form.area.trim()) {
      alert('Please enter the hostel name and location.');
      return;
    }

    if (!rooms.length) {
      alert('Add at least one room type.');
      return;
    }

    const validRooms = rooms.every((room) =>
      room.sharing &&
      Number(room.price) > 0 &&
      room.beds !== '' &&
      Number(room.beds) >= 0 &&
      Number.isInteger(Number(room.beds))
    );

    if (!validRooms) {
      alert('Check each room type, price and available bed count.');
      return;
    }

    const types = rooms.map((room) => room.sharing);

    if (new Set(types).size !== types.length) {
      alert('Each sharing type can only be added once.');
      return;
    }

    const roomData = rooms.map((room) => [
      room.sharing,
      Number(room.price),
      Number(room.beds),
      room.images || []
    ]);

    const updatedData = {
      ...form,
      name: form.name.trim(),
      area: form.area.trim(),
      address: form.address.trim(),
      description: form.description.trim(),
      contact: form.contact.trim(),
      amenities: form.amenities
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      rooms: roomData,
      beds: roomData.reduce((sum, room) => sum + room[2], 0),
      price: Math.min(...roomData.map((room) => room[1]))
    };

    try {
      setSaving(true);

      // updateHostel calls the FastAPI endpoint; wait for its response.
      await updateHostel(id, updatedData, user.id);

      alert('Hostel details and room photos updated successfully!');
      navigate('/owner');
    } catch (error) {
      console.error('Hostel update error:', error);
      setPageError(error.message || 'Unable to update this hostel.');
    } finally {
      setSaving(false);
    }
  };

  if (loadingHostels) {
    return (
      <section className="section">
        <h2>Loading hostel details...</h2>
      </section>
    );
  }

  if (!hostel) {
    return (
      <section className="section">
        <h1>Hostel not found</h1>
        <p>
          This listing does not exist or does not belong to your account.
        </p>
        <Link to="/owner">Back to dashboard</Link>
      </section>
    );
  }

  if (!form) {
    return (
      <section className="section">
        Loading hostel details...
      </section>
    );
  }

  return (
    <section className="section edit-hostel-page">
      <style>{`
        .edit-hostel-page{max-width:900px;margin:auto}
        .edit-form{background:white;border:1px solid #e3eae2;border-radius:14px;padding:25px}
        .edit-form h2{color:#34734b;font-size:19px;margin:25px 0 15px}
        .edit-form label{display:block;font-size:13px;font-weight:600;margin:12px 0 7px}
        .edit-form input,.edit-form select,.edit-form textarea{width:100%;box-sizing:border-box;padding:12px;border:1px solid #dce5db;border-radius:8px;font:inherit}
        .edit-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}
        .edit-room{padding:17px;background:#f4f8f3;border:1px solid #e1eae0;border-radius:10px;margin-bottom:15px}
        .edit-room-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
        .edit-add,.edit-delete-room,.edit-save{padding:11px 17px;border-radius:8px;font-weight:700;cursor:pointer}
        .edit-add{background:white;color:#34734b;border:1px solid #34734b}
        .edit-delete-room{background:#fff1f1;color:#b52e2e;border:1px solid #e5bcbc;margin-top:12px}
        .edit-save{width:100%;background:#34734b;color:white;border:0;margin-top:25px}
        .room-photo-grid{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
        .room-photo-item{position:relative}
        .room-photo-item img{width:105px;height:85px;object-fit:cover;border-radius:8px}
        .room-photo-item button{position:absolute;top:3px;right:3px;border:0;border-radius:50%;background:#fff;color:#a22;cursor:pointer}
        .photo-help{font-size:12px;color:#68766b}
        .edit-error{color:#a6322a;background:#fff0ef;padding:12px;border-radius:8px}
        @media(max-width:650px){.edit-grid,.edit-room-grid{grid-template-columns:1fr}.edit-form{padding:17px}}
      `}</style>

      <Link to="/owner">← Back to dashboard</Link>
      <h1>Edit Hostel</h1>
      <p>Update your property information, room prices, vacancies and room photos.</p>

      <form className="edit-form" onSubmit={handleSubmit}>
        <h2>Hostel information</h2>

        <div className="edit-grid">
          <div>
            <label>Hostel name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Hostel type</label>
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="Boys">Boys</option>
              <option value="Girls">Girls</option>
              <option value="Co-living">Co-living</option>
            </select>
          </div>

          <div>
            <label>City / Area *</label>
            <input
              name="area"
              value={form.area}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Full address</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Contact number</label>
            <input
              name="contact"
              type="tel"
              value={form.contact}
              onChange={handleChange}
            />
          </div>
        </div>

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="4"
        />

        <label>Amenities</label>
        <input
          name="amenities"
          value={form.amenities}
          onChange={handleChange}
          placeholder="Wi-Fi, Food, Laundry, CCTV"
        />

        <h2>Manage rooms, vacancies and room photos</h2>

        {rooms.map((room, index) => (
          <div className="edit-room" key={index}>
            <div className="edit-room-grid">
              <div>
                <label>Sharing type</label>
                <select
                  value={room.sharing}
                  onChange={(event) =>
                    handleRoomChange(index, 'sharing', event.target.value)
                  }
                  required
                >
                  <option value="">Select sharing</option>
                  <option value="Single">Single</option>
                  <option value="Double">Double</option>
                  <option value="Triple">Triple</option>
                  <option value="Four">Four sharing</option>
                </select>
              </div>

              <div>
                <label>Monthly rent (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={room.price}
                  onChange={(event) =>
                    handleRoomChange(index, 'price', event.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label>Available beds</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={room.beds}
                  onChange={(event) =>
                    handleRoomChange(index, 'beds', event.target.value)
                  }
                  required
                />
              </div>
            </div>

            <p className="photo-help">
              {Number(room.beds) === 0
                ? 'Fully occupied – customers will see no vacancies.'
                : `${room.beds || 0} beds currently available.`}
            </p>

            <label>Room photos (maximum 3)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={(room.images?.length || 0) >= 3}
              onChange={(event) => {
                handleRoomPhotos(index, event.target.files);
                event.target.value = '';
              }}
            />

            <p className="photo-help">
              Existing photos are kept when you edit other room details.
              Add up to 3 photos per room type.
            </p>

            {room.images?.length > 0 && (
              <div className="room-photo-grid">
                {room.images.map((photo, photoIndex) => (
                  <div className="room-photo-item" key={photoIndex}>
                    <img
                      src={photo}
                      alt={`${room.sharing} room ${photoIndex + 1}`}
                    />
                    <button
                      type="button"
                      aria-label="Remove room photo"
                      onClick={() => removeRoomPhoto(index, photoIndex)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              className="edit-delete-room"
              onClick={() => deleteRoom(index)}
            >
              Delete this room type
            </button>
          </div>
        ))}

        {rooms.length < 4 && (
          <button type="button" className="edit-add" onClick={addRoom}>
            + Add room type
          </button>
        )}

        {pageError && (
          <p className="edit-error" role="alert">
            {pageError}
          </p>
        )}

        <button type="submit" className="edit-save" disabled={saving}>
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </form>
    </section>
  );
}
