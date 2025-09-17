import QaDepartment from 'views/QaDepartment';
import QaExective from 'views/QaDepartment/QaExective';
import QaManager from 'views/QaDepartment/QaManager';
import CstFeedbackList from 'views/QaDepartment/QaExective/CstFeedback';
import CloserForm from 'views/SalesDepartment/Closer/CloserForm';
import QaMansgerList from 'views/QaDepartment/QaManager/QaManagerList';
import QaExectiveList from 'views/QaDepartment/QaExective/QaExectiveList';
import EmployeeSalary from 'views/Salary';
import CreateSalary from 'views/Salary/Create';
import EmployeeList from 'views/Salary/EmployeeList';
import SalaryView from 'views/Salary/SalaryView';
import RoleBasedRoute from 'routes/RoleBasedRoutes';
import OnBoardingNotes from 'views/CstDepartment/CstExecutive/OnBoardingNotes';
import ClientFile from 'views/QaDepartment/ClientFile';

export const qaRoutes = {
  path: 'qa-department',
  element: <QaDepartment />,
  handle: { breadcrumb: 'Q/A Department' },
  children: [
    {
      path: 'qa-exective',
      element: (
        <RoleBasedRoute allowedRoles={['qaExecutive']}>
          <QaExective />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'Q/A Exective' },
      children: [
        {
          index: true,
          element: <QaExectiveList />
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
          path: 'edit-boarding-notes',
          element: <OnBoardingNotes />,
          handle: { breadcrumb: 'Edit Boarding Notes' },
        },
        {
          path: 'edit-file',
          element: <ClientFile />,
          handle: { breadcrumb: ['Edit File'] },
        },
      ],
    },
    {
      path: 'qa-manager',
      element: (
        <RoleBasedRoute allowedRoles={['qaManager', 'ceo', 'operationsManager', 'qaDirector']}>
          <QaManager />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'Role-Based' },
      children: [
        {
          index: true,
          element: <QaMansgerList />,
        },
        {
          path: 'cst-feedback',
          element: <CstFeedbackList />,
          handle: { breadcrumb: 'CST FeedBack' },
        },
        {
          path: 'edit-file',
          element: <ClientFile />,
          handle: { breadcrumb: ['Edit File'] },
        },
        {
          path: 'boarding-notes',
          element: <OnBoardingNotes />,
          handle: { breadcrumb: 'On Boarding Notes' },
        },
      ],
    },
    {
      path: 'self-salary',
      element: (
        <RoleBasedRoute allowedRoles={['qaExecutive', 'qaManager', 'qaDirector']}>
          <SalaryView />
        </RoleBasedRoute>
      ),
      handle: { breadcrumb: 'Self Salary' },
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
  ],
};
