import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://127.0.0.1:5000/api';

const InputForm = () => {
  const [formData, setFormData] = useState({
    ac_hours: 0,
    lights_hours: 0,
    appliance_hours: 0,
    weather: 'Sunny',
    time_of_day: 'Day'
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('hours') ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/add-usage`, formData);
      navigate('/');
    } catch (error) {
      console.error('Error adding usage:', error);
      alert('Failed to log data. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2>Log Energy Usage</h2>
      <div className="glass-panel" style={{ marginTop: '20px' }}>
        <form onSubmit={handleSubmit}>
          
          <div style={{ marginBottom: '16px' }}>
            <label>AC Operation (Hours)</label>
            <input 
              type="number" 
              name="ac_hours" 
              min="0" max="24" step="0.5" 
              value={formData.ac_hours} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label>Lights Operation (Hours)</label>
            <input 
              type="number" 
              name="lights_hours" 
              min="0" max="24" step="0.5" 
              value={formData.lights_hours} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label>Heavy Appliances Operation (Hours)</label>
            <input 
              type="number" 
              name="appliance_hours" 
              min="0" max="24" step="0.5" 
              value={formData.appliance_hours} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label>Weather Condition</label>
            <select name="weather" value={formData.weather} onChange={handleChange}>
              <option value="Sunny">Sunny</option>
              <option value="Cloudy">Cloudy</option>
              <option value="Rainy">Rainy</option>
              <option value="Cold">Cold / Snow</option>
            </select>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label>Time of Day</label>
            <select name="time_of_day" value={formData.time_of_day} onChange={handleChange}>
              <option value="Day">Day time (6 AM - 6 PM)</option>
              <option value="Night">Night time (6 PM - 6 AM)</option>
            </select>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Processing...' : 'Analyze & Save'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default InputForm;
