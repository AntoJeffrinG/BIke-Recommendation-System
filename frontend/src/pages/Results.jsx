import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const bikes = location.state?.bikes;

  if (!bikes || bikes.length === 0) {
    return (
      <div className="page-container">
        <div className="bg-grid" />
        <nav className="navbar">
          <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <span className="accent">Moto</span>Sage AI
          </div>
        </nav>
        <div className="error-container" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h2>No Results Found</h2>
          <p>Something went wrong. Please try the quiz again.</p>
          <button className="btn-primary" onClick={() => navigate('/quiz')}>
            Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="bg-grid" />
      <div className="bg-glow" style={{ top: '-200px', left: '50%', transform: 'translateX(-50%)' }} />

      <nav className="navbar">
        <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="accent">Moto</span>Sage AI
        </div>
        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/find">Find My Ride</a>
        </div>
      </nav>

      <div className="results-page">
        <motion.div
          className="results-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1>Your Top 5 Bikes</h1>
          <p>Here are the bikes that match your preferences, ranked from best to good.</p>
        </motion.div>

        <div className="results-grid">
          {bikes.map((bike, index) => (
            <motion.div
              key={index}
              className="bike-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <div className="bike-card-header">
                <div className="bike-card-image">
                  {bike.image_url ? (
                    <img
                      src={bike.image_url}
                      alt={bike.name}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentNode.innerHTML = '<div class="no-image">No Image</div>';
                      }}
                    />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>
                <div className="bike-card-title">
                  <div className="bike-rank">{bike.rank}</div>
                  <h2>{bike.name}</h2>
                  <span className="bike-type-badge">{bike.type}</span>
                </div>
              </div>

              <div className="bike-card-specs">
                <div className="spec-item">
                  <div className="spec-label">Price</div>
                  <div className="spec-value">{bike.price}</div>
                </div>
                <div className="spec-item">
                  <div className="spec-label">Engine</div>
                  <div className="spec-value">{bike.engine}</div>
                </div>
                <div className="spec-item">
                  <div className="spec-label">Power</div>
                  <div className="spec-value">{bike.power}</div>
                </div>
                <div className="spec-item">
                  <div className="spec-label">Mileage</div>
                  <div className="spec-value">{bike.mileage}</div>
                </div>
                <div className="spec-item">
                  <div className="spec-label">Weight</div>
                  <div className="spec-value">{bike.kerb_weight}</div>
                </div>
                <div className="spec-item">
                  <div className="spec-label">Top Speed</div>
                  <div className="spec-value">{bike.top_speed}</div>
                </div>
              </div>

              <div className="bike-card-footer">
                <div className="bike-features">
                  {bike.key_features?.map((f, i) => (
                    <span key={i} className="feature-tag">{f}</span>
                  ))}
                </div>
                <div className="bike-why">
                  <strong>Why this bike? </strong>
                  {bike.why_recommended}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="results-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <button
            className="btn-secondary"
            onClick={() => navigate('/quiz')}
            style={{ marginRight: '16px' }}
          >
            Retake Quiz
          </button>
          <button
            className="btn-primary"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export default Results;
