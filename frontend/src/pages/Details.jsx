
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Star,
  Wifi,
  ShieldCheck,
  Utensils,
  ArrowLeft,
  CheckCircle
} from 'lucide-react';
import { useHostels } from '../context/HostelContext.jsx';

export default function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hostels, loadingHostels } = useHostels();

  // Compare IDs as strings because PostgreSQL returns numeric IDs
  const hostel = hostels.find(
    (item) => String(item.id) === String(id)
  );

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState(null);

  // Wait until hostel data has loaded
  if (loadingHostels) {
    return (
      <section className="section">
        <h1>Loading hostel details...</h1>
      </section>
    );
  }

  if (!hostel) {
    return (
      <section className="section">
        <h1>Hostel not found</h1>
        <Link to="/hostels">Back to hostels</Link>
      </section>
    );
  }

  const images = hostel.images?.length
    ? hostel.images
    : [hostel.image].filter(Boolean);

  const safeImages = images.length
    ? images
    : ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200'];

  const rooms = hostel.rooms || [];

  const availableBeds = rooms.reduce(
    (total, room) => total + (Number(room[2]) || 0),
    0
  );

  const hasVacancy = availableBeds > 0;

  const roomImages = selectedRoom?.[3] || [];

  const displayImages = roomImages.length
    ? roomImages
    : safeImages;

  const amenities = hostel.amenities?.length
    ? hostel.amenities.map((name) => ({
        name,
        icon: name.toLowerCase().includes('wifi')
          ? Wifi
          : name.toLowerCase().includes('food')
            ? Utensils
            : name.toLowerCase().includes('security') ||
                name.toLowerCase().includes('cctv')
              ? ShieldCheck
              : CheckCircle
      }))
    : [
        { name: 'Wi-Fi', icon: Wifi },
        { name: 'Food', icon: Utensils },
        { name: 'Security', icon: ShieldCheck },
        { name: 'Clean rooms', icon: CheckCircle }
      ];

  const address = hostel.address || hostel.area || '';

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
    setSelectedImage(0);
  };

  const handleBookNow = () => {
    if (!selectedRoom || Number(selectedRoom[2]) <= 0) return;

    navigate(
      `/hostels/${hostel.id}/book?room=${encodeURIComponent(selectedRoom[0])}`
    );
  };

  return (
    <div className="hostel-details-page">
      <style>{`
        .hostel-details-page {
          max-width: 1160px;
          margin: 0 auto;
          padding: 30px 24px 65px;
          color: #243127;
        }

        .details-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 22px;
          color: #39764b;
          font-size: 13px;
          font-weight: 600;
        }

        .details-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 18px;
        }

        .details-heading h1 {
          margin: 7px 0;
          font: 800 30px Manrope, sans-serif;
        }

        .details-heading p {
          color: #788278;
          font-size: 13px;
          margin: 5px 0;
        }

        .details-rating {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #b78a32;
          font-size: 13px;
          font-weight: 700;
        }

        .details-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.7fr) minmax(230px, .8fr);
          gap: 28px;
          align-items: start;
        }

        .details-gallery {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 100px;
          gap: 10px;
          height: 232px;
          margin-bottom: 22px;
        }

        .main-photo {
          width: 100%;
          height: 232px;
          display: block;
          object-fit: cover;
          border-radius: 12px;
        }

        .thumbnail-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          height: 232px;
          overflow-y: auto;
        }

        .thumbnail {
          width: 100%;
          height: 110px;
          flex-shrink: 0;
          object-fit: cover;
          border-radius: 9px;
          cursor: pointer;
          border: 2px solid transparent;
        }

        .thumbnail.active {
          border-color: #34734b;
        }

        .gallery-label {
          font-size: 12px;
          color: #39764b;
          font-weight: 700;
          margin: -12px 0 18px;
        }

        .details-section h2 {
          font: 700 20px Manrope, sans-serif;
          margin: 0 0 13px;
        }

        .details-description {
          color: #707b71;
          line-height: 1.7;
          font-size: 13px;
          margin-bottom: 18px;
        }

        .vacancy-box {
          background: #eff6ee;
          padding: 15px;
          border-radius: 10px;
          margin: 18px 0 25px;
        }

        .vacancy-box strong {
          color: #34734b;
          font-size: 23px;
        }

        .vacancy-box p {
          color: #758076;
          font-size: 11px;
          margin: 5px 0 0;
        }

        .vacancy-box.full {
          background: #fff1f0;
        }

        .vacancy-box.full strong {
          color: #b33a32;
          font-size: 17px;
        }

        .room-options {
          border: 1px solid #e5ebe4;
          border-radius: 11px;
          overflow: hidden;
          background: white;
          margin-bottom: 25px;
        }

        .room-option {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 13px;
          border-bottom: 1px solid #edf0eb;
          cursor: pointer;
          transition: background .2s;
        }

        .room-option:hover {
          background: #f5f9f4;
        }

        .room-option.selected {
          background: #eff6ee;
          border-left: 4px solid #34734b;
        }

        .room-option:last-child {
          border-bottom: 0;
        }

        .room-option h3 {
          font-size: 13px;
          margin: 0;
        }

        .room-option small {
          display: block;
          color: #849087;
          margin-top: 5px;
          font-size: 11px;
        }

        .room-full {
          color: #b33a32 !important;
          font-weight: 700;
        }

        .room-available {
          color: #34734b !important;
        }

        .room-price {
          font-size: 15px;
          font-weight: 800;
          white-space: nowrap;
        }

        .room-price small {
          display: inline;
          font-size: 10px;
          font-weight: 400;
        }

        .amenities-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 9px;
          margin: 15px 0 25px;
        }

        .amenity-item {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f0f5ef;
          border-radius: 8px;
          padding: 10px;
          font-size: 12px;
          color: #416e4a;
        }

        .contact-box {
          background: #f2f6f0;
          padding: 20px;
          border-radius: 12px;
          position: sticky;
          top: 95px;
        }

        .contact-box h3 {
          margin: 0 0 12px;
          font: 700 16px Manrope, sans-serif;
        }

        .contact-box p {
          font-size: 12px;
          color: #768176;
          line-height: 1.7;
        }

        .sample-warning {
          font-size: 11px !important;
          color: #929a91 !important;
          margin-top: 15px;
        }

        .hostel-map {
          width: 100%;
          height: 280px;
          border: 0;
          border-radius: 12px;
          margin: 8px 0 12px;
        }

        .map-link {
          color: #34734b;
          font-weight: 600;
          font-size: 13px;
        }

        @media(max-width: 760px) {
          .hostel-details-page {
            padding: 22px 17px 45px;
          }

          .details-layout {
            grid-template-columns: 1fr;
          }

          .details-gallery {
            grid-template-columns: minmax(0, 1fr) 85px;
            height: 210px;
          }

          .main-photo {
            height: 210px;
          }

          .thumbnail-list {
            height: 210px;
          }

          .thumbnail {
            height: 100px;
          }

          .contact-box {
            position: static;
          }

          .details-heading h1 {
            font-size: 25px;
          }
        }

        @media(max-width: 400px) {
          .details-gallery {
            grid-template-columns: minmax(0, 1fr) 70px;
            gap: 7px;
          }

          .amenities-list {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <Link to="/hostels" className="details-back">
        <ArrowLeft size={16} />
        Back to hostels
      </Link>

      <div className="details-heading">
        <div>
          <span className="eyebrow">
            {hostel.type?.toUpperCase()} HOSTEL
          </span>

          <h1>{hostel.name}</h1>

          <p>
            <MapPin size={13} style={{ verticalAlign: 'middle' }} />
            {' '}{address}
          </p>
        </div>

        {hostel.rating != null && (
          <div className="details-rating">
            <Star size={15} fill="currentColor" />
            {hostel.rating} rating
          </div>
        )}
      </div>

      <div className="details-layout">
        <div className="details-main">

          <div className="details-gallery">
            <img
              className="main-photo"
              src={displayImages[selectedImage] || displayImages[0]}
              alt={`${hostel.name} room`}
            />

            <div className="thumbnail-list">
              {displayImages.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`Photo ${index + 1}`}
                  className={
                    selectedImage === index
                      ? 'thumbnail active'
                      : 'thumbnail'
                  }
                  onClick={() => setSelectedImage(index)}
                />
              ))}
            </div>
          </div>

          <p className="gallery-label">
            {selectedRoom
              ? roomImages.length
                ? `${selectedRoom[0]} Sharing Room Photos`
                : `${selectedRoom[0]} Sharing – General Hostel Photos (no room photos uploaded)`
              : 'General Hostel Photos'}
          </p>

          <div className="details-section">
            <h2>About this hostel</h2>

            <p className="details-description">
              {hostel.description ||
                `Welcome to ${hostel.name}, located in ${address}. Explore available sharing options, monthly prices and hostel facilities.`}
            </p>

            <div className={`vacancy-box ${hasVacancy ? '' : 'full'}`}>
              <strong>
                {hasVacancy ? availableBeds : 'Fully Occupied'}
              </strong>
              <p>
                {hasVacancy
                  ? 'Total available beds across all room types'
                  : 'Currently no beds are available'}
              </p>
            </div>

            <h2>Room sharing & pricing</h2>

            <p className="details-description">
              Click a sharing option to view its room photos.
            </p>

            <div className="room-options">
              {rooms.length > 0 ? (
                rooms.map((room, index) => {
                  const beds = Number(room[2]) || 0;
                  const isFull = beds === 0;

                  return (
                    <div
                      className={`room-option ${selectedRoom === room ? 'selected' : ''}`}
                      key={`${room[0]}-${index}`}
                      onClick={() => handleRoomClick(room)}
                    >
                      <div>
                        <h3>{room[0]} Sharing</h3>

                        <small className={isFull ? 'room-full' : 'room-available'}>
                          {isFull
                            ? 'Fully occupied – No vacancies'
                            : `${beds} beds available`}
                        </small>

                        <small>
                          {room[3]?.length
                            ? `${room[3].length} room photos – Click to view`
                            : 'Click to view hostel photos'}
                        </small>
                      </div>

                      <div className="room-price">
                        ₹{Number(room[1]).toLocaleString('en-IN')}
                        <small>/month</small>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="details-description" style={{ padding: 15 }}>
                  Room information is not available yet.
                </p>
              )}
            </div>

            <h2>Hostel amenities</h2>

            <div className="amenities-list">
              {amenities.map((item) => {
                const Icon = item.icon;

                return (
                  <div className="amenity-item" key={item.name}>
                    <Icon size={16} />
                    {item.name}
                  </div>
                );
              })}
            </div>

            <h2>Hostel Location</h2>

            <p className="details-description">
              <MapPin size={15} style={{ verticalAlign: 'middle' }} />
              {' '}{address}
            </p>

            <iframe
              className="hostel-map"
              title="Hostel location map"
              loading="lazy"
              allowFullScreen
              src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
            />

            <a
              className="map-link"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps →
            </a>
          </div>
        </div>

        <aside className="contact-box">
          <h3>Interested in this hostel?</h3>

          <p>
            Check the available sharing options and monthly prices before
            contacting the hostel owner.
          </p>

          {!hasVacancy && (
            <p className="room-full">
              This hostel currently has no available beds.
            </p>
          )}

          <p className="sample-warning">
            {selectedRoom
              ? `${selectedRoom[0]} Sharing selected. ${
                  Number(selectedRoom[2]) > 0
                    ? `${selectedRoom[2]} beds are available.`
                    : 'This room is fully occupied.'
                }`
              : 'Select an available sharing option to continue.'}
          </p>

          <button
            type="button"
            onClick={handleBookNow}
            disabled={!selectedRoom || Number(selectedRoom[2]) <= 0}
            style={{
              width: '100%',
              border: 0,
              borderRadius: 8,
              padding: '13px 16px',
              background:
                !selectedRoom || Number(selectedRoom[2]) <= 0
                  ? '#aab5aa'
                  : '#34734b',
              color: '#fff',
              fontWeight: 700,
              cursor:
                !selectedRoom || Number(selectedRoom[2]) <= 0
                  ? 'not-allowed'
                  : 'pointer'
            }}
          >
            {!selectedRoom
              ? 'Select a Room First'
              : Number(selectedRoom[2]) <= 0
                ? 'Room Fully Occupied'
                : 'Book Now – ₹2,000 Advance'}
          </button>

          <p className="sample-warning">
            ₹2,000 is a demo booking amount only. No real payment will be charged.
          </p>
        </aside>
      </div>
    </div>
  );
}
