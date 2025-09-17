import axiosInstance from "services/Axios";
import dayjs from "dayjs";
import { store } from "store";


const getSalary = async () => {
  const result = await axiosInstance.get(`salary-slips/me/`);
  return result.data;
};

const getInitalSalary = async (employeeId) => {
  const result = await axiosInstance.get(`salary-slips/${employeeId}/`);
  return result.data;
}

const getEmployeeSalariesById = async (employeeId) => {
  try {
    const result = await axiosInstance.get(`salary-slips/employee/${employeeId}/`);
    return result.data;
  } catch (error) {
    throw error;
  }
}

const createEmployeeSalary = async (employeeId, values) => {

  const createdBy = store.getState()?.auth?.user?.id;
  const departmentId = store.getState()?.auth.user?.departmentId
  const {
    basicSalary,
    bounty,
    commission,
    leavesDeduction,
    dollarRate,
    notes,
    date
  } = values;

  const net_pay =
    Number(basicSalary || 0) +
    Number(bounty || 0) +
    (Number(commission || 0) * Number(dollarRate || 0)) -
    Number(leavesDeduction || 0);

  const payload = {
    "year_month": dayjs(date).format('YYYY-MM'),
    "base_salary": Number(basicSalary),
    "bounty": Number(bounty),
    "commission": Number(commission),
    "leaves_deduction": Number(leavesDeduction),
    "dollar_rate": Number(dollarRate),
    "net_pay": net_pay,
    "notes": notes,
    "employee": Number(employeeId),
    "department": Number(departmentId),
    "created_by": Number(createdBy)
  };

  const result = await axiosInstance.post("salary-slips/create/", payload);
  return result.data;
};

const updateSalary = async (employeeId, salaryId, values) => {
  const createdBy = store.getState()?.auth?.user?.id;
  const departmentId = store.getState()?.auth.user?.departmentId
  const {
    basicSalary,
    bounty,
    commission,
    leavesDeduction,
    dollarRate,
    notes,
    date
  } = values;

  const net_pay =
    Number(basicSalary || 0) +
    Number(bounty || 0) +
    (Number(commission || 0) * Number(dollarRate || 0)) -
    Number(leavesDeduction || 0);

  const payload = {
    "year_month": dayjs(date).format('YYYY-MM'),
    "base_salary": Number(basicSalary),
    "bounty": Number(bounty),
    "commission": Number(commission),
    "leaves_deduction": Number(leavesDeduction),
    "dollar_rate": Number(dollarRate),
    "net_pay": net_pay,
    "notes": notes,
    "employee": Number(employeeId),
    "department": Number(departmentId),
    "created_by": Number(createdBy)
  };
  const result = await axiosInstance.put(`salary-slips/${salaryId}/`, payload);
  return result.data;
}

export { getSalary, getEmployeeSalariesById, createEmployeeSalary, getInitalSalary, updateSalary };
