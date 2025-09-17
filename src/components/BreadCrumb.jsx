import React from 'react';
import { Breadcrumb } from 'antd';
import { Link, useMatches } from 'react-router-dom';
import { useSelector } from 'react-redux';

export const BreadCrumbs = () => {
  const matches = useMatches();
  const role = useSelector((state) => state.auth.user?.role || '');

  // Format the role properly (e.g., "Sale Manager" instead of "saleManager")
  const formatRole = (role) =>
  role
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (char) => char.toUpperCase());

  const formattedItems = matches
    .filter((match) => match.handle?.breadcrumb)
    .map((match, index, arr) => {
      const isLast = index === arr.length - 1;

      // If the breadcrumb is 'Role-Based', replace with formatted user role
      const label =
        match.handle.breadcrumb === 'Role-Based'
          ? formatRole(role)
          : match.handle.breadcrumb;

      return {
        title: isLast ? (
          label
        ) : (
          <Link to={match.pathname}>{label}</Link>
        ),
      };
    });

  return (
    <div className="dark:text-white">
      <Breadcrumb items={formattedItems} separator=">>" />
    </div>
  );
};

