import React, { useState } from 'react';
import GlobalTable from 'components/Table';
import { Spin } from 'antd';
import GlobalForm from 'components/Form';
import GlobalSelector from 'components/Form/Select';
import GlobalSearchBar from 'components/Form/Search';
import { EditIcon, ViewIcon } from 'components/Icons';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getSalesDepartmentEmployees } from 'services/requests/salesRequest';
import { useLocation } from 'react-router-dom';
import { getQaDepartmentEmployees } from 'services/requests/qaRequests';
import { getCstDepartmentEmployees, getManagementEmployees } from 'services/requests/cstRequest';
import { formatDeartmentName, formatRoleName } from 'utils/formatters';

const EmployeeList = () => {

  const location = useLocation();
  const currentPath = location.pathname;

  const [employees, setEmployees] = useState(null);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(false);

  let userRole = useSelector((state) => state.auth.user?.role || '');

  const callAllEmployee = async (input, type) => {
    setLoading(true);
    const updatedFilters = { ...filters };

    if (currentPath.includes('/sales-department/salaries')) {
      if (type === 'role') updatedFilters.role = input;
      if (type === 'search') updatedFilters.search = input;

      setFilters(updatedFilters);
      const result = await getSalesDepartmentEmployees(updatedFilters);
      if (result.status === 200 && userRole === 'saleDirector') {
        const filterData = result.data.employees.filter(emp => emp.role !== 'saleDirector');
        setEmployees(filterData);
      } else {
        setEmployees(result.data.employees);
      }
    } else if (currentPath.includes('/qa-department/salaries')) {
      if (type === 'role') updatedFilters.role = input;
      if (type === 'search') updatedFilters.search = input;

      setFilters(updatedFilters);
      const result = await getQaDepartmentEmployees(updatedFilters);
      if (result.status === 200 && userRole === 'qaDirector') {
        const filterData = result.data.employees.filter(emp => emp.role !== 'qaDirector');
        setEmployees(filterData);
      } else {
        setEmployees(result.data.employees);
      }
    } else if (currentPath.includes('/cst-department/salaries')) {
      if (type === 'role') updatedFilters.role = input;
      if (type === 'search') updatedFilters.search = input;

      setFilters(updatedFilters);
      const result = await getCstDepartmentEmployees(updatedFilters);
      if (result.status === 200 && userRole === 'qcstDirector') {
        const filterData = result.data.employees.filter(emp => emp.role !== 'cstDirector');
        setEmployees(filterData);
      } else {
        setEmployees(result.data.employees);
      }
    } else {
      if (type === 'role') updatedFilters.role = input;
      if (type === 'search') updatedFilters.search = input;

      setFilters(updatedFilters);
      const result = await getManagementEmployees(updatedFilters);
      if (result.status === 200 && userRole === 'ceo') {
        const filterData = result.data.employees.filter(emp => emp.role !== 'cstDirector');
        setEmployees(filterData);
      } else {
        setEmployees(result.data.employees);
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    callAllEmployee()
  }, [])

  let departmentOptions = [];

  if (currentPath.includes('/sales-department/salaries')) {
    departmentOptions = [
      { value: 'fronter', label: 'Fronter' },
      { value: 'closer', label: 'Closer' },
      { value: 'saleManager', label: 'Sale Manager' },
    ];
  } else if (currentPath.includes('/qa-department/salaries')) {
    departmentOptions = [
      { value: 'qaExecutive', label: 'Qa Exective' },
      { value: 'qaManager', label: 'Qa Manager' },
    ];
  } else if (currentPath.includes('/cst-department/salaries')) {
    departmentOptions = [
      { value: 'cstExecutive', label: 'Cst Executive' },
      { value: 'cstManager', label: 'Cst Manager' }
    ];
  } else {
    departmentOptions = [
      { value: 'hr', label: 'Hr' },
      { value: 'coordination', label: 'Coordination Manager' }
    ];
  }

  const tableHeading = [
    {
      title: 'Employee Names',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
    },
    {
      title: "Email",
      dataIndex: 'personalEmail',
      key: 'personalEmail'
    },
    {
      title: "Department",
      dataIndex: "department",
      key: "department"
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (text, record) => {
        return (
          <div className='flex gap-4'>

            <div className='cursor-pointer' title='View salary'>
              <Link
                to='view-salaries'
                state={{ employeeData: record }}
              >
                <ViewIcon />
              </Link>
            </div>

            <div className='cursor-pointer' title='Edit salary'>
              <Link
                to='create-salary'
                state={{ employeeData: record }}
              >
                <EditIcon />
              </Link>
            </div >
          </div >
        );
      },
    }
  ];

  const tableData = employees
    ? employees.map((employee, index) => ({
      ...employee,
      key: employee.id,
      serial: (index + 1).toString(),
      name: employee?.name,
      role:formatRoleName(employee.role),
      personalEmail: employee.personal_email,
      department: formatDeartmentName(employee.department)
    }))
    : [];

  return (
    <>
      <div className="bg-white rounded-2xl p-6 dark:bg-gray-900">
        <GlobalForm
          initialValues={{
            filterOption: null
          }}
          renderButton={null}
          className={'p-1'}
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:w-1/4">
              <GlobalSelector
                name="filterOption"
                options={departmentOptions}
                placeHolder="Department"
                onChange={(values, form) => {
                  form.setFieldValue('filterOption', values);
                  callAllEmployee(values, 'role')
                }}
              />
            </div>
            <div className="w-full ">
              <GlobalSearchBar
                name="search"
                onSearchValue={(value) => {
                  callAllEmployee(value, 'search');
                }}
              />
            </div>
          </div>
        </GlobalForm>
         <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
      </div >
    </>
  )
}

export default EmployeeList;
