import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import superbikeImg from '../assets/superbike_hero.png';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <div className="bg-grid" />
      <div className="bg-glow" style={{ top: '-200px', right: '-200px' }} />
      <div className="bg-glow" style={{ bottom: '-150px', left: '-150px', opacity: 0.5 }} />

      <nav className="navbar">
        <div className="logo">
          <span className="accent">Moto</span>Sage AI
        </div>
        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/find">Find My Ride</a>
        </div>
      </nav>

      <div className="home-content-wrapper">
        <div className="home-hero-split">
          <motion.div
            className="home-hero-text"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >


            <h1>
              Find Your Perfect<br />
              <span className="gradient-text">Dream Bike</span>
            </h1>

            <p className="subtitle">
              Answer 10 quick questions and our AI engine will analyze thousands of bikes
              across India to find the ones that match you perfectly.
            </p>

            <motion.button
              className="btn-primary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/find')}
            >
              Consult MotoSage
            </motion.button>
          </motion.div>

          <motion.div
            className="home-hero-image"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <img src={superbikeImg} alt="Superbike Hero" />
          </motion.div>
        </div>

        
      </div>
    </div>
  );
}

export default Home;
