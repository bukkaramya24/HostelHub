
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useHostels } from '../context/HostelContext.jsx';

const sharingOptions = ['Single', 'Double', 'Triple', 'Four'];

const initialRoom = {
  type: 'Single',
  price: '',
  beds: '',
  images: []
};

async function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const maxWidth = 1000;
        const scale = Math.min(1, maxWidth / image.width);
        const canvas = document.createElement('canvas');

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', 0.55));
      };

      image.onerror = reject;
      image.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AddHostel() {
  const { user } = useAuth();
  const { addHostel } = useHostels();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    type: 'Boys',
    area: '',
    description: '',
    amenities: ''
  });

  const [rooms, setRooms] = useState([{ ...initialRoom }]);
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [error, setError] = useState('');

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const updateRoom = (index, field, value) => {
    setRooms((previous) =>
      previous.map((room, roomIndex) =>
        roomIndex === index ? { ...room, [field]: value } : room
      )
    );
  };

  const addRoom = () => {
    if (rooms.length >= 4) {
      setError('You can add up to four sharing options.');
      return;
    }

    setRooms((previous) => [...previous, { ...initialRoom }]);
    setError('');
  };

  const removeRoom = (index) => {
    if (rooms.length === 1) {
      setError('At least one room option is required.');
      return;
    }

    setRooms((previous) => previous.filter((_, i) => i !== index));
    setError('');
  };

  const uploadImages = async (event, roomIndex = null) => {
    const files = Array.from(event.target.files || []);
    const currentImages =
      roomIndex === null ? images : rooms[roomIndex].images;

    const maxImages = roomIndex === null ? 4 : 3;

    if (currentImages.length + files.length > maxImages) {
      setError(`Maximum ${maxImages} photos allowed in this section.`);
      event.target.value = '';
      return;
    }

    if (files.some((file) => !file.type.startsWith('image/'))) {
      setError('Please select image files only.');
      event.target.value = '';
      return;
    }

    try {
      setLoadingImages(true);
      setError('');

      const compressed = await Promise.all(files.map(compressImage));

      if (roomIndex === null) {
        setImages((previous) => [...previous, ...compressed]);
      } else {
        setRooms((previous) =>
          previous.map((room, index) =>
            index === roomIndex
              ? { ...room, images: [...room.images, ...compressed] }
              : room
          )
        );
      }
    } catch {
      setError('Unable to process the selected images.');
    } finally {
      setLoadingImages(false);
      event.target.value = '';
    }
  };

  const removeHostelImage = (index) => {
    setImages((previous) => previous.filter((_, i) => i !== index));
  };

  const removeRoomImage = (roomIndex, imageIndex) => {
    setRooms((previous) =>
      previous.map((room, index) =>
        index === roomIndex
          ? {
              ...room,
              images: room.images.filter((_, i) => i !== imageIndex)
            }
          : room
      )
    );
  };

  
const handleSubmit = async (event) => {
  event.preventDefault();
  setError('');

  if (!form.name.trim() || !form.area.trim()) {
    setError('Please enter the hostel name and location.');
    return;
  }

  if (images.length === 0) {
    setError('Please upload at least one general hostel photo.');
    return;
  }

  const roomTypes = rooms.map((room) => room.type);

  if (new Set(roomTypes).size !== roomTypes.length) {
    setError('Please select different sharing types.');
    return;
  }

  const invalidRoom = rooms.some(
    (room) =>
      room.price === '' ||
      room.beds === '' ||
      Number(room.price) <= 0 ||
      Number(room.beds) <= 0 ||
      !Number.isInteger(Number(room.beds))
  );

  if (invalidRoom) {
    setError('Enter a valid price and available beds for every room.');
    return;
  }

  const formattedRooms = rooms.map((room) => [
    room.type,
    Number(room.price),
    Number(room.beds),
    room.images
  ]);

  const totalBeds = formattedRooms.reduce(
    (total, room) => total + room[2],
    0
  );

  const lowestPrice = Math.min(
    ...formattedRooms.map((room) => room[1])
  );

  const hostelData = {
    name: form.name.trim(),
    type: form.type,
    area: form.area.trim(),
    description: form.description.trim(),
    image: images[0],
    images,
    rooms: formattedRooms,
    beds: totalBeds,
    price: lowestPrice,
    amenities: form.amenities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  };

  try {
    await addHostel(hostelData, user.id);
    navigate('/owner', { replace: true });
  } catch (error) {
    console.error('Hostel publishing error:', error);
    setError(
      error.message ||
      'Unable to save this hostel. Try fewer or smaller photos.'
    );
  }
};

  return (
    <section className="section add-hostel-page">
      <style>{`
        .add-hostel-page {
          max-width: 900px;
          margin: auto;
        }

        .hostel-form {
          background: white;
          border: 1px solid #e6ece5;
          border-radius: 16px;
          padding: 28px;
          margin-top: 25px;
        }

        .hostel-form h2 {
          margin: 25px 0 15px;
          font-size: 20px;
        }

        .hostel-form h2:first-child {
          margin-top: 0;
        }

        .hostel-field {
          margin-bottom: 18px;
        }

        .hostel-field label {
          display: block;
          font-weight: 700;
          margin-bottom: 8px;
          font-size: 14px;
        }

        .hostel-field input,
        .hostel-field select,
        .hostel-field textarea {
          width: 100%;
          padding: 13px;
          border: 1px solid #dce5dc;
          border-radius: 9px;
          font: inherit;
          background: white;
        }

        .hostel-field textarea {
          min-height: 100px;
          resize: vertical;
        }

        .room-form-card {
          background: #f5f8f4;
          border: 1px solid #e5ebe4;
          padding: 18px;
          border-radius: 12px;
          margin-bottom: 14px;
        }

        .room-form-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .image-preview-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin: 15px 0;
        }

        .image-preview-item {
          position: relative;
        }

        .image-preview-item img {
          width: 100%;
          height: 110px;
          object-fit: cover;
          border-radius: 9px;
        }

        .image-preview-item button {
          position: absolute;
          top: 5px;
          right: 5px;
          border: 0;
          border-radius: 50%;
          background: white;
          color: #b33a32;
          cursor: pointer;
          width: 25px;
          height: 25px;
        }

        .add-room-button,
        .remove-room-button {
          border: 0;
          padding: 10px 14px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 700;
        }

        .add-room-button {
          background: #e8f2e7;
          color: #34734b;
        }

        .remove-room-button {
          background: #fcebea;
          color: #b33a32;
          margin-top: 12px;
        }

        .hostel-submit {
          width: 100%;
          background: #34734b;
          color: white;
          border: 0;
          padding: 15px;
          border-radius: 9px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 20px;
        }

        .hostel-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .hostel-error {
          background: #fff0ef;
          color: #b33a32;
          padding: 12px;
          border-radius: 8px;
          margin: 15px 0;
        }

        .upload-help {
          display: block;
          color: #7b857c;
          font-size: 12px;
          margin-top: 7px;
        }

        @media(max-width: 650px) {
          .room-form-grid {
            grid-template-columns: 1fr;
          }

          .image-preview-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .hostel-form {
            padding: 18px;
          }
        }
      `}</style>

      <Link to="/owner" className="details-back">
        ← Back to dashboard
      </Link>

      <span className="eyebrow">OWNER PORTAL</span>
      <h1>Add your hostel</h1>

      <p className="muted">
        Enter your hostel information to publish a listing on HostelHub.
      </p>

      <form className="hostel-form" onSubmit={handleSubmit}>
        <h2>Basic information</h2>

        <div className="hostel-field">
          <label>Hostel name *</label>
          <input
            name="name"
            value={form.name}
            onChange={updateField}
            placeholder="Example: Sunrise Residency"
            required
          />
        </div>

        <div className="hostel-field">
          <label>Hostel category *</label>
          <select name="type" value={form.type} onChange={updateField}>
            <option value="Boys">Boys hostel</option>
            <option value="Girls">Girls hostel</option>
            <option value="Co-living">Co-living</option>
          </select>
        </div>

        <div className="hostel-field">
          <label>City and area / full location *</label>
          <input
            name="area"
            value={form.area}
            onChange={updateField}
            placeholder="Example: Madhapur, Hyderabad"
            required
          />
        </div>

        <div className="hostel-field">
          <label>Hostel description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={updateField}
            placeholder="Describe your hostel, rooms and facilities..."
          />
        </div>

        <h2>General hostel photos</h2>

        <div className="hostel-field">
          <label>Upload hostel photos (maximum 4) *</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => uploadImages(event)}
            disabled={loadingImages || images.length >= 4}
          />
          <small className="upload-help">
            Add common areas, exterior, kitchen or other general photos.
          </small>
        </div>

        <div className="image-preview-grid">
          {images.map((image, index) => (
            <div className="image-preview-item" key={index}>
              <img src={image} alt={`Hostel photo ${index + 1}`} />
              <button
                type="button"
                onClick={() => removeHostelImage(index)}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <h2>Room sharing and pricing</h2>
        <p className="muted">
          Add each sharing option and upload photos for that room type.
        </p>

        {rooms.map((room, index) => (
          <div className="room-form-card" key={index}>
            <strong>Room option {index + 1}</strong>

            <div className="room-form-grid">
              <div className="hostel-field">
                <label>Sharing type</label>
                <select
                  value={room.type}
                  onChange={(event) =>
                    updateRoom(index, 'type', event.target.value)
                  }
                >
                  {sharingOptions.map((option) => (
                    <option
                      key={option}
                      value={option}
                      disabled={rooms.some(
                        (item, itemIndex) =>
                          itemIndex !== index && item.type === option
                      )}
                    >
                      {option} Sharing
                    </option>
                  ))}
                </select>
              </div>

              <div className="hostel-field">
                <label>Monthly rent (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={room.price}
                  onChange={(event) =>
                    updateRoom(index, 'price', event.target.value)
                  }
                  placeholder="Example: 6500"
                  required
                />
              </div>

              <div className="hostel-field">
                <label>Available beds</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={room.beds}
                  onChange={(event) =>
                    updateRoom(index, 'beds', event.target.value)
                  }
                  placeholder="Example: 5"
                  required
                />
              </div>
            </div>

            <div className="hostel-field">
              <label>{room.type} Sharing photos (maximum 3)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => uploadImages(event, index)}
                disabled={loadingImages || room.images.length >= 3}
              />
              <small className="upload-help">
                Upload photos of this specific {room.type.toLowerCase()} sharing room.
              </small>
            </div>

            <div className="image-preview-grid">
              {room.images.map((image, imageIndex) => (
                <div className="image-preview-item" key={imageIndex}>
                  <img
                    src={image}
                    alt={`${room.type} room ${imageIndex + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeRoomImage(index, imageIndex)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {rooms.length > 1 && (
              <button
                type="button"
                className="remove-room-button"
                onClick={() => removeRoom(index)}
              >
                Remove room option
              </button>
            )}
          </div>
        ))}

        {rooms.length < 4 && (
          <button
            type="button"
            className="add-room-button"
            onClick={addRoom}
          >
            + Add another sharing option
          </button>
        )}

        <h2>Amenities</h2>

        <div className="hostel-field">
          <label>Available facilities</label>
          <input
            name="amenities"
            value={form.amenities}
            onChange={updateField}
            placeholder="Wi-Fi, Food, Laundry, CCTV"
          />
          <small className="upload-help">
            Separate each facility with a comma.
          </small>
        </div>

        {loadingImages && (
          <p className="muted">Processing images, please wait...</p>
        )}

        {error && <div className="hostel-error">{error}</div>}

        <button
          type="submit"
          className="hostel-submit"
          disabled={loadingImages}
        >
          {loadingImages ? 'Processing images...' : 'Publish hostel listing'}
        </button>
      </form>
    </section>
  );
}
