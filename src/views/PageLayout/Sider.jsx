import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { ReactComponent as TheLogo } from 'assets/images/image 145.svg';
import { ReactComponent as SalesDeaprtmentLogo } from 'assets/images/Union.svg';
import { ReactComponent as EmployeeLogo } from 'assets/images/Vector.svg';
import { ReactComponent as QaDepartment } from 'assets/images/qa_department_logo.svg';
import { ReactComponent as CstDepartment } from 'assets/images/cst-department.svg';
import { ReactComponent as CoordiantaionDepartment } from 'assets/images/coordinationDepartment.svg';
import { ReactComponent as LogoutIcon } from 'assets/images/logout.svg';
import { ReactComponent as SalaryIcon } from 'assets/images/salary-sign.svg';
import {ReactComponent as DollarSign} from 'assets/images/dollarIcon.svg'
import { useDispatch, useSelector } from 'react-redux';
import { logout } from 'features/authentication/authSlice';

const { Sider } = Layout;

const menuItems = [
  {
    key: 'sales',
    icon: <SalesDeaprtmentLogo />,
    label: 'Sales Department',
    children: [
      { key: 'sales-department/fronter', label: 'Fronter', role: ['fronter', 'saleManager', 'ceo', 'saleDirector', 'operationsManager'] },
      { key: 'sales-department/closer', label: 'Closer', role: ['closer', 'saleManager', 'ceo', 'saleDirector', 'operationsManager'] },
      { key: 'sales-department/self-salary', label: 'Self Salary', role: ['fronter', 'closer', 'saleManager', 'saleDirector'] },
      { key: 'sales-department/salaries', label: 'Employee Salaries', role: ['saleDirector', 'ceo'] },
    ],
  },
  {
    key: 'qa-department',
    icon: <QaDepartment />,
    label: 'Q/A Department',
    children: [
      { key: 'qa-department/qa-exective', label: 'Q/A Exective', role: ['qaExecutive'] },
      { key: 'qa-department/qa-manager', label: 'Q/A Manager', role: ['qaManager', 'ceo', 'qaDirector', 'operationsManager'] },
      { key: 'qa-department/self-salary', label: 'Self Salary', role: ['qaExecutive', 'qaManager', 'qaDirector'] },
      { key: 'qa-department/salaries', label: 'Employee Salaries', role: ['ceo', 'qaDirector'] },
    ],
  },
  {
    key: 'cst-department',
    icon: <CstDepartment />,
    label: 'Cst Department',
    children: [
      { key: 'cst-department/cst-exective', label: 'Cst Exective', role: ['cstExecutive'] },
      { key: 'cst-department/cst-manager', label: 'Cst Manager', role: ['ceo', 'cstManager', 'cstDirector', 'operationsManager'] },
      { key: 'cst-department/self-salary', label: 'Self Salary', role: ['cstManager', 'cstExecutive', 'cstDirector'] },
      { key: 'cst-department/salaries', label: 'Employee Salaries', role: ['ceo', 'cstDirector'] },
    ],
  },
  {
    key: 'coordination-department/clients',
    icon: <CoordiantaionDepartment />,
    label: 'Coordination Manager',
    role: ['ceo', 'operationsManager', 'coordinationManager'],
  },
  {
    key: 'employee',
    icon: <EmployeeLogo />,
    label: 'Employees',
    role: ['hr', 'ceo', 'operationsManager'],
  },
  {
    key: 'salaries',
    icon: <DollarSign />,
    label: 'Management Salaries',
    role: ['ceo'],
  },
  {
    key: 'self-salary',
    icon: <SalaryIcon />,
    label: 'Self Salary',
    role: ['hr', 'ceo', 'operationsManager', 'coordinationManager'],
  },
];

const filterMenu = (items, userRoles) =>
  items
    .map(({ children, role, ...rest }) => {
      if (role && Array.isArray(role) && !role.some(r => userRoles.includes(r))) return null;
      if (role && !Array.isArray(role) && role !== '') {
        if (!userRoles.includes(role)) return null;
      }
      if (children) {
        const filteredChildren = filterMenu(children, userRoles);
        if (!filteredChildren.length) return null;
        return { ...rest, children: filteredChildren };
      }
      return rest;
    })
    .filter(Boolean);


const NavigationSider = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [openKeys, setOpenKeys] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const roles = useSelector(state => state.auth.user.role || '');

  const filteredItems = filterMenu(menuItems, roles);

  const currentPath = location.pathname.slice(1);
  const selectedKey =
    filteredItems
      .flatMap(i => (i.children ? i.children : i))
      .find(i => currentPath.startsWith(i.key))?.key || currentPath;

  const defaultOpenKey = filteredItems.find(item =>
    item.children?.some(child => currentPath.startsWith(child.key))
  )?.key;

  useEffect(() => {
    if (!collapsed && defaultOpenKey && !openKeys.includes(defaultOpenKey)) {
      setOpenKeys([defaultOpenKey]);
    }
  }, [collapsed, defaultOpenKey, openKeys]);

  const handleMenuClick = ({ key }) => navigate(`/${key}`);

  const handleCollapse = value => {
    setCollapsed(value);
    setOpenKeys(value ? [] : defaultOpenKey ? [defaultOpenKey] : []);
  };

  return (
    <Sider collapsed={collapsed} onCollapse={handleCollapse} width={200} breakpoint="lg" style={{ overflow: 'auto', scrollbarWidth: 'thin' }}>
      <div className="h-full flex flex-col justify-between">
        <div className="flex flex-col items-center mt-8">
          <TheLogo style={{ width: '80%' }} />
          {roles === 'ceo' && (
            <Link to="/dashboard">
              <h6 className="mt-8 text-[#00F8F5] text-base font-medium">Dashboard</h6>
            </Link>
          )}
          <Menu
            className={!collapsed ? 'custom-expanded' : ''}
            mode="inline"
            items={filteredItems}
            onClick={handleMenuClick}
            selectedKeys={[selectedKey]}
            openKeys={openKeys}
            onOpenChange={setOpenKeys}
            style={{ marginTop: 20, background: 'transparent' }}
          />
        </div>

        <div className="flex items-center gap-3 px-4 py-4 cursor-pointer hover:bg-deepTeal" onClick={() => dispatch(logout())}>
          <LogoutIcon />
          {!collapsed && <span className="text-white">Logout Account</span>}
        </div>
      </div>

      {/* Collapse toggle */}
      <div
        className="fixed top-12 z-50 bg-white rounded-full shadow-md cursor-pointer w-6 h-6 flex items-center justify-center transition-all duration-300 dark:bg-gray-900"
        style={{ top: '3.25rem', left: collapsed ? '73px' : '190px' }}
        onClick={() => handleCollapse(!collapsed)}
      >
        {collapsed ? <RightOutlined className="dark:text-white" /> : <LeftOutlined className="dark:text-white" />}
      </div>
    </Sider>
  );
};

export default NavigationSider;
