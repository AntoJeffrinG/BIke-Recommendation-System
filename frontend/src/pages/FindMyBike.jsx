import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function FindMyBike() {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <div className="bg-grid" />
      <div className="bg-glow" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />

      <nav className="navbar">
        <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="accent">Moto</span>Sage AI
        </div>
        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/find">Find My Ride</a>
        </div>
      </nav>

      <motion.div
        className="find-page"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1>
          How It Works
        </h1>

        <p className="description">
          Our AI takes you through a quick 10-question quiz to understand your riding
          needs, then searches real-time bike data to find your perfect match.
        </p>

        <div className="steps-list">
          <motion.div
            className="step-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="step-number">1</div>
            <p><strong>Answer</strong> 10 quick questions about your preferences</p>
          </motion.div>

          <motion.div
            className="step-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="step-number">2</div>
            <p><strong>AI researches</strong> thousands of bikes from top Indian portals</p>
          </motion.div>

          <motion.div
            className="step-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="step-number">3</div>
            <p><strong>Get your Top 5</strong> with detailed specs and why they match</p>
          </motion.div>
        </div>

        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/quiz')}
        >
          Get Started
        </motion.button>
      </motion.div>
    </div>
  );
}

export default FindMyBike;
