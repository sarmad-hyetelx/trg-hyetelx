import axiosInstance from "services/Axios";
import dayjs from "dayjs";

const getCoordinationClients = async (filters = {}) => {

  let url = 'coordination/clients/';
  const query = [];

  if (filters.search) {
    query.push(`search=${encodeURIComponent(filters.search)}`);
  }

  if (filters.date) {
    query.push(`date=${encodeURIComponent(filters.date)}`);
  }

  if (filters.saleStatus) {
    if (!Array.isArray(filters.saleStatus) && filters.saleStatus !== null && filters.saleStatus !== '') {
      query.push(`sale_status=${encodeURIComponent(filters.saleStatus)}`);
    }
  }

  if (filters.status) {
    if (!Array.isArray(filters.status) && filters.status !== null && filters.status !== '') {
      query.push(`payment_status=${encodeURIComponent(filters.status)}`);
    }
  }

  if (query.length > 0) {
    url += `?${query.join('&')}`;
  }
  try {
    const { data } = await axiosInstance.get(url);
    return data;
  } catch (error) {
    return null;
  }
};

const callAllClients = async (clientId) => {
  try {
    const { data } = await axiosInstance.get(`coordination/clients/${clientId}/payments/`);
    return data;
  } catch (error) {
    return null;
  }
}

const createPayment = async (clientId, values) => {
  const { recurringCharges, freshWeb, upsellCharges, upsellDate, paymentPlatform, remaniningAmount, chargedOn, cardDetails } = values

  const payload = {
    client: clientId,
    recurring_charge: recurringCharges,
    fresh_web: freshWeb,
    upsell_charges: upsellCharges,
    upsell_date: dayjs(values.upsellDate).format('YYYY-MM-DD'),
    payment_platform: paymentPlatform,
    remaining_amount: remaniningAmount,
    card_info: cardDetails,
    notes: "string"
  }

  return await axiosInstance.post(`coordination/clients/${clientId}/payments/create/`, payload);
}

const updatePayment = async (clientId, paymentId, values) => {
  const { recurringCharges, freshWeb, upsellCharges, upsellDate, paymentPlatform, remaniningAmount, chargedOn, cardDetails } = values

  const payload = {
    client: clientId,
    recurring_charge: recurringCharges,
    fresh_web: freshWeb,
    upsell_charges: upsellCharges,
    upsell_date: dayjs(values.upsellDate).format('YYYY-MM-DD'),
    payment_platform: paymentPlatform,
    remaining_amount: remaniningAmount,
    card_info: cardDetails,
    notes: "string"
  }

  return await axiosInstance.put(`coordination/payments/${paymentId}/`, payload);
}

const getPaymentToUpdate = async (paymentId) => {
  return await axiosInstance.get(`coordination/payments/${paymentId}/`);
}

export { getCoordinationClients, callAllClients, createPayment, getPaymentToUpdate, updatePayment }
