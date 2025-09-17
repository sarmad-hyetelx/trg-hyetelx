import axiosInstance from "services/Axios";
import { store } from "store";
import dayjs from "dayjs";

const getQaManagerClients = async (filters = {}) => {
  let url = 'qa/manager/clients/';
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

  if (filters.qaExecutive) {
    if (Array.isArray(filters.qaExecutive)) {
      if (filters.qaExecutive.length > 0) {
        query.push(`qa_executive=${encodeURIComponent(filters.qaExecutive.join(','))}`);
      }
    } else if (filters.qaExecutive !== '') {
      query.push(`qa_executive=${encodeURIComponent(filters.qaExecutive)}`);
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

const getQaExectuiveClients = async (filters = {}) => {
  let url = 'qa/executive/clients/';
  const query = [];

  if (filters.searchClient) {
    query.push(`client_name=${encodeURIComponent(filters.searchClient)}`);
  }

  if (filters.searchCloser) {
    query.push(`closer_name=${encodeURIComponent(filters.searchCloser)}`);
  }

  if (filters.searchCST) {
    query.push(`cst_executive_name=${encodeURIComponent(filters.searchCST)}`);
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }

  return await axiosInstance.get(url);
}

const getQaDepartmentEmployees = async (filters = {}) => {
  let url = 'employees/qa/';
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

const acceptLead = async (leadId) => {
  return await axiosInstance.post(`qa/accept-lead/${leadId}/`);
}

const updateClientFile = async (clientId, fileId, leadId, values) => {
  try {
    const {
      closerName,
      name,
      date,
      phoneNumber,
      buisnessName,
      buisnessLink,
      services,
      workingDaysAndHours,
      areaRadius,
      closingNotes,
      anyUpsell,
      upsellNotes,
      googleListing,
      aioPrice,
      cardDetails
    } = values;

    const payload = {
      id: fileId,
      lead: leadId,
      closer_name: closerName,
      name,
      closing_date: date?.format ? date.format("YYYY-MM-DD") : null,
      phone_number: phoneNumber,
      business_name: buisnessName,
      business_link: buisnessLink,
      services,
      working_days_hours: workingDaysAndHours,
      area_radius_miles: areaRadius,
      closing_notes: closingNotes,
      any_upsell: anyUpsell,
      upsell_notes: upsellNotes,
      google_listing: googleListing,
      aio_price: Number(aioPrice),
      card_details: cardDetails,
    };

    return await axiosInstance.put(`qa/edit-client-file/${clientId}/`, payload);
  } catch (error) {
    throw error;
  }
};

const getAssignedQaExecutives = async () => {
  return await axiosInstance.get('qa/executives/');
}

const assignQaExecutiveToClient = async (clientId, executiveId) => {
  return await axiosInstance.post(`qa/assign-executive/${clientId}/`, {
    qa_executive_id: executiveId
  });
}

const getAllCstManagers = async () => {
  return await axiosInstance.get(`qa/cst-managers/`);
}

const assignCstManagerToClient = async (clientId, managerId) => {
  return await axiosInstance.post(`qa/forward-to-cst/${clientId}/`, {
    cst_manager_id: managerId
  });
}

const editOnBoardingNotes = async (cliendId, onBoardingId, values) => {
  const { clientTarget, websiteLink, number, pitchedClientAio, aio, jumpedOverCall, fronterName, closerName, disclaimer, workingDaysAndHours, paymentCard } = values

  const payload = {
    id: onBoardingId,
    client_target: clientTarget,
    website_link: websiteLink,
    phone_number: number,
    pitched_client_aio: pitchedClientAio,
    aio: aio,
    jumped_over_call: jumpedOverCall,
    fronter_name: fronterName,
    closer_name: closerName,
    disclaimer_given: disclaimer,
    working_days_hours: workingDaysAndHours,
    payment_via_link_card: paymentCard,
    client: cliendId
  }
  return await axiosInstance.put(`qa/edit-onboarding-notes/${cliendId}/`, payload)
}

const editOrCreateBoardingNotes = async (cliendId, values) => {
  const { clientTarget, websiteLink, number, pitchedClientAio, aio, jumpedOverCall, fronterName, closerName, disclaimer, workingDaysAndHours, paymentCard } = values
  const payload = {
    client_target: clientTarget,
    website_link: websiteLink,
    phone_number: number,
    pitched_client_aio: pitchedClientAio,
    aio: aio,
    jumped_over_call: jumpedOverCall,
    fronter_name: fronterName,
    closer_name: closerName,
    disclaimer_given: disclaimer,
    working_days_hours: workingDaysAndHours,
    payment_via_link_card: paymentCard,

    client: cliendId
  }
  return await axiosInstance.post(`onboarding-notes/create-or-update/`, payload)
}

const createFeedback = async (clientId, feedBackType, values) => {
  const creatorId = store.getState()?.auth?.user?.id;
  const feedback_text = values.closerFeedBack || values.cstFeedBack;
  const payload = {
    feedback_type: feedBackType,
    feedback_text,
    editable: true,
    client: clientId,
    created_by: creatorId
  }
  return await axiosInstance.post(`qa/feedback/closer/create/`, payload)
}

const createCstFeedback = async (clientId, values) => {
  const { date, number, trends, callDuration, cstFeedBack } = values;

  const payload = {
    client: clientId,
    feedback_text: "Client needs assistance with onboarding process",
    date: dayjs(date).format('YYYY-MM-DD'),
    number,
    trends,
    call_duration: callDuration,
    cst_feedback: cstFeedBack
  };

  return await axiosInstance.post(`qa/feedback/cst/create/`, payload);
};

const editCstFeedBack = async (client_id, values) => {
  const payload = { feedback_text: values.cstFeedBack }
  return await axiosInstance.put(`qa/edit-cst-feedback/${client_id}/`, payload)
}

const createCloserFeedBack = async (client_id, values) => {
  const payload = { feedback_text: values.closerFeedBack, client: client_id }
  return await axiosInstance.post(`qa/feedback/closer/create/`, payload)
}

const editCloserFeedBack = async (client_id, values, needRevision) => {
  const payload = { feedback_text: values.closerFeedBack, needs_revision: needRevision }
  return await axiosInstance.put(`qa/edit-closer-feedback/${client_id}/`, payload)
}

export {
  getQaManagerClients,
  acceptLead,
  getQaDepartmentEmployees,
  updateClientFile,
  getAssignedQaExecutives,
  assignQaExecutiveToClient,
  getAllCstManagers,
  assignCstManagerToClient,
  editOnBoardingNotes,
  getQaExectuiveClients,
  editOrCreateBoardingNotes,
  createFeedback,
  editCstFeedBack,
  editCloserFeedBack,
  createCstFeedback,
  createCloserFeedBack
}
