import React from 'react';
import { Outlet } from 'react-router-dom';

// Its the parent view of the Cst Departmnet that render it child views
export default function CstDepartment() {

  return (
    <>
      <Outlet />
    </>
  );
}
