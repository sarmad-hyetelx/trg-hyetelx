import ProtectedRoute from 'routes/ProtectedRoutes';
import PageLayout from 'views/PageLayout';
import Login from 'views/Login/Login';
import LandingPage from 'views/LandingPage';
import { salesRoutes } from './saleRoutes';
import { qaRoutes } from './qaRoutes';
import { cstRoutes } from './cstRoutes';
import { employeeRoutes } from './emloyeeRoutes';
import DashBoard from 'views/Dashboard';
import RoleBasedRoute from 'routes/RoleBasedRoutes';
import ForgotPassword from 'views/Login/ForgotPassword';
import ResetPassword from 'views/Login/ResetPassword';
import SalaryView from 'views/Salary/SalaryView';
import { coordinationRoutes } from './coordinationRoutes';
import EmployeeSalary from 'views/Salary';
import EmployeeList from 'views/Salary/EmployeeList';
import CreateSalary from 'views/Salary/Create';

export const routes = [
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
  },
  {
    path: '/reset-password',
    element: <ResetPassword />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <PageLayout />,
        children: [
          {
            path: '/dashboard',
            element: (
              <RoleBasedRoute allowedRoles={['ceo']}>
                <DashBoard />
              </RoleBasedRoute>
            ),
          },
          {
            path: '/self-salary',
            element: (
              <RoleBasedRoute allowedRoles={['hr', 'ceo', 'operationsManager', 'coordinationManager']}>
                <SalaryView />
              </RoleBasedRoute>
            ),
            handle: { breadcrumb: ['Self Salary'] },
          },
          {
            path: 'salaries',
            element: (
              <RoleBasedRoute allowedRoles={['qaDirector', 'ceo', 'qaDirector']}>
                <EmployeeSalary />
              </RoleBasedRoute>
            ),
            handle: { breadcrumb: 'Employee Salaries' },
            children: [
              {
                index: true,
                element: <EmployeeList />
              },
              {
                path: 'create-salary',
                element: <CreateSalary />,
                handle: { breadcrumb: 'Create Salary' },
              },
              {
                path: 'view-salaries',
                element: <SalaryView />,
                handle: { breadcrumb: 'View Employee Salary' },
              },
            ]
          },
          salesRoutes,
          qaRoutes,
          cstRoutes,
          employeeRoutes,
          coordinationRoutes
        ],
      },
    ],
  },
];
