import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const RoleBasedRoute = ({ allowedRoles = [], children }) => {
  const userRole = useSelector((state) => state.auth.user.role) || '';

  // Check if user has at least one allowed role
  const hasAccess = allowedRoles.includes(userRole);

  if (!hasAccess) {
    // Redirect if no access
    return <Navigate to="/" replace />;
  }

  return children;
};

export default RoleBasedRoute;
