import React from 'react';
import { Outlet } from 'react-router-dom';

// Its the view of the qadepartment that is responsible for qamanager or qaexecutive views that are child views.
export default function QaDepartment() {
  return (
    <>
      <Outlet />
    </>
  );
}
