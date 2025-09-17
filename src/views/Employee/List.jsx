import React, { useEffect, useState } from 'react';
import { Col, Row, Spin } from 'antd';
import { ReactComponent as TotalEmoployee } from 'assets/images/total_employees.svg';
import { ReactComponent as ActiveEmployee } from 'assets/images/active.svg';
import { ReactComponent as InActiveEmployee } from 'assets/images/inactive.svg';
import GlobalTable from 'components/Table';
import SearchBar from 'components/Form/Search';
import GlobalSelector from 'components/Form/Select';
import PrimaryButton from 'components/Buttons/PrimaryButton.jsx';
import { EditIcon, ArchiveIcon } from 'components/Icons';
import { UnArchiveIcon } from 'components/Icons';
import { Link } from 'react-router-dom';
import GlobalForm from 'components/Form';
import GlobalCard from 'components/Card';
import { archiveEmployee, getAllEmployees, unArchiveEmployee } from 'services/requests/employeeRequest';
import { useSelector } from 'react-redux';
import { formatDeartmentName, formatRoleName } from 'utils/formatters';

// This is the list file of the employee that used the global table components for displaying employees and other related data.
const StatItem = ({ icon, label, value, iconColor }) => (
  <div className="flex items-center gap-4 px-4">
    <div className={`w-12 h-12 flex items-center justify-center rounded-full ${iconColor}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-xl font-semibold text-black dark:text-white">{value}</p>
    </div>
  </div>
);

const departmentOptions = [
  { value: 'saleDepartment', label: 'Sales Department' },
  { value: 'qaDepartment', label: 'Q/A Department' },
  { value: 'cstDepartment', label: 'Cst Department' },
  { value: 'management', label: 'Managemaent Department' },
];

const EmployeeTable = () => {
  const [employees, setEmployees] = useState(null);
  const [loading, setLoading] = useState(false)

  const userRole = useSelector((state) => state.auth.user?.role || '');

  const callAllEmployee = async (values, field) => {
    try {
      setLoading(true);
      let data;
      if (
        !values ||
        values === 'all' ||
        (typeof values === 'object' && Object.keys(values).length === 0)
      ) {
        data = await getAllEmployees();
      } else {
        data = await getAllEmployees(values, field);
      }
      setEmployees(data.employees);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
      setLoading(false);
    }
  };

  const archiveEmployeeById = async (id) => {
    try {
      await archiveEmployee(id);
      setEmployees(prev =>
        prev.map(emp =>
          emp.id === id ? { ...emp, is_active: false } : emp
        )
      );
    } catch (error) {
      console.log(error);
    }
  };

  const unArchiveEmployeeById = async (id) => {
    try {
      await unArchiveEmployee(id);
      setEmployees(prev =>
        prev.map(emp =>
          emp.id === id ? { ...emp, is_active: true } : emp
        )
      );
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    callAllEmployee();
  }, []);

  const activeFilterOptions = [
    { value: 'active', label: 'Active', },
    { value: 'inActive', label: 'In Active', },
  ]

  const tableHeading = [
    { title: 'Employee Names', dataIndex: 'name', key: 'name', },
    { title: 'Email', dataIndex: 'email', key: 'email', },
    { title: 'Department', dataIndex: 'department', key: 'department', },
    { title: 'Role', dataIndex: 'role', key: 'role', },
    { title: 'Status', dataIndex: 'status', key: 'status', },
    { title: 'Actions', dataIndex: 'action', key: 'action', }
  ];

  const tableData = employees
    ? employees.map(emp => {
      const isDisabled = userRole === 'operationsManager';

      const actionContent = (
        <div className="flex gap-2">
          {emp.is_active ? (
            <div
              className="cursor-pointer"
              onClick={() => !isDisabled && archiveEmployeeById(emp.id)}
              title="Archive"
            >
              <ArchiveIcon />
            </div>
          ) : (
            <div
              className="cursor-pointer"
              onClick={() => !isDisabled && unArchiveEmployeeById(emp.id)}
              title="Unarchive"
            >
              <UnArchiveIcon />
            </div>
          )}

          <Link to={isDisabled ? '#' : `/employee/${emp.id}/edit`}>
            <div title="Edit">
              <EditIcon
                className={`cursor-pointer text-blue-500 ${isDisabled ? 'pointer-events-none opacity-50' : ''}`}
              />
            </div>
          </Link>
        </div>
      );

      return {
        key: emp.id,
        email: emp.personal_email,
        department: formatDeartmentName(emp.department),
        name: emp.name,
        role: formatRoleName(emp.role),
        status: emp.is_active ? 'Active' : 'In Active',
        action: (
          <div className={isDisabled ? 'opacity-50 pointer-events-none' : ''}>
            {actionContent}
          </div>
        ),
      };
    })
    : [];

  const totalEmployees = employees ? employees.length : 0;
  const activeEmployees = employees ? employees.filter(emp => emp.is_active).length : 0;
  const inActiveEmployees = employees ? employees.filter(emp => !emp.is_active).length : 0;

  const cardItems = [
    { icon: <TotalEmoployee style={{ fontSize: 20 }} />, label: 'Total Employees', value: totalEmployees.toLocaleString() },
    { icon: <ActiveEmployee style={{ fontSize: 20 }} />, label: 'Active Now', value: activeEmployees.toLocaleString() },
    { icon: <InActiveEmployee style={{ fontSize: 20 }} />, label: 'In-Active', value: inActiveEmployees.toLocaleString() }
  ];

  return (
    <>
      <GlobalCard className="max-w-5xl mx-auto">
        <Row gutter={[16, 16]} justify="space-between">
          {cardItems.map((item, index) => (
            <Col xs={24} sm={8} key={index}>
              <StatItem
                icon={item.icon}
                label={item.label}
                value={item.value}
                iconColor={item.iconColor}
              />
            </Col>
          ))}
        </Row>
      </GlobalCard>

      <br />
      <div className="bg-white p-6 rounded-2xl dark:bg-gray-900">
        <GlobalForm
          initialValues={{
            departmentOptions: null,
            search: '',
            status: '',
            status: null
          }}
          renderButton={null}
        >
          <div className="flex flex-col md:flex-row md:flex-wrap gap-4">
            {/* Left Column: Filter + Status */}
            <div className="w-full md:w-1/4">
              <GlobalSelector
                name="departmentOptions"
                options={departmentOptions}
                placeHolder="All Employees"
                onChange={(values, form) => {
                  form.setFieldValue('filterOptions', values);
                  callAllEmployee(values, 'department')
                }}
              />
              <span className={`text-sm font-semibold ml-1 ${activeEmployees > 0 ? 'text-green-600' : 'text-red-500'}`}>
                {activeEmployees > 0 ? "Active Members" : "In Active"}
              </span>
            </div>

            {/* Middle Column: Search */}
            <div className="w-full md:flex-1">
              <SearchBar name="search" onSearchValue={(value) => callAllEmployee(value, 'search')} />
            </div>

            {/* Filter Dropdown */}
            <div className="w-full md:w-1/4">
              <GlobalSelector
                name="status"
                options={activeFilterOptions}
                placeHolder="Active/InActive"
                onChange={(values, form) => {
                  form.setFieldValue('filterOptions', values);
                  callAllEmployee(values, 'status')
                }}
                allowClear
              />
            </div>
            {userRole === 'hr' && (
              <div className="w-full md:w-auto">
                <Link to="create">
                  <PrimaryButton text="Create Employee +" />
                </Link>
              </div>
            )}
          </div>
        </GlobalForm>
        <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
      </div>
    </>
  );
};

export default EmployeeTable;
