import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import ToastHost from './components/Toast.jsx';
import Welcome from './pages/Welcome.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CustomerList from './pages/CustomerList.jsx';
import CustomerProfile from './pages/CustomerProfile.jsx';
import AddCustomer from './pages/AddCustomer.jsx';
import EditCustomer from './pages/EditCustomer.jsx';
import FollowUps from './pages/FollowUps.jsx';
import TodaysCalls from './pages/TodaysCalls.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  const { userName } = useApp();

  if (!userName) {
    return (
      <>
        <Welcome />
        <ToastHost />
      </>
    );
  }

  return (
    <HashRouter>
      <ToastHost />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/customers" element={<CustomerList />} />
        <Route path="/customers/new" element={<AddCustomer />} />
        <Route path="/customers/:id" element={<CustomerProfile />} />
        <Route path="/customers/:id/edit" element={<EditCustomer />} />
        <Route path="/follow-ups" element={<FollowUps />} />
        <Route path="/todays-calls" element={<TodaysCalls />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
