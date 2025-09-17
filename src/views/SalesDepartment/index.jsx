import React from 'react';
import { Outlet } from 'react-router-dom';

// SaleManager component — serves as the layout wrapper for all Sales Manager-related nested routes.
// Renders the appropriate child route using React Router's <Outlet />.

export default function SaleManager() {

  return (
    <>
      <Outlet />
    </>
  );
}
