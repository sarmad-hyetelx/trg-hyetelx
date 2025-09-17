import axiosInstance from "services/Axios";

const getClientFile = async (id) => {
  try {
    return await axiosInstance.get(`client-files/${id}/`, {
    });
  } catch (error) {
    console.error('Error fetching closers:', error);
    throw error;
  }
}

const createFile = async (values, id) => {
  try {
    const { name, date, phoneNumber, buisnessName, buisnessLink, services, workingDaysAndHours, areaRadius, closingNotes, anyUpsell, upsellNotes, googleListing, aioPrice, cardDetails, leadPhone, closerName, fronterName, callUrl,
    } = values;

    const payload = {
      lead: Number(id),
      name: name,
      closing_date: date?.format ? date.format("YYYY-MM-DD") : null,
      phone_number: phoneNumber || leadPhone,
      business_name: buisnessName,
      business_link: buisnessLink,
      services: services,
      working_days_hours: workingDaysAndHours,
      area_radius_miles: areaRadius,
      closing_notes: closingNotes,
      any_upsell: anyUpsell,
      upsell_notes: upsellNotes,
      google_listing: googleListing,
      aio_price: aioPrice,
      card_details: cardDetails,
      closer_name: closerName !== "N/A" ? closerName : null,
      fronter_name: fronterName,
      // status: status,
      call_url: callUrl
    };

    return await axiosInstance.post("client-files/", payload);
  } catch (error) {
    throw error;
  }
}

const UpdateClientDFile = async (values, id) => {
  try {
    const payload = {
      lead: id
    };
    if (values.name !== undefined) payload.name = values.name;
    if (values.date !== undefined) {
      payload.closing_date =
        typeof values.date === 'string'
          ? values.date
          : values.date?.format("YYYY-MM-DD");
    }
    if (values.phoneNumber !== undefined) payload.phone_number = values.phoneNumber;
    if (values.buisnessName !== undefined) payload.business_name = values.buisnessName;
    if (values.buisnessLink !== undefined) payload.business_link = values.buisnessLink;
    if (values.services !== undefined) payload.services = values.services;
    if (values.workingDaysAndHours !== undefined)
      payload.working_days_hours = values.workingDaysAndHours;
    if (values.areaRadius !== undefined) payload.area_radius_miles = values.areaRadius;
    if (values.closingNotes !== undefined) payload.closing_notes = values.closingNotes;
    if (values.anyUpsell !== undefined) payload.any_upsell = values.anyUpsell;
    if (values.upsellNotes !== undefined) payload.upsell_notes = values.upsellNotes;
    if (values.googleListing !== undefined) payload.google_listing = values.googleListing;
    if (values.aioPrice !== undefined) payload.aio_price = values.aioPrice;
    if (values.cardDetails !== undefined) payload.card_details = values.cardDetails;

    return await axiosInstance.patch(`client-files/`, payload);
  } catch (error) {
    throw error;
  }
};

export { createFile, getClientFile, UpdateClientDFile }
