import React, { useEffect, useState } from 'react';
import { Spin } from 'antd';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import * as Yup from 'yup';
import GlobalField from 'components/Form/Field';
import GlobalForm from 'components/Form';
import GlobalSelector from 'components/Form/Select';
import GlobalDatePicker from 'components/Form/Date';
import GlobalNumberField from 'components/Form/NumberField';
import GlobalPasswordField from 'components/Form/Password';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createEmployee, getAllEmployees, getEmployeeById, updateEmployees } from 'services/requests/employeeRequest';

const EmployeeForm = () => {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('saleDepartment');
  const [association, setAssociation] = useState('');
  const [associatedRole, setAssociatedRole] = useState(null);

  const navigate = useNavigate();
  const { id } = useParams();

  const getEmplpoyee = async (id) => {
    try {
      const data = await getEmployeeById(id)
      console.log(data)
      setEmployee(data)
      setRole(data.department);
      setLoading(false)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    if (id) {
      setLoading(true);
      getEmplpoyee(id);
    } else {
      setRole('saleDepartment'); // only set this when there's no id
      setLoading(false);
    }
  }, [id]);

  const callEmployee = async (values, field) => {
    const response = await getAllEmployees(values, field);
    const { employees } = response;
    const qaManagers = employees.filter(emp => emp.role === 'qaManager');
    const cstManagers = employees.filter(emp => emp.role === 'cstManager');

    if (qaManagers.length > 0) {
      setAssociatedRole(qaManagers);
    } else if (cstManagers.length > 0) {
      setAssociatedRole(cstManagers);
    } else {
      setAssociatedRole([]);
    }
  }

  const departmentOptions = [
    { value: 'saleDepartment', label: 'Sales Department' },
    { value: 'qaDepartment', label: 'Q/A Department' },
    { value: 'cstDepartment', label: 'CST Department' },
    { value: 'management', label: 'Management Department' },
  ];

  const saleDepartmentOptions = [
    { value: 'fronter', label: 'Fronter' },
    { value: 'closer', label: 'Closer' },
    { value: 'saleManager', label: 'Sale Manager' },
    { value: 'saleDirector', label: 'Sale Director' },
  ];

  const qaDepartmentOptions = [
    { value: 'qaExecutive', label: 'QA Executive' },
    { value: 'qaManager', label: 'QA Manager' },
    { value: 'qaDirector', label: 'QA Director' },
  ];

  const cstDepartmentOptions = [
    { value: 'cstExecutive', label: 'CST Executive' },
    { value: 'cstManager', label: 'CST Manager' },
    { value: 'cstDirector', label: 'CST Director' },
  ];

  const managementDepartment = [
    { value: 'hr', label: 'Hr' },
    { value: 'operationsManager', label: 'Operational Manager' },
    { value: 'coordinationManager', label: 'Coordination Manager' },
  ];

  const qaManagerOptions = associatedRole
    ? associatedRole.map((qaManager) => ({
      value: qaManager.id,
      label: `${qaManager.name}`
    }))
    : [];

  const cstManagerOptions = associatedRole
    ? associatedRole.map((cstManager) => ({
      value: cstManager.id,
      label: `${cstManager.name}`
    }))
    : [];

  if (loading) return
  <div className="flex justify-center items-center min-h-[300px]">
    <Spin size="large" />
  </div>;

  const initialValues = {
    name: employee?.name || '',
    personalEmail: employee?.personal_email || '',
    companyEmail: employee?.company_email || '',
    password: employee?.password || '',
    address: employee?.address || '',
    department: employee?.department || departmentOptions[0].value,
    role: employee?.role || null,
    qaManager: employee?.qa_manager || null,
    cstManager: employee?.cst_manager || null,
    city: employee?.city || '',
    salary: employee?.salary || '',
    postalCode: employee?.postal_code || '',
    dateOfJoining: employee?.date_of_joining ? dayjs(employee.date_of_joining) : null,
    mobileNumber: employee?.mobile_number || ''
  };

  const employeeValidationSchema = Yup.object().shape({
    name: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('First name is required'),

    personalEmail: Yup.string()
      .email('Invalid email address')
      .required('Personal email is required'),

    companyEmail: Yup.string()
      .email('Invalid email address')
      .nullable(),

    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),

    address: Yup.string().required('Address is required'),

    department: Yup.string().required('Department is required'),

    role: Yup.string().required('Role is required'),

    qaManager: Yup.string().when('role', {
      is: (val) => val == 'qaExecutive',
      then: (schema) => schema.required('Must provide the QA Manager'),
      otherwise: (schema) => schema.notRequired(),
    }),

    city: Yup.string().required('City is required'),

    salary: Yup.string()
      .matches(/^\d+(\.\d{1,2})?$/, 'Salary must be a valid number with up to 2 decimal places')
      .test(
        'maxDigits',
        'Salary must be less than 100,000,000',
        value => {
          if (!value) return false;
          return parseFloat(value) < 100000000;
        }
      )
      .required('Salary is required'),

    postalCode: Yup.number()
      .typeError('Postal code must be a number')
      .required('Postal code is required'),

    mobileNumber: Yup.number()
      .typeError('Mobile phone must be a number')
      .required('Mobile number is required'),

    dateOfJoining: Yup.string().required('Select Date'),
  });

  const snakeToCamel = (str) =>
    str.replace(/([-_][a-z])/g, (group) => group.toUpperCase().replace('-', '').replace('_', ''));

  const onSubmit = async (values, { setErrors }) => {
    try {
      const cleanedValues = { ...values };

      if (!cleanedValues.companyEmail) {
        delete cleanedValues.companyEmail;
      }

      const response = id
        ? await updateEmployees(id, cleanedValues)
        : await createEmployee(cleanedValues);

      if (response.status === 'success') {
        toast.success(`Employee ${id ? 'updated' : 'created'} successfully`);
        navigate('/employee');
      }

    } catch (error) {
      const errRes = error?.response?.data;

      const fallbackMessage = 'Something went wrong. Please try again.';
      const backendMessage = errRes?.message || fallbackMessage;

      const backendErrors = errRes?.errors;

      if (backendErrors && typeof backendErrors === 'object') {
        const formattedErrors = Object.entries(backendErrors).reduce((acc, [key, messages]) => {
          const camelKey = snakeToCamel(key);
          acc[camelKey] = messages[0];
          return acc;
        }, {});

        setErrors(formattedErrors);

        const firstErrorMessage = Object.values(formattedErrors)[0];
        if (firstErrorMessage) toast.error(firstErrorMessage);
      } else {
        toast.error(backendMessage);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 dark:bg-border rounded-2xl p-6">
      <GlobalForm
        initialValues={initialValues}
        validationSchema={employeeValidationSchema}
        onSubmit={onSubmit}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <GlobalField name="name" placeHolder="Enter Name" labelName="Name" />

          <div className="flex flex-col gap-4 md:flex-row">
            <div className="w-full md:w-1/2">
              <GlobalField
                name="personalEmail"
                labelName="Personal Email"
                placeHolder="Enter Personal Email"
              />
            </div>
            <div className="w-full md:w-1/2">
              <GlobalField name="companyEmail" labelName="Company Email" placeHolder="Enter Company Email" />
            </div>
          </div>

          <GlobalPasswordField name="password" labelName="Password" placeHolder="Enter Password" />

          <GlobalField
            name="address"
            labelName="Address"
            placeHolder="Enter Address..."
          />

          <div>
            <GlobalSelector
              name="department"
              labelName="Department"
              options={departmentOptions}
              placeHolder="Select Department"
              className="w-full"
              allowClear={false}
              onChange={
                (values, form) => {
                  form.setFieldValue('role', null);
                  setRole(values)
                  setAssociation('')
                }}
            />
          </div>

          {role === 'saleDepartment' && (
            <div>
              <GlobalSelector
                name="role"
                labelName="Sales Department Role"
                options={saleDepartmentOptions}
                placeHolder="Select Sales Department Role"
                className="w-full"
              />
            </div>
          )}

          {role === 'qaDepartment' && (
            <div>
              <GlobalSelector
                name="role"
                labelName="Qa Department Role"
                options={qaDepartmentOptions}
                placeHolder="Select Qa Department Role"
                className="w-full"
                onChange={(values) => setAssociation(values)}
              />
            </div>
          )}

          {role === 'cstDepartment' && (
            <div>
              <GlobalSelector
                name="role"
                labelName="Cst Department Role"
                options={cstDepartmentOptions}
                placeHolder="Select Cst Department Role"
                className="w-full"
                onChange={(values) => setAssociation(values)}
              />
            </div>
          )}

          {role === 'management' && (
            <div>
              <GlobalSelector
                name="role"
                labelName="Management Department Role"
                options={managementDepartment}
                placeHolder="Select Management Department Role"
                className="w-full"
              />
            </div>
          )}

          {association === 'qaExecutive' && (
            <div>
              <GlobalSelector
                name="qaManager"
                labelName="Select QA Manager"
                options={qaManagerOptions}
                placeHolder="Select QA Manager"
                className="w-full"
                onOpenChange={() => callEmployee('qaDepartment', 'department')}
              />
            </div>
          )}

          {association === 'cstExecutive' && (
            <div>
              <GlobalSelector
                name="cstManager"
                labelName="Select CST Manager"
                options={cstManagerOptions}
                placeHolder="Select CST Manager"
                className="w-full"
                onOpenChange={() => callEmployee('cstDepartment', 'department')}
              />
            </div>
          )}

          <div className="flex flex-col gap-4 md:flex-row">
            <div className="w-full md:w-1/2">
              <GlobalField name="city" labelName="City" placeHolder="Enter City" />
            </div>
            <div className="w-full md:w-1/2">
              <GlobalNumberField name="salary" labelName="Salary" placeHolder="Enter Salary" />
            </div>
          </div>

          <GlobalField name="mobileNumber" labelName="Mobile Number" placeHolder="Enter Mobile Number" />
          <GlobalField name="postalCode" labelName="Postal Code" placeHolder="Enter Postal Code" />

          <GlobalDatePicker name="dateOfJoining" labelName="Date of Joining" placeHolder="Enter Date" />
        </div>
      </GlobalForm>
    </div>
  );
};

export default EmployeeForm;
