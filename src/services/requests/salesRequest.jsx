import axiosInstance from "services/Axios";

const getLeads = async (filters = {}) => {
  let url = 'leads/';
  const query = [];

  if (filters.status) {
    query.push(`status=${encodeURIComponent(filters.status)}`);
  }

  if (filters.q) {
    query.push(`q=${encodeURIComponent(filters.q)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
};

const closerAssignLeads = async (filters = {}) => {
  let url = 'leads/closer/';
  const query = [];

  if (filters.status) {
    query.push(`status=${encodeURIComponent(filters.status)}`);
  }

  if (filters.q) {
    query.push(`q=${encodeURIComponent(filters.q)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
}

const closerAssignLeadById = async (id) => {
  return await axiosInstance.get(`leads/closer/${id}`);
}

const getClosers = async () => {
  return await axiosInstance.get('employees/closers/');
};

const createLead = async (values) => {
  const { leadName, leadPhone, closerName, status, callUrl } = values;

  const payload = {
    lead_name: leadName,
    phone_number: leadPhone,
    source_url: callUrl,
    status: status,
    closer: closerName
  }

  return await axiosInstance.post("leads/create/", payload);
};

const updateLead = async (values, id) => {
  const { leadName, leadPhone, closerName, status, callUrl } = values;

  const payload = {
    lead_name: leadName,
    phone_number: leadPhone,
    source_url: callUrl,
    status: status,
    closer: closerName
  }

  return await axiosInstance.put(`leads/${id}/`, payload);
}

const changeLeadStatusByCloser = async (values, id) => {
  const payload = {
    status: values,
  }
  return await axiosInstance.patch(`leads/closer/${id}/status/`, payload);
}

const getUpperManagementClosers = async (filters = {}) => {
  let url = 'leads/all-closers/';
  const query = [];

  if (filters.status) {
    query.push(`status=${encodeURIComponent(filters.status)}`);
  }

  if (filters.closer) {
    // If closer can be array, convert accordingly
    if (Array.isArray(filters.closer)) {
      query.push(`closer=${encodeURIComponent(filters.closer.join(','))}`);
    } else {
      query.push(`closer=${encodeURIComponent(filters.closer)}`);
    }
  }

  if (filters.q) {
    query.push(`q=${encodeURIComponent(filters.q)}`);
  }

  if (filters.date) {
    query.push(`date=${encodeURIComponent(filters.date)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
};

const getUpperManagementLeadsFronters = async (filters = {}) => {

  let url = 'leads/all-fronters/';
  const query = [];

  if (filters.status) {
    query.push(`status=${encodeURIComponent(filters.status)}`);
  }

  if (filters.fronter) {
    // If fronter can be array, convert accordingly
    if (Array.isArray(filters.fronter)) {
      // e.g., fronter=name1,name2
      query.push(`fronter=${encodeURIComponent(filters.fronter.join(','))}`);
    } else {
      query.push(`fronter=${encodeURIComponent(filters.fronter)}`);
    }
  }

  if (filters.q) {
    query.push(`q=${encodeURIComponent(filters.q)}`);
  }

  if (filters.date) {
    query.push(`date=${encodeURIComponent(filters.date)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
}

const getUpperManagementFronters = async () => {
  return await axiosInstance.get('employees/fronters/');
}

const getSalesDepartmentEmployees = async (filters = {}) => {
  let url = 'employees/sales/';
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

const createFronterNotes = async (fileData) => {
  // const formData = new FormData();
  // formData.append('file', fileData);

  return await axiosInstance.post('fronter-notes/', {
    content: fileData
  })
};

const getFronterNotes = async () => {
  return await axiosInstance.get('fronter-notes/months/');
}

const getFronterNote = async (yearMonth) => {
  return await axiosInstance.get(`fronter-notes/${yearMonth}/`);
}

const getCloserFeedback = async (leadId) => {
  return await axiosInstance.get(`leads/${leadId}/feedback/`)
}

export {
  getLeads,
  createLead,
  updateLead,
  getClosers,
  closerAssignLeads,
  closerAssignLeadById,
  changeLeadStatusByCloser,
  getUpperManagementClosers,
  getUpperManagementLeadsFronters,
  getUpperManagementFronters,
  getSalesDepartmentEmployees,
  createFronterNotes,
  getFronterNotes,
  getFronterNote,
  getCloserFeedback
}
