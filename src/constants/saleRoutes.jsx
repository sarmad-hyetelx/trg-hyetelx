import SaleManager from 'views/SalesDepartment';
import SaleManagerFronter from 'views/SalesDepartment/Fronter';
import SaleMangerCloser from 'views/SalesDepartment/Closer';
import CloserForm from 'views/SalesDepartment/Closer/CloserForm';
import CloserList from 'views/SalesDepartment/Closer/CloserList';
import EmployeeSalary from 'views/Salary';
import EmployeeList from 'views/Salary/EmployeeList';
import CreateSalary from 'views/Salary/Create';
import SalaryView from 'views/Salary/SalaryView';
import RoleBasedRoute from 'routes/RoleBasedRoutes';
import ClientFileView from 'views/SalesDepartment/Closer/ClientFileView';

export const salesRoutes = {
  path: 'sales-department',
  element: <SaleManager />,
  handle: { breadcrumb: 'Sales Department' },
  children: [
    {
      path: 'fronter',
      element: (
        <RoleBasedRoute allowedRoles={['fronter', 'saleManager', 'ceo', 'saleDirector', 'operationsManager']}>
          <SaleManagerFronter />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'Role-Based' },
    },
    {
      path: 'closer',
      element: (

        <RoleBasedRoute allowedRoles={['closer', 'saleManager', 'ceo', 'saleDirector', 'operationsManager']}>
          <SaleMangerCloser />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'Role-Based' },
      children: [
        {
          index: true,
          element: <CloserList />
        },
        {
          path: 'create',
          element: <CloserForm />,
          handle: { breadcrumb: ['Client File'] },
        },
        {
          path: ':id/edit',
          element: <CloserForm />,
          handle: { breadcrumb: ['Edit File'] },
        },
        {
          path: ':id/view',
          element: <ClientFileView />,
          handle: { breadcrumb: ['Client File'] },
        },
      ]
    },
    {
      path: 'self-salary',
      element: (
        <RoleBasedRoute allowedRoles={['fronter', 'closer', 'saleManager', 'ceo', 'saleDirector']}>
          <SalaryView />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'Self Salary' },
    },
    {
      path: 'salaries',
      element: (
        <RoleBasedRoute allowedRoles={['saleDirector', 'ceo']}>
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

  ],
};
