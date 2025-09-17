import axiosInstance from "services/Axios";
import dayjs from "dayjs";

const getAllEmployees = async (value = 'all', option = 'status') => {
  try {
    let department = null;
    let status = null;
    let search = null;

    if (option === 'department') {
      department = value;
    } else if (option === 'status') {
      status = value;
    } else if (option === 'search') {
      search = value;
    }

    let url = 'employees/';
    const query = [];

    if (department !== null) {
      query.push(`department=${encodeURIComponent(department)}`);
    }

    if (status !== null) {
      query.push(`status=${encodeURIComponent(status)}`);
    }

    if (search !== null) {
      query.push(`search=${encodeURIComponent(search)}`);
    }

    if (query.length > 0) {
      url += `?${query.join('&')}`;
    }
    const result = await axiosInstance.get(url);
    return result.data;
  } catch (error) {
    return error;
  }
};

const getEmployeeById = async (id) => {
  try {
    const result = await axiosInstance.get(`employees/${id}/`);
    return result.data;
  } catch (error) {
    return error;
  }
}

const createEmployee = async (values) => {
  try {
    const { name, personalEmail, companyEmail, password, address, department, role, city, salary, postalCode, dateOfJoining, mobileNumber, qaManager, cstManager } = values;
    const payload = {
      name: name,
      personal_email: personalEmail,
      password: password,
      address: address,
      department: department,
      role: role,
      city: city,
      salary: salary,
      postal_code: postalCode,
      date_of_joining: dayjs(dateOfJoining).format('YYYY-MM-DD'),
      mobile_number: mobileNumber,
    };

    // Only include company_email if it has a truthy value
    if (companyEmail) {
      payload.company_email = companyEmail;
    }

    if (qaManager || cstManager) {
      payload.manager = qaManager || cstManager
    }
    const result = await axiosInstance.post("employees/create/", payload);
    return result.data;
  } catch (error) {
    throw error;
  }
};

const updateEmployees = async (id, values) => {
  try {
    const { name, personalEmail, companyEmail, password, address, department, role, city, salary, postalCode, dateOfJoining, mobileNumber, qaManager, cstManager } = values
    const result = await axiosInstance.patch(
      `employees/${id}/`,
      {
        name: name,
        last_name: name,
        personal_email: personalEmail,
        company_email: companyEmail,
        password: password,
        address: address,
        department: department,
        role: role,
        city: city,
        salary: salary.toString(),
        postal_code: postalCode.toString(),
        date_of_joining: dayjs(dateOfJoining).format('YYYY-MM-DD'),
        mobile_number: mobileNumber.toString(),
        manager: qaManager || cstManager
      });
    return result.data;
  } catch (error) {
    throw error;
  }
}

const archiveEmployee = async (id) => {
  try {
    const result = await axiosInstance.post(`employees/${id}/archive/`, {
      archived: true
    });
    return result.data;
  } catch (error) {
    throw error;
  }
}

const unArchiveEmployee = async (id) => {
  try {
    const result = await axiosInstance.post(`employees/${id}/archive/`, {
      archived: false
    });
    return result.data;
  } catch (error) {
    throw error;
  }
}

export { getEmployeeById, createEmployee, updateEmployees, getAllEmployees, archiveEmployee, unArchiveEmployee };
