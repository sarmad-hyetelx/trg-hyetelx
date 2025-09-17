import CoordinationDepartment from "views/CoordinationDepartment";
import CoordinationList from "views/CoordinationDepartment/List";
import RoleBasedRoute from "routes/RoleBasedRoutes";
import CoordinationClientView from "views/CoordinationDepartment/View";
import CoordinationForm from "views/CoordinationDepartment/Form";
import { elements } from "chart.js";
import ClientHistory from "views/CoordinationDepartment/ClientHistory";
import ClientView from "views/CoordinationDepartment/ClientView";

export const coordinationRoutes = {
  path: '/coordination-department',
  element: (
    <RoleBasedRoute allowedRoles={['ceo', 'operationsManager', 'coordinationManager']}>
      <CoordinationDepartment />
    </RoleBasedRoute>
  ),
  handle: { breadcrumb: 'Coordination Department' },
  children: [
    {
      path: "clients",
      element: <ClientHistory />,
      handle: { breadcrumb: 'All Clients' },
      children: [
        {
          index: true,
          element: <CoordinationList />,
        },
        {
          path: ':id/view',
          element: <ClientView />,
          handle: { breadcrumb: 'Client' },
          children: [
            {
              index: true,
              element: <CoordinationClientView />
            },
            {
              path: 'create',
              element: <CoordinationForm />,
              handle: { breadcrumb: 'New Charge' }
            },
            {
              path: 'edit/:paymentId',
              element: <CoordinationForm />,
              handle: { breadcrumb: 'Edit Existing Charge' }
            }
          ]
        },
      ],
    }
  ]
};
