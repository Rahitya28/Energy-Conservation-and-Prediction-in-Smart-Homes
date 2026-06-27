import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const API_BASE_URL = 'http://127.0.0.1:5000/api';

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tomorrow, setTomorrow] = useState(null);
  const [simulationReduction, setSimulationReduction] = useState(0);

  useEffect(() => {
    fetchHistory();
    fetchTomorrow();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/get-history`);
      if (response.data.history) {
        setHistory(response.data.history.reverse());
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTomorrow = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/predict-tomorrow`);
      if (response.data) {
        setTomorrow(response.data);
      }
    } catch (error) {
      console.error('Error fetching tomorrow prediction:', error);
    }
  };

  const getPredictionBadge = (category) => {
    const cls = category === 'High' ? 'badge-high' : category === 'Medium' ? 'badge-medium' : 'badge-low';
    return <span className={`badge ${cls}`}>{category}</span>;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading intelligent dashboard...</div>;

  const latestData = history.length > 0 ? history[history.length - 1] : null;

  // Chart Data Preparation
  const chartLabels = history.map((_, i) => `Log ${i + 1}`);
  const acData = history.map(d => d.ac_hours);
  const lightsData = history.map(d => d.lights_hours);
  const applianceData = history.map(d => d.appliance_hours);
  const energyTrendData = history.map(d => d.energy_kwh || 0);

  const barChartData = {
    labels: chartLabels,
    datasets: [
      { label: 'AC (h)', data: acData, backgroundColor: 'rgba(59, 130, 246, 0.6)' },
      { label: 'Lights (h)', data: lightsData, backgroundColor: 'rgba(245, 158, 11, 0.6)' },
      { label: 'Appliances (h)', data: applianceData, backgroundColor: 'rgba(16, 185, 129, 0.6)' }
    ],
  };

  const lineChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Energy Consumption (kWh)',
        data: energyTrendData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const pieChartData = latestData ? {
    labels: ['AC', 'Lights', 'Appliances'],
    datasets: [
      {
        data: [
          latestData.ac_hours * 1.5,
          latestData.lights_hours * 0.1,
          latestData.appliance_hours * 1.0
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(16, 185, 129, 0.7)'
        ],
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
      }
    ]
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#f8fafc', font: { family: 'Outfit' } } }
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
    }
  };

  // Simulation Logic
  const simOriginalEnergy = latestData ? latestData.energy_kwh : 0;
  const simReducedEnergy = latestData ? Math.max(0, (Math.max(0, latestData.ac_hours - simulationReduction) * 1.5) + (latestData.lights_hours * 0.1) + (latestData.appliance_hours * 1.0)) : 0;
  const savings = simOriginalEnergy - simReducedEnergy;
  const costSavings = savings * 6;

  return (
    <div style={{ paddingBottom: '40px' }}>
      <h2 style={{ marginBottom: '30px' }}>Energy Intelligence Dashboard</h2>
      
      {latestData ? (
        <>
          {/* Top Metrics Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <div className="glass-panel" style={{ textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Total Energy Usage</span>
              <h1 style={{ margin: '10px 0', fontSize: '2.5rem' }}>{latestData.energy_kwh} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>kWh</span></h1>
            </div>
            <div className="glass-panel" style={{ textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Estimated Cost</span>
              <h1 style={{ margin: '10px 0', fontSize: '2.5rem', color: '#f59e0b', WebkitTextFillColor: '#f59e0b' }}>₹{latestData.cost}</h1>
            </div>
            <div className="glass-panel" style={{ textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Eco Efficiency Score</span>
              <h1 style={{ margin: '10px 0', fontSize: '2.5rem', color: getScoreColor(latestData.eco_score), WebkitTextFillColor: getScoreColor(latestData.eco_score) }}>
                {latestData.eco_score}<span style={{ fontSize: '1rem' }}>/100</span>
              </h1>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px', marginBottom: '30px' }}>
            <div className="glass-panel">
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', marginBottom: '15px' }}>AI Energy Analysis & Alerts</h3>
              
              {latestData.alerts && latestData.alerts.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  {latestData.alerts.map((alert, i) => (
                    <div key={i} style={{ background: 'rgba(239, 68, 68, 0.15)', borderLeft: '4px solid #ef4444', padding: '12px', borderRadius: '8px', marginBottom: '10px', color: '#fecaca', fontSize: '0.95rem' }}>
                      ⚠️ {alert}
                    </div>
                  ))}
                </div>
              )}

              <div style={{ marginTop: '10px' }}>
                <strong style={{ color: '#3b82f6' }}>Prolog Suggestions:</strong>
                <ul style={{ marginTop: '10px', paddingLeft: '20px' }}>
                  {latestData.suggestions && latestData.suggestions.length > 0 ? (
                    latestData.suggestions.map((sug, i) => <li key={i} style={{ marginBottom: '8px', color: '#f8fafc' }}>{sug}</li>)
                  ) : (
                    <li style={{ color: '#94a3b8' }}>Optimization complete. Your current usage follows eco-friendly patterns.</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h3 style={{ textAlign: 'center', marginBottom: '15px' }}>Usage Distribution</h3>
              <div style={{ height: '200px' }}>
                <Pie data={pieChartData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#f8fafc' } } } }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '20px', marginBottom: '30px' }}>
             <div className="glass-panel">
                <h3>What-If Simulator</h3>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '10px 0' }}>See how much you can save by reducing usage.</p>
                <div style={{ marginTop: '15px' }}>
                  <label style={{ fontSize: '0.9rem' }}>Reduce AC usage by (hours): {simulationReduction}h</label>
                  <input 
                    type="range" min="0" max={latestData.ac_hours} step="0.5" 
                    value={simulationReduction} 
                    onChange={(e) => setSimulationReduction(Number(e.target.value))}
                    style={{ margin: '15px 0' }}
                  />
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '15px', borderRadius: '12px', border: '1px dashed rgba(59, 130, 246, 0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span>New Energy:</span> <strong>{simReducedEnergy.toFixed(2)} kWh</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}>
                      <span>Monthly Est. Savings:</span> <strong>₹{(costSavings * 30).toFixed(0)}</strong>
                    </div>
                  </div>
                </div>
             </div>

             <div className="glass-panel">
                <h3 style={{ marginBottom: '15px' }}>Consumption Trend (kWh)</h3>
                <div style={{ height: '220px' }}>
                  <Line data={lineChartData} options={chartOptions} />
                </div>
             </div>
          </div>

          {tomorrow && (
            <div className="glass-panel" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(16, 185, 129, 0.1))' }}>
              <h3 style={{ marginBottom: '10px' }}>🔮 Future Forecast Prediction</h3>
              <p>
                Tomorrow is expected to be <strong>{tomorrow.forecast}</strong>. Based on your trend, AI predicts a 
                <span style={{ margin: '0 10px' }}>{getPredictionBadge(tomorrow.prediction_category)}</span> 
                consumption level.
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="glass-panel">
          <h3>No Data Available</h3>
          <p style={{ marginTop: '10px', color: '#94a3b8' }}>Please use the "Log Energy Usage" form to start tracking your smart home metrics.</p>
        </div>
      )}

      {history.length > 0 && (
        <div className="glass-panel" style={{ marginTop: '20px' }}>
          <h3 style={{ marginBottom: '15px' }}>Combined Hours Metric</h3>
          <div style={{ height: '300px' }}>
            <Bar options={{ ...chartOptions, scales: { ...chartOptions.scales, x: { stacked: true }, y: { stacked: true } } }} data={barChartData} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
