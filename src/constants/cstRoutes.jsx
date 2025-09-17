import CstDepartment from 'views/CstDepartment';
import CstExective from 'views/CstDepartment/CstExecutive';
import CstExecutiveList from 'views/CstDepartment/CstExecutive/CstExectiveList';
import OnBoardingNotes from 'views/CstDepartment/CstExecutive/OnBoardingNotes';
import CstManager from 'views/CstDepartment/CstManager';
import EmployeeList from 'views/Salary/EmployeeList';
import EmployeeSalary from 'views/Salary';
import CreateSalary from 'views/Salary/Create';
import SalaryView from 'views/Salary/SalaryView';
import RoleBasedRoute from 'routes/RoleBasedRoutes';
import CstFeedbackList from 'views/QaDepartment/QaExective/CstFeedback';
import CstManagerList from 'views/CstDepartment/CstManager/CstManagerList';
import ClientFileView from 'views/SalesDepartment/Closer/ClientFileView';
import ClientFile from 'views/QaDepartment/ClientFile';

export const cstRoutes = {
  path: 'cst-department',
  element: <CstDepartment />,
  handle: { breadcrumb: 'CST Department' },
  children: [
    {
      path: 'cst-exective',
      element: (
        <RoleBasedRoute allowedRoles={['cstExecutive']}>
          <CstExective />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'CST Exective' },
      children: [
        {
          index: true,
          element: <CstExecutiveList />,
        },
        {
          path: 'client-file',
          element: <ClientFile />,
          handle: { breadcrumb: 'Client File' },
        },
        {
          path: 'boarding-notes',
          element: <OnBoardingNotes />,
          handle: { breadcrumb: 'On Boarding Notes' },
        },
        {
          path: 'edit-boarding-notes',
          element: <OnBoardingNotes />,
          handle: { breadcrumb: 'Edit Boarding Notes' },
        },
      ],
    },
    {
      path: 'cst-manager',
      element: (
        <RoleBasedRoute allowedRoles={['cstManager', 'ceo', 'operationsManager', 'cstDirector']}>
          <CstManager />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'Role-Based' },
      children: [
        {
          index: true,
          element: <CstManagerList />,
        },
        {
          path: 'cst-feedback',
          element: <CstFeedbackList />,
          handle: { breadcrumb: 'CST FeedBack' },
        },
        {
          path: 'boarding-notes',
          element: <OnBoardingNotes />,
          handle: { breadcrumb: 'On Boarding Notes' },
        },
        {
          path: 'view',
          element: <ClientFileView />,
          handle: { breadcrumb: ['Client File'] },
        },
      ]
    },
    {
      path: 'self-salary',
      element: (
        <RoleBasedRoute allowedRoles={['cstExecutive', 'cstManager', 'cstDirector']}>
          <SalaryView />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'Self Salary' },
    },
    {
      path: 'salaries',
      element: (
        <RoleBasedRoute allowedRoles={['cstDirector', 'ceo']}>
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
