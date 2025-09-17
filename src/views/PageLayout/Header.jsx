import React, { useState, useEffect } from 'react';
import { useMatches } from 'react-router-dom';
import { Dropdown, Layout } from 'antd';
import { BreadCrumbs } from 'components/BreadCrumb';
import ProfilePicture from 'assets/images/avatar.png';
import { ReactComponent as BellIcon } from 'assets/images/bellicon.svg'
import GlobalNotification from 'views/PageLayout/Notification.jsx.jsx';
import { Switch } from 'antd';
import { BulbOutlined, MoonOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from 'features/authentication/authSlice';
import { formatRoleName } from 'utils/formatters';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';

const { Header } = Layout;

// Its the Header component that is display at the top of the page and is reponsible for diplaying breadCrumbs and other profile related data. Its also responsible for the displaying the notfiactaions menu of the page.

const HeaderMenu = ({ theme, onToggle }) => {
  const matches = useMatches();
  const dispatch = useDispatch();

  const [notifications, setNotifications] = useState([]);
  const [isDark, setIsDark] = useState(theme === 'dark')

  const loggedInUserId = useSelector((state) => state.auth.user?.id);
  const userRole = useSelector((state) => state.auth.user?.role || '');

  useEffect(() => {
    if (userRole === 'ceo') {
      subscribeUser("ceo_system_activities", null, false);
    }
  }, [])

  const { messages, subscribeUser } = useWebSocket();
  const componentKey = "headerMenuNotifications";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;
      const { entityType, data, userId } = msg;

      if (!msgId || isProcessed(componentKey, msgId)) return;

      // --- SALE DEPARTMENT
      if (entityType === "saleDepartment" && loggedInUserId === userId) {
        setNotifications((prev) => [
          { id: msgId, message: `New lead: ${data.lead_name || "Unnamed"} | Status: ${data.status || "N/A"}` },
          ...prev.slice(0, 9),
        ]);
      }

      // --- QA MANAGER
      if (entityType === "qaManager" && userRole === "qaManager") {
        setNotifications((prev) => [
          { id: msgId, message: `New Client: ${data.client_name || "Unnamed"} transferred to QA Department` },
          ...prev.slice(0, 9),
        ]);
      }

      if (entityType === "qaManagerLeadAccepted" && loggedInUserId !== data.qa_manager_id) {
        setNotifications((prev) => [
          { id: msgId, message: `Client ${data.client_name || "Unnamed"} was accepted by another manager` },
          ...prev.slice(0, 9),
        ]);
      }

      // --- QA EXECUTIVE ASSIGN
      if ((entityType === "qaManagerToExecutive" || entityType === "qaManagerToCstExecutive") && loggedInUserId === userId) {
        setNotifications((prev) => [
          { id: msgId, message: `New Client: ${data.client_name || "Unnamed"} is assigned to you` },
          ...prev.slice(0, 9),
        ]);
      }

      if (entityType === "qaManager" && userRole === "coordinationManager") {
        setNotifications((prev) => [
          { id: msgId, message: `New Client: ${data.client_name || "Unnamed"} transferred to QA Department` },
          ...prev.slice(0, 9),
        ]);
      }

      // --- CST MANAGER ASSIGN
      if (entityType === "cstManagerToCstExecutive" && loggedInUserId === userId) {
        setNotifications((prev) => [
          { id: msgId, message: `New Client: ${data.client_name || "Unnamed"} is assigned to you` },
          ...prev.slice(0, 9),
        ]);
      }

      // --- CEO SYSTEM ACTIVITIES
      if (entityType === "ceo_system_activities" && userRole === 'ceo') {
        setNotifications((prev) => [
          { id: msgId, message: data.description },
          ...prev.slice(0, 9),
        ]);
      }

      // --- SALE MANAGEMENT
      if ((entityType === "saleManagementFronterDepartment" || entityType === "saleManagementCloserDepartment") &&
        ['saleDirector', 'saleManager', 'coordinationManager'].includes(userRole)) {
        setNotifications((prev) => [
          { id: msgId, message: `New lead: ${data.lead_name || "Unnamed"} | Status: ${data.status || "N/A"}` },
          ...prev.slice(0, 9),
        ]);
      }

      // --- MANAGER DEPARTMENT
      if (entityType === "managerDeparment" &&
        ['qaDirector', 'coordinationManager'].includes(userRole)) {
        setNotifications((prev) => [
          { id: msgId, message: `New Client: ${data.client_name || "Unnamed"} transferred to QA Department` },
          ...prev.slice(0, 9),
        ]);
      }

      // Mark as processed for this component
      markProcessed(componentKey, msgId);
    });
  }, [messages, loggedInUserId, userRole, markProcessed, isProcessed]);

  const handleDismiss = (id) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const breadcrumbItems = matches
    .filter(match => match.handle?.breadcrumb)
    .map(match => ({
      title: match.handle.breadcrumb,
      path: match.pathname,
    }));

  const rawUserRole = useSelector((state) => state.auth.user?.role || '');
  const readableRole = formatRoleName(rawUserRole);
  const employeeEmail = useSelector((state) => state.auth.user?.email || '');

  const items = [
    {
      label: (
        <div className="flex flex-col text-sm">
          <span className="text-[#03726C] dark:text-deepTeal">{employeeEmail}</span>
        </div>
      ),
      key: 'user-info',
    },
    {
      type: 'divider',
    },
    {
      label: (
        <span className="text-gray-700 dark:text-white text-sm">
          Role: {readableRole}
        </span>
      ),
      key: 'role',
    },
    {
      type: 'divider',
    },
    {
      label: (
        <span className="text-red-600 dark:text-red-400 text-sm">
          Logout
        </span>
      ),
      key: 'logout',
      onClick: () => dispatch(logout()),
    },
  ];

  return (
    <Header className="flex flex-col sm:flex-row sm:justify-between items-center gap-2 sm:gap-0 px-4 sm:px-6 h-auto sm:h-16 bg-white shadow z-10 dark:bg-gray-900">
      {/* Left side: Breadcrumbs */}
      <div className="w-full sm:w-auto flex justify-center sm:justify-start">
        <div className="min-h-[48px] w-full sm:w-auto flex items-center px-4 sm:px-6  ">
          <BreadCrumbs items={breadcrumbItems} />
        </div>
      </div>

      {/* Right side: Icons and notifications */}
      <div className="flex items-center gap-3 ml-32">
        <Switch
          checked={isDark}
          onChange={checked => setIsDark(checked)}
          checkedChildren={<BulbOutlined />}
          unCheckedChildren={<MoonOutlined />}
          onClick={onToggle}
        />

        <div className="mt-2">
          <GlobalNotification
            notificationIcon={<BellIcon style={{ width: '20px', height: '20px' }} className='text-[#014B4F] dark:text-white' />}
            notifications={notifications}
            onDismiss={handleDismiss}
          />
        </div>
        <div className='cursor-pointer'>
          <Dropdown
            menu={{ items }}
            trigger={['click']}
          >
            <img
              src={ProfilePicture}
              alt="Profile Avatar"
              className="w-8 h-8 rounded-full cursor-pointer"
            />
          </Dropdown>

        </div>
      </div>
    </Header>
  );
};

export default HeaderMenu;
