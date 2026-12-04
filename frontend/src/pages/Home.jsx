
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="project-home">
      <style>{`
        .project-home {
          color: #24342a;
        }

        .project-hero {
          background: #eef5ed;
          padding: 85px 7%;
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          gap: 55px;
          align-items: center;
        }

        .project-hero h1 {
          font-size: clamp(38px, 5vw, 65px);
          line-height: 1.08;
          margin: 18px 0;
          letter-spacing: -2px;
        }

        .project-hero h1 span {
          color: #43875a;
        }

        .project-hero p {
          color: #68766b;
          font-size: 17px;
          line-height: 1.8;
          max-width: 550px;
        }

        .project-hero img {
          width: 100%;
          height: 390px;
          object-fit: cover;
          border-radius: 18px;
        }

        .project-buttons {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
          margin-top: 28px;
        }

        .project-buttons a {
          display: inline-block;
          padding: 14px 23px;
          border-radius: 8px;
          font-weight: 700;
          text-decoration: none;
          transition: .2s ease;
        }

        .project-primary {
          background: #34734b;
          color: white;
        }

        .project-primary:hover {
          background: #245c39;
          transform: translateY(-2px);
        }

        .project-secondary {
          background: white;
          color: #34734b;
          border: 1px solid #34734b;
        }

        .project-secondary:hover {
          background: #e0eee1;
        }

        .project-section {
          padding: 75px 7%;
        }

        .project-section h2 {
          font-size: 34px;
          margin: 12px 0;
        }

        .project-intro {
          max-width: 720px;
          color: #68766b;
          line-height: 1.8;
        }

        .project-feature-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
          margin-top: 35px;
        }

        .project-feature {
          background: white;
          border: 1px solid #e4ebe3;
          padding: 26px;
          border-radius: 13px;
          transition: .2s ease;
        }

        .project-feature:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0,0,0,.06);
        }

        .project-feature .feature-icon {
          font-size: 30px;
        }

        .project-feature h3 {
          margin: 16px 0 10px;
        }

        .project-feature p {
          color: #748075;
          line-height: 1.7;
          font-size: 14px;
        }

        .project-how {
          background: #f1f5ef;
        }

        .project-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-top: 30px;
        }

        .project-step {
          background: white;
          border-radius: 12px;
          padding: 25px;
        }

        .project-step strong {
          color: #43875a;
          font-size: 24px;
        }

        .project-cta {
          background: #245c39;
          color: white;
          text-align: center;
          padding: 65px 20px;
        }

        .project-cta h2 {
          color: white;
        }

        .project-cta p {
          color: #e1eee3;
          margin-bottom: 25px;
        }

        .project-cta a {
          display: inline-block;
          background: white;
          color: #245c39;
          padding: 13px 23px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 700;
        }

        @media(max-width: 750px) {
          .project-hero {
            grid-template-columns: 1fr;
            padding: 55px 6%;
          }

          .project-hero img {
            height: 260px;
          }

          .project-feature-grid,
          .project-steps {
            grid-template-columns: 1fr;
          }

          .project-section {
            padding: 50px 6%;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="project-hero">
        <div>
          <label className="eyebrow">
            SMART HOSTEL MANAGEMENT PLATFORM
          </label>

          <h1>
            Find your space.
            <br />
            <span>Feel at home.</span>
          </h1>

          <p>
            HostelHub is a platform that connects people looking
            for accommodation with hostel owners. Discover
            accommodation options, compare room prices and
            manage hostel availability in one place.
          </p>

          <div className="project-buttons">
            <Link className="project-primary" to="/register">
              Get Started →
            </Link>

            <Link className="project-secondary" to="/login">
              Login
            </Link>
          </div>
        </div>

        <img
          src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200"
          alt="Comfortable hostel bedroom"
        />
      </section>

      {/* ABOUT */}
      <section className="project-section" id="about">
        <label className="eyebrow">ABOUT THE PROJECT</label>

        <h2>Accommodation search, made simpler.</h2>

        <p className="project-intro">
          Finding suitable accommodation can be difficult when
          information about prices, sharing options and vacancies
          is scattered across different platforms. HostelHub brings
          this information together and provides a common platform
          for customers and hostel owners.
        </p>
      </section>

      {/* FEATURES */}
      <section className="project-section" id="features">
        <label className="eyebrow">WHAT HOSTELHUB OFFERS</label>

        <h2>Everything in one platform.</h2>

        <div className="project-feature-grid">
          <div className="project-feature">
            <div className="feature-icon">🏠</div>
            <h3>Hostel Discovery</h3>
            <p>
              Discover hostel listings with photographs, locations,
              room-sharing options and monthly prices.
            </p>
          </div>

          <div className="project-feature">
            <div className="feature-icon">👤</div>
            <h3>Customer Dashboard</h3>
            <p>
              Maintain personal details, accommodation preferences
              and hostel enquiries.
            </p>
          </div>

          <div className="project-feature">
            <div className="feature-icon">🏢</div>
            <h3>Owner Dashboard</h3>
            <p>
              Add properties, edit listings, manage room prices
              and update vacancies.
            </p>
          </div>

          <div className="project-feature">
            <div className="feature-icon">🛏️</div>
            <h3>Room Management</h3>
            <p>
              Manage single, double, triple and four-sharing
              accommodation options.
            </p>
          </div>

          <div className="project-feature">
            <div className="feature-icon">📊</div>
            <h3>Vacancy Tracking</h3>
            <p>
              Keep room availability and pricing information
              updated for customers.
            </p>
          </div>

          <div className="project-feature">
            <div className="feature-icon">🤝</div>
            <h3>Customer Enquiries</h3>
            <p>
              Connect customers with hostel owners through
              accommodation enquiries.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="project-section project-how" id="how">
        <label className="eyebrow">HOW IT WORKS</label>

        <h2>A simple way to find accommodation.</h2>

        <div className="project-steps">
          <div className="project-step">
            <strong>01</strong>
            <h3>Create an account</h3>
            <p>
              Register as a customer or hostel owner.
            </p>
          </div>

          <div className="project-step">
            <strong>02</strong>
            <h3>Explore or manage</h3>
            <p>
              Customers discover accommodation while owners
              manage their hostel properties.
            </p>
          </div>

          <div className="project-step">
            <strong>03</strong>
            <h3>Connect and enquire</h3>
            <p>
              Customers send enquiries and owners respond
              to accommodation requirements.
            </p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="project-cta">
        <h2>Welcome to HostelHub.</h2>

        <p>
          A simpler way to discover and manage accommodation.
        </p>

        <Link to="/register">
          Create Your Account →
        </Link>
      </section>
    </div>
  );
}
