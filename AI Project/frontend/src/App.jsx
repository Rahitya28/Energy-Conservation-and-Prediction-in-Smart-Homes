import React from 'react'
import { Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import InputForm from './pages/InputForm'
import History from './pages/History'

function App() {
  return (
    <div className="app-container">
      <nav className="sidebar">
        <div className="logo">
          <h1>EcoSmart AI</h1>
        </div>
        
        <NavLink 
          to="/" 
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          end
        >
          Dashboard
        </NavLink>
        <NavLink 
          to="/add" 
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Log Energy Usage
        </NavLink>
        <NavLink 
          to="/history" 
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          History Logs
        </NavLink>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/add" element={<InputForm />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
