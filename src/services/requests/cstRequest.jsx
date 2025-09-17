import axiosInstance from "services/Axios";

const getCstDepartmentEmployees = async (filters = {}) => {
  let url = 'employees/cst/';
  const query = [];

  if (filters.role) {
    query.push(`role=${encodeURIComponent(filters.role)}`);
  }

  if (filters.search) {
    query.push(`search=${encodeURIComponent(filters.search)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
}

const getCstManagerClients = async (filters = {}) => {
  let url = 'cst/manager/clients/';
  const query = [];

  if (filters.status) {
    if (Array.isArray(filters.status)) {
      if (filters.status.length > 0) {
        query.push(`client_status=${encodeURIComponent(filters.status.join(','))}`);
      }
    } else if (filters.status !== null && filters.status !== '') {
      query.push(`client_status=${encodeURIComponent(filters.status)}`);
    }
  }

  if (filters.saleStatus) {
    if (!Array.isArray(filters.saleStatus) && filters.saleStatus !== null && filters.saleStatus !== '') {
      query.push(`sale_status=${encodeURIComponent(filters.saleStatus)}`);
    }
  }

  if (filters.cstExecutive) {
    if (Array.isArray(filters.cstExecutive)) {
      if (filters.cstExecutive.length > 0) {
        query.push(`cst_executive=${encodeURIComponent(filters.cstExecutive.join(','))}`);
      }
    } else if (filters.cstExecutive !== '') {
      query.push(`cst_executive=${encodeURIComponent(filters.cstExecutive)}`);
    }
  }

  if (filters.search) {
    query.push(`search=${encodeURIComponent(filters.search)}`);
  }

  if (filters.date) {
    query.push(`date=${encodeURIComponent(filters.date)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
};

const assignCstExecutiveToClient = async (clientId, executiveId) => {
  return await axiosInstance.post(`cst/assign-executive/${clientId}/`, {
    cst_executive_id: executiveId
  });
}

const getAssignedCstExecutives = async () => {
  return await axiosInstance.get('cst/executives/');
}

const getCstExectuiveClients = async (filters = {}) => {
  let url = 'cst/executive/clients/';
  const query = [];

  if (filters.status) {
    if (Array.isArray(filters.status)) {
      if (filters.status.length > 0) {
        query.push(`client_status=${encodeURIComponent(filters.status.join(','))}`);
      }
    } else if (filters.status !== null && filters.status !== '') {
      query.push(`client_status=${encodeURIComponent(filters.status)}`);
    }
  }

  if (filters.saleStatus) {
    if (!Array.isArray(filters.saleStatus) && filters.saleStatus !== null && filters.saleStatus !== '') {
      query.push(`sale_status=${encodeURIComponent(filters.saleStatus)}`);
    }
  }

  if (filters.search) {
    query.push(`search=${encodeURIComponent(filters.search)}`);
  }

  if (filters.date) {
    query.push(`date=${encodeURIComponent(filters.date)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
}

const changeStatus = async (clientId, values) => {
  const payload = {};

  if (values.clientStatus !== undefined) {
    payload.client_status = values.clientStatus;
  }
  if (values.saleStatus !== undefined) {
    payload.sale_status = values.saleStatus;
  }
  if (values.reason !== undefined) {
    payload.view_reason = values.reason;
  }

  return await axiosInstance.put(`cst/executive/update-status/${clientId}/`, payload);
};

const getManagementEmployees = async (filters = {}) => {
  let url = 'employees/management/';
  const query = [];

  if (filters.role) {
    query.push(`role=${encodeURIComponent(filters.role)}`);
  }

  if (filters.search) {
    query.push(`search=${encodeURIComponent(filters.search)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
}

export {
  getCstDepartmentEmployees,
  getCstManagerClients,
  assignCstExecutiveToClient,
  getAssignedCstExecutives,
  getCstExectuiveClients,
  changeStatus,
  getManagementEmployees
}
