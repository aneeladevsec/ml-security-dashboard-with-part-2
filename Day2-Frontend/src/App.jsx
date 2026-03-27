import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// API URL from environment variable
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [stats, setStats] = useState({
    total_scans: 0,
    high_risk: 0,
    low_risk: 0,
    average_confidence: 0
  });
  const [loading, setLoading] = useState(true);
  const [apiStatus, setApiStatus] = useState('checking');

  // Features state
  const [features, setFeatures] = useState(Array(10).fill(0.5));
  const [prediction, setPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);

  // Load stats on mount
  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000); // 10 sec refresh
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/stats`);
      setStats(response.data);
      setApiStatus('online');
    } catch (err) {
      console.error('API Error:', err);
      setApiStatus('offline');
    } finally {
      setLoading(false);
    }
  };

  const handlePredict = async () => {
    setPredicting(true);
    setPrediction(null);
    
    try {
      const response = await axios.post(`${API_URL}/api/predict`, {
        features: features
      });
      
      setPrediction(response.data);
      fetchStats(); // Refresh stats
    } catch (err) {
      alert('Error: ' + (err.response?.data?.error || err.message));
    } finally {
      setPredicting(false);
    }
  };

  const handleFeatureChange = (index, value) => {
    const newFeatures = [...features];
    newFeatures[index] = parseFloat(value) || 0;
    setFeatures(newFeatures);
  };

  const setRandomValues = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/random`);
      setFeatures(response.data.features);
    } catch {
      // Fallback if API fails
      const random = Array(10).fill(0).map(() => Math.round(Math.random() * 100) / 100);
      setFeatures(random);
    }
  };

  const setHighRisk = () => {
    const high = Array(10).fill(0).map(() => 0.7 + Math.random() * 0.3);
    setFeatures(high.map(v => Math.round(v * 100) / 100));
  };

  const setLowRisk = () => {
    const low = Array(10).fill(0).map(() => Math.random() * 0.3);
    setFeatures(low.map(v => Math.round(v * 100) / 100));
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Connecting to AI Security API...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {/* Header */}
      <header className="header">
        <h1>🔒 AI Security Dashboard</h1>
        <div className={`status ${apiStatus}`}>
          {apiStatus === 'online' ? '🟢 Online' : '🔴 Offline'}
        </div>
      </header>

      {/* Stats Cards */}
      <section className="stats-section">
        <h2>Security Overview</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon">🔍</span>
            <div>
              <h3>Total Scans</h3>
              <p className="stat-value">{stats.total_scans}</p>
            </div>
          </div>
          
          <div className="stat-card danger">
            <span className="stat-icon">⚠️</span>
            <div>
              <h3>High Risk</h3>
              <p className="stat-value">{stats.high_risk}</p>
            </div>
          </div>
          
          <div className="stat-card safe">
            <span className="stat-icon">✅</span>
            <div>
              <h3>Low Risk</h3>
              <p className="stat-value">{stats.low_risk}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <span className="stat-icon">🎯</span>
            <div>
              <h3>Confidence</h3>
              <p className="stat-value">{((stats.average_confidence || 0) * 100).toFixed(0)}%</p>
            </div>
          </div>
        </div>
      </section>

      {/* Prediction Form */}
      <section className="prediction-section">
        <h2>🧪 Test Security Risk</h2>
        <p>Enter 10 security features (0.0 - 1.0) or use quick actions:</p>
        
        <div className="quick-actions">
          <button onClick={setRandomValues} className="btn btn-secondary">
            🎲 Random
          </button>
          <button onClick={setHighRisk} className="btn btn-danger">
            ⚠️ High Risk Test
          </button>
          <button onClick={setLowRisk} className="btn btn-success">
            ✅ Low Risk Test
          </button>
        </div>

        <div className="features-grid">
          {features.map((value, index) => (
            <div key={index} className="feature-input">
              <label>Feature {index + 1}</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={value.toFixed(2)}
                onChange={(e) => handleFeatureChange(index, e.target.value)}
              />
            </div>
          ))}
        </div>

        <button 
          onClick={handlePredict}
          disabled={predicting || apiStatus === 'offline'}
          className="predict-btn"
        >
          {predicting ? 'Analyzing...' : '🔍 Predict Now'}
        </button>

        {/* Results */}
        {prediction && (
          <div className={`result-card ${prediction.risk_level.toLowerCase()}`}>
            <h3>Prediction Result</h3>
            <div className="result-row">
              <span>Risk Level:</span>
              <strong className={prediction.prediction === 1 ? 'text-danger' : 'text-success'}>
                {prediction.risk_level === 'HIGH' ? '⚠️ HIGH RISK' : '✅ LOW RISK'}
              </strong>
            </div>
            <div className="result-row">
              <span>Confidence:</span>
              <strong>{(prediction.confidence * 100).toFixed(2)}%</strong>
            </div>
            <div className="result-row">
              <span>Risk Score:</span>
              <strong>{(prediction.risk_score * 100).toFixed(2)}%</strong>
            </div>
            <div className="result-meta">
              Model: {prediction.model_version} | {new Date(prediction.timestamp).toLocaleTimeString()}
            </div>
          </div>
        )}
      </section>

      <footer>
        <p>Built by Aneela Ameen | Day 2/10 Challenge</p>
        <p className="api-url">API: {API_URL}</p>
      </footer>
    </div>
  );
}

export default App;
