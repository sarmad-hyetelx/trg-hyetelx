import React, { useEffect, useState } from 'react';
import { Divider, Spin } from 'antd';
import { useSelector } from 'react-redux';
import generateSalarySlip from 'services/salaryGenerator';
import PrimaryButton from 'components/Buttons/PrimaryButton';
import { getEmployeeSalariesById, getSalary } from 'services/requests/Salaries';
import dayjs from 'dayjs';
import { useLocation } from 'react-router-dom';
import GlobalForm from 'components/Form';
import GlobalSelector from 'components/Form/Select';

export default function SalaryView() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [salaries, setSalaries] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('');

  const employee = location.state?.employeeData;
  const fallbackName = useSelector((state) => state.auth.user?.name || '');
  const fallbackDepartment = useSelector((state) => state.auth.user?.department || '');

  let employeeName = fallbackName;
  let employeeDepartment = fallbackDepartment;

  if (employee?.id) {
    employeeName = employee.name;
    employeeDepartment = employee.department;
  }

  const callGetSalary = async () => {
    try {
      setLoading(true);
      const data = await getSalary();
      const sorted = [...data].sort((a, b) => new Date(b.year_month) - new Date(a.year_month));
      setSalaries(sorted);
      if (sorted.length > 0) setSelectedMonth(sorted[0].year_month);
    } catch (error) {
      console.error('Failed to fetch salary:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmployeeSalary = async (id) => {
    try {
      setLoading(true);
      const data = await getEmployeeSalariesById(id);
      const sorted = [...data].sort((a, b) => new Date(b.year_month) - new Date(a.year_month));
      setSalaries(sorted);
      if (sorted.length > 0) setSelectedMonth(sorted[0].year_month);
    } catch (error) {
      console.error('Failed to fetch salary:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (employee?.id) {
      getEmployeeSalary(employee.id);
    } else {
      callGetSalary();
    }
  }, []);

  // Reset selectedMonth if it's empty but data has loaded
  useEffect(() => {
    if (salaries.length > 0 && !selectedMonth) {
      setSelectedMonth(salaries[0].year_month);
    } else if (salaries.length === 0) {
      setSelectedMonth(null);
    }
  }, [salaries]);

  const currentSalary = salaries.find(
    (salary) => salary.year_month === selectedMonth
  ) || {};

  const {
    base_salary = 0,
    bounty = 0,
    commission = 0,
    dollar_rate = 0,
    leaves_deduction = 0,
    year_month = '',
    notes = '',
  } = currentSalary;

  const commissionPKR = commission * dollar_rate;
  const grossEarnings = base_salary + bounty + commissionPKR;
  const netPay = grossEarnings - leaves_deduction;

  const payslipData = {
    'Employee Name': employeeName,
    Department: employeeDepartment,
    'Pay Period': year_month,
    'Base Salary': base_salary,
    Bounty: bounty,
    'Commission (USD)': commission,
    'Dollar Rate': dollar_rate,
    'Commission (PKR)': commissionPKR,
    'Leaves Deduction': leaves_deduction,
    'Gross Earnings': grossEarnings,
    'Net Pay': netPay,
    Notes: notes || '',
  };

  const viewSalaries = salaries.map((item) => ({
    label: item.year_month,
    value: item.year_month,
  }));

  return loading ? (
    <div className="flex justify-center items-center min-h-[300px]">
      <Spin size="large" />
    </div>
  ) : (
    <div className="bg-white p-8 rounded-xl shadow-sm dark:bg-gray-900">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 mb-4">
        <div className="text-black dark:text-white font-bold text-lg">{employeeName}</div>
        <GlobalForm
          initialValues={{ viewSalaries: selectedMonth || null }}
          renderButton={null}
        >
          <GlobalSelector
            placeHolder="View Salaries"
            name="viewSalaries"
            options={viewSalaries}
            value={selectedMonth}
            onChange={(val) => setSelectedMonth(val)}
          />
        </GlobalForm>
      </div>
      <Divider />

      {/* Pay Summary */}
      <div className="flex justify-between flex-wrap gap-4 items-center">
        <div>
          <div className="font-bold text-xl dark:text-white">
            Payslip for {year_month}
          </div>
          <div className="text-lg mt-1 text-[#03726C]">EMPLOYEE PAY SUMMARY</div>
          <div className="mt-4 space-y-2 text-sm dark:text-white">
            <div><span className="font-semibold">Employee Name:</span> {employeeName}</div>
            <div><span className="font-semibold">Department:</span> {employeeDepartment}</div>
            <div><span className="font-semibold">Pay Period:</span> {year_month}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Employee Net Pay</div>
          <div className="text-2xl font-bold text-[#03726C]">PKR {netPay}</div>
          <div className="text-sm text-gray-500">Notes: {notes}</div>
        </div>
      </div>
      <Divider />

      {/* Earnings */}
      <div className="w-full mx-auto mt-6">
        <div className="grid grid-cols-2 gap-4 text-[#03726C] font-semibold">
          <div>Earnings</div>
          <div className="text-right">Amount</div>
        </div>
        <Divider dashed />

        <div className="grid grid-cols-2 gap-4 py-1 dark:text-white">
          <div>Base Salary</div>
          <div className="text-right">PKR {base_salary}</div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-1 dark:text-white">
          <div>Commission</div>
          <div className="text-right">
            USD ${commission} × {dollar_rate} = PKR {commissionPKR}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-1 dark:text-white">
          <div>Bounty</div>
          <div className="text-right">PKR {bounty}</div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-2 mt-2 font-bold dark:text-white">
          <div>Gross Earnings</div>
          <div className="text-right">PKR {grossEarnings}</div>
        </div>
      </div>
      <Divider />

      {/* Deductions */}
      <div className="w-full mx-auto mt-6">
        <div className="grid grid-cols-2 gap-4 text-[#03726C] font-semibold">
          <div>Deductions</div>
          <div className="text-right">Amount</div>
        </div>
        <Divider dashed />

        <div className="grid grid-cols-2 gap-4 py-1 dark:text-white">
          <div>Leaves Deduction</div>
          <div className="text-right">PKR {leaves_deduction}</div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-2 mt-2 font-bold dark:text-white">
          <div>Total Deductions</div>
          <div className="text-right">PKR {leaves_deduction}</div>
        </div>
      </div>

      {/* Net Pay */}
      <div className="mt-6 p-4 bg-[#EEF9F9] text-sm rounded-md">
        <div className="font-semibold">
          NET PAY (Gross – Deductions): <span className="text-black font-bold">PKR {netPay}</span>
        </div>
      </div>

      <div className="mt-4 text-sm font-semibold dark:text-white">
        Total Net Payable: <span className="font-bold">PKR {netPay}</span>
      </div>

      {/* Download */}
      <div className="mt-6 text-right">
        <PrimaryButton
          text="Download PDF"
          icon={<i className="ri-download-2-line" />}
          onClick={() =>
            generateSalarySlip({
              fileTitle: `${employeeName.replace(/\s+/g, '-')}-Payslip`,
              formData: payslipData,
            })
          }
        />
      </div>
    </div>
  );
}
