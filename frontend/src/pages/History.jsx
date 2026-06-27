import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:5000/api';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/get-history`);
      if (response.data.history) {
        setHistory(response.data.history);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const getPredictionBadge = (category) => {
    const cls = category === 'High' ? 'badge-high' : category === 'Medium' ? 'badge-medium' : 'badge-low';
    return <span className={`badge ${cls}`}>{category}</span>;
  };

  const handleDeleteSingle = async (id) => {
    if (window.confirm('Are you sure you want to delete this log?')) {
      try {
        await axios.delete(`${API_BASE_URL}/delete-log/${id}`);
        setHistory(prev => prev.filter(item => item._id !== id));
        setSelectedIds(prev => prev.filter(selId => selId !== id));
        showToast('Log deleted successfully');
      } catch (error) {
        showToast('Failed to delete log', 'error');
      }
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected logs?`)) {
      try {
        await axios.post(`${API_BASE_URL}/delete-multiple-logs`, { ids: selectedIds });
        setHistory(prev => prev.filter(item => !selectedIds.includes(item._id)));
        setSelectedIds([]);
        showToast('Selected logs deleted successfully');
      } catch (error) {
        showToast('Failed to delete selected logs', 'error');
      }
    }
  };

  const handleDeleteAll = async () => {
    if (history.length === 0) return;
    if (window.confirm('CRITICAL: This will delete all logs permanently. Are you sure?')) {
      try {
        await axios.delete(`${API_BASE_URL}/delete-all-logs`);
        setHistory([]);
        setSelectedIds([]);
        showToast('All logs deleted permanently');
      } catch (error) {
        showToast('Failed to clear logs', 'error');
      }
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(history.map(item => item._id));
    } else {
      setSelectedIds([]);
    }
  };

  if (loading) return <div style={{padding: '20px'}}>Loading history logs...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Energy History Logs</h2>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          {selectedIds.length > 0 && (
            <button 
              onClick={handleDeleteSelected}
              className="btn-primary"
              style={{ background: 'rgba(239, 68, 68, 0.8)', padding: '8px 16px', fontSize: '0.9rem', width: 'auto' }}
            >
              Delete Selected ({selectedIds.length})
            </button>
          )}
          <button 
            onClick={handleDeleteAll}
            className="btn-primary"
            style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '8px 16px', fontSize: '0.9rem', width: 'auto' }}
          >
            Delete All Logs
          </button>
        </div>
      </div>

      {message.text && (
        <div style={{ 
          padding: '12px 20px', 
          borderRadius: '8px', 
          marginBottom: '20px',
          background: message.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
          color: message.type === 'error' ? '#fecaca' : '#d1fae5',
          border: `1px solid ${message.type === 'error' ? '#ef4444' : '#10b981'}`
        }}>
          {message.text}
        </div>
      )}

      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        {history.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>No history records found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll} 
                    checked={selectedIds.length === history.length && history.length > 0} 
                    style={{ width: '18px', height: '18px', cursor: 'pointer', marginTop: '0' }}
                  />
                </th>
                <th>Date</th>
                <th>AC (h)</th>
                <th>Lights (h)</th>
                <th>Appliance (h)</th>
                <th>Energy (kWh)</th>
                <th>Cost (₹)</th>
                <th>Weather</th>
                <th>Prediction</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map((record) => (
                <tr key={record._id} style={{ background: selectedIds.includes(record._id) ? 'rgba(59, 130, 246, 0.05)' : 'transparent' }}>
                  <td>
                    <input 
                      type="checkbox" 
                      checked={selectedIds.includes(record._id)}
                      onChange={() => handleSelectRow(record._id)}
                      style={{ width: '18px', height: '18px', cursor: 'pointer', marginTop: '0' }}
                    />
                  </td>
                  <td>{new Date(record.timestamp).toLocaleString()}</td>
                  <td>{record.ac_hours}</td>
                  <td>{record.lights_hours}</td>
                  <td>{record.appliance_hours}</td>
                  <td><strong>{record.energy_kwh}</strong></td>
                  <td style={{ color: '#f59e0b' }}>₹{record.cost}</td>
                  <td>{record.weather}</td>
                  <td>{getPredictionBadge(record.prediction)}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button 
                      onClick={() => handleDeleteSingle(record._id)}
                      title="Delete this log"
                      style={{ 
                        background: 'transparent', 
                        border: 'none', 
                        fontSize: '1.2rem', 
                        cursor: 'pointer',
                        padding: '4px',
                        borderRadius: '4px',
                        transition: 'background 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
                      onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default History;
