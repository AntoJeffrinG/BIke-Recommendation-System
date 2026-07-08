import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { QUESTIONS } from '../data/questions';

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
  }),
};

function Quiz() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null));
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalSteps = QUESTIONS.length + 1; // questions + additional info
  const isAdditionalStep = currentStep === QUESTIONS.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const handleSelect = (choice) => {
    const newAnswers = [...answers];
    newAnswers[currentStep] = choice;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (!isAdditionalStep && !answers[currentStep]) return;
    setDirection(1);
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:5001/api/recommend', {
        answers,
        additional_info: additionalInfo,
      });
      navigate('/results', { state: { bikes: res.data.bikes } });
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="bg-grid" />
        <div className="bg-glow" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />

        <motion.div
          className="loading-page"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="loader-container">
            <div className="spinner" />
            <h2>Finding bikes tailored for you</h2>
            <p>Our AI is searching across top Indian bike portals<span className="loading-dots"></span></p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '8px' }}>
              This may take 20–30 seconds
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="bg-grid" />
      <div className="bg-glow" style={{ top: '-100px', right: '-100px', opacity: 0.4 }} />

      <nav className="navbar">
        <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="accent">Moto</span>Sage AI
        </div>
        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/find">Find My Ride</a>
        </div>
      </nav>

      <div className="quiz-page">
        <div className="quiz-progress">
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-text">
            <span>Question {Math.min(currentStep + 1, QUESTIONS.length)} of {QUESTIONS.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            className="quiz-card"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {!isAdditionalStep ? (
              <>
                <h2>{QUESTIONS[currentStep].question}</h2>
                <div className="options-list">
                  {QUESTIONS[currentStep].choices.map((choice, idx) => (
                    <motion.button
                      key={idx}
                      className={`option-btn ${answers[currentStep] === choice ? 'selected' : ''}`}
                      onClick={() => handleSelect(choice)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      {choice}
                    </motion.button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2>Anything else we should know?</h2>
                <div className="additional-input">
                  <textarea
                    placeholder="E.g. I'm 5'6&quot;, prefer disc brakes, want Bluetooth connectivity, prefer a specific color..."
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                  />
                  <p className="skip-text">This is optional — feel free to skip</p>
                </div>
              </>
            )}

            {error && (
              <p style={{ color: '#ff4444', marginTop: '16px', fontSize: '0.9rem' }}>{error}</p>
            )}

            <div className="quiz-nav">
              {currentStep > 0 ? (
                <button className="btn-back" onClick={handleBack}>
                  ← Back
                </button>
              ) : (
                <div />
              )}

              <motion.button
                className="btn-primary"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleNext}
                style={{
                  opacity: !isAdditionalStep && !answers[currentStep] ? 0.4 : 1,
                  pointerEvents: !isAdditionalStep && !answers[currentStep] ? 'none' : 'auto',
                  padding: '14px 36px',
                  fontSize: '1rem',
                }}
              >
                {currentStep === totalSteps - 1 ? 'Find My Ride' : 'Next →'}
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default Quiz;
