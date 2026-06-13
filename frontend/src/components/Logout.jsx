import React, { useEffect } from 'react'
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext'

const Logout = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  return null;
}

export default Logout