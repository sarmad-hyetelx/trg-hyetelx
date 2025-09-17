import Employee from 'views/Employee';
import EmployeeForm from 'views/Employee/Create';
import EmployeeTable from 'views/Employee/List';
import RoleBasedRoute from 'routes/RoleBasedRoutes';


export const employeeRoutes = {
  path: 'employee',
  element: (
    <RoleBasedRoute allowedRoles={['hr', 'ceo', 'operationsManager']}>
      <Employee />
    </RoleBasedRoute>
  ),
  handle: { breadcrumb: 'Employees' },
  children: [
    {
      index: true,
      element: <EmployeeTable />
    },
    {
      path: 'create',
      element: (
        <EmployeeForm />
      ),
      handle: { breadcrumb: 'Create Employee' },
    },
    {
      path: ':id/edit',
      element: <EmployeeForm />,
      handle: { breadcrumb: 'Edit Employee' },
    },
  ]
}