import React, { useState, useEffect } from 'react';
import * as Yup from 'yup';
import dayjs from 'dayjs';
import GlobalForm from 'components/Form';
import GlobalDatePicker from 'components/Form/Date';
import { Divider, Spin } from 'antd';
import GlobalNumberField from 'components/Form/NumberField';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  createEmployeeSalary,
  updateSalary,
  getEmployeeSalariesById
} from 'services/requests/Salaries';
import { toast } from 'react-toastify';
import GlobalField from 'components/Form/Field';
import GlobalSelector from 'components/Form/Select';

const CreateSalary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [salaryData, setSalaryData] = useState({});
  const [loading, setLoading] = useState(true);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [existingSalaryId, setExistingSalaryId] = useState(null);

  const employee = location.state?.employeeData;
  const userRole = useSelector((state) => state.auth.user?.role || '');

  const now = dayjs();
  const previousMonth = now.subtract(1, 'month').startOf('month');
  const currentMonth = now.startOf('month');

  const viewSalaries = [
    {
      value: currentMonth.format('YYYY-MM'),
      label: currentMonth.format('YYYY-MM')
    },
    {
      value: previousMonth.format('YYYY-MM'),
      label: previousMonth.format('YYYY-MM')
    }
  ];

  const [selectedMonth, setSelectedMonth] = useState(currentMonth.format('YYYY-MM'));

  useEffect(() => {
    if (employee?.id) {
      callInitialSalary(employee.id);
    }
  }, [selectedMonth]);

  const callInitialSalary = async (employeeId) => {
    setLoading(true);
    try {
      const data = await getEmployeeSalariesById(employeeId);
      if (Array.isArray(data)) {
        const matched = data.find((item) => item.year_month === selectedMonth);
        if (matched) {
          setSalaryData(matched);
          setIsUpdateMode(true);
          setExistingSalaryId(matched.id);
        } else {
          setSalaryData({});
          setIsUpdateMode(false);
          setExistingSalaryId(null);
        }
      }
    } catch (error) {
      toast.error('Failed to fetch salary');
      setIsUpdateMode(false);
    } finally {
      setLoading(false);
    }
  };

  const getCommissionByRole = (role) => {
    if (employee?.role === 'fronter' || employee?.role === 'saleManager') return 6;
    if (employee?.role === 'closer') return 5;
    return '';
  };

  const saleDepartmentSalarySchema = Yup.object().shape({
    basicSalary: Yup.number()
      .typeError('Must be a number')
      .max(9999999999, 'Cannot exceed 10 digits'),

    bounty: Yup.number()
      .typeError('Must be a number')
      .max(9999999999, 'Cannot exceed 10 digits'),

    date: Yup.date()
      .required('Required'),

    commission: Yup.number()
      .typeError('Must be a number')
      .max(9999999999, 'Cannot exceed 10 digits'),

    leavesDeduction: Yup.number()
      .typeError('Must be a number')
      .max(9999999999, 'Cannot exceed 10 digits'),

    dollarRate: Yup.number()
      .typeError('Must be a number')
      .max(9999999999, 'Cannot exceed 10 digits'),

    notes: Yup.string(),

    monthlyRecurring: Yup.number()
      .typeError('Must be a number')
      .max(9999999999, 'Cannot exceed 10 digits')
      .nullable(),

    upsell: Yup.number()
      .typeError('Must be a number')
      .max(9999999999, 'Cannot exceed 10 digits')
      .nullable()
  });

  const initialValues = {
    basicSalary: salaryData.base_salary ?? employee?.salary ?? '',
    bounty: salaryData.bounty ?? '',
    date: dayjs(selectedMonth),
    commission: salaryData.commission ?? getCommissionByRole(userRole),
    leavesDeduction: salaryData.leaves_deduction ?? '',
    dollarRate: salaryData.dollar_rate ?? '',
    notes: salaryData.notes ?? '',
    monthlyRecurring: salaryData.monthly_recurring ?? '',
    upsell: salaryData.upsell ?? ''
  };

  const submitSalary = async (values) => {
    try {
      if (isUpdateMode && existingSalaryId) {
        await updateSalary(employee.id, existingSalaryId, values);
        toast.success('Salary Updated Successfully!');
      } else {
        await createEmployeeSalary(employee.id, values);
        toast.success('Salary Created Successfully!');
      }
      navigate(-1);
    } catch (error) {
      toast.error('Failed to submit salary');
      console.error(error);
    }
  };

  return (
    <div className='bg-white rounded-xl shadow-sm dark:bg-gray-900'>
      <div className='flex p-8 justify-between flex-wrap gap-4 items-center'>
        <div>
          <div className='text-lg mt-1 text-[#03726C]'>EMPLOYEE SALARY</div>
          <div className='mt-4 space-y-2 text-sm text-black dark:text-white'>
            <div><span className='font-semibold'>Employee Name:</span> {employee?.name}</div>
            <div><span className='font-semibold'>Designation:</span> {employee?.role}</div>
            <div><span className='font-semibold'>Date of Joining:</span> {employee?.date_of_joining}</div>
          </div>
        </div>
        <GlobalForm initialValues={{ viewSalries: selectedMonth }} renderButton={null}>
          <GlobalSelector
            placeHolder='View Salaries'
            name='viewSalries'
            options={viewSalaries}
            value={selectedMonth}
            onChange={(val) => {
              setSelectedMonth(val);
              setSalaryData({});
            }}
          />
        </GlobalForm>
        <Divider className='bg-deepTeal' />
      </div>

      {
        loading ? (
          <div className='flex justify-center items-center min-h-[300px]'>
            <Spin size='large' />
          </div>
        ) : (
          <GlobalForm
            validationSchema={saleDepartmentSalarySchema}
            initialValues={initialValues}
            onSubmit={submitSalary}
            className='p-6'
            enableReinitialize
          >
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <GlobalNumberField name='basicSalary' placeHolder='Basic salary' labelName='Basic Salary' />
              <GlobalDatePicker
                name='date'
                labelName='Month and Year'
                placeHolder='Select month'
                className='h-10'
                picker='month'
                format='YYYY-MM'
                disabled
              />
              <GlobalNumberField name='bounty' placeHolder='Bounty' labelName='Bounty' />
              <GlobalNumberField name='commission' placeHolder='Commission' labelName='Commission' />
              <GlobalNumberField name='leavesDeduction' labelName='Leaves Deduction' placeHolder='Leaves Deduction' />
              <GlobalNumberField name='dollarRate' placeHolder='Dollar Rate' labelName='Dollar Rate' />
              <GlobalField name='notes' placeHolder='Notes' labelName='Notes' />

              {(userRole === 'cstDirector' || userRole === 'ceo') && (
                <>
                  <GlobalNumberField name='monthlyRecurring' labelName='Monthly Recurring' placeHolder='Monthly Recurring' />
                  <GlobalNumberField name='upsell' placeHolder='Upsell' labelName='Upsell' />
                </>
              )}
            </div>
          </GlobalForm>
        )
      }
    </div>
  );
};

export default CreateSalary;
