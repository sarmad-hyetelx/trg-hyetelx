import React, { useDeferredValue, useEffect, useState } from 'react';
import * as Yup from 'yup';
import GlobalField from 'components/Form/Field';
import GlobalForm from 'components/Form';
import GlobalDatePicker from 'components/Form/Date';
import { useParams } from 'react-router-dom';
import generateAndDownloadPdf from 'services/generateClientFile';
import generateAndDownloadClientFilePdf from 'services/generateClientFile';
import { toast } from 'react-toastify';
import { Spin } from 'antd';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createFile, getClientFile, UpdateClientDFile } from 'services/requests/clientFileRequest';
import GlobalNumberField from 'components/Form/NumberField';
import { useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { getDirtyFields } from 'components/DirtyField/DirtyField';
import PrimaryButton from 'components/Buttons/PrimaryButton';
import { updateClientFile } from 'services/requests/qaRequests';

// CloserForm component allows the closer to create a client file by filling out various details such as client name, business info, status, and notes. 
// Upon form submission, a PDF is generated and downloaded, and a success toast message is displayed.

const ClientFile = () => {
  const location = useLocation();
  const userRoles = useSelector((state) => state.auth.user?.role || '');
  const isCloser = userRoles === 'closer';
  const navigate = useNavigate();

  const allowedRoles = ['qaManager', 'cstManager', 'qaExecutive', 'cstExecutive'];

  let file = location.state?.fileData;
  let clientId = location.state?.clientId;

  const closerFileSchema = Yup.object().shape({
    name: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('First name is required'),

    date: Yup.string()
      .required('Joining date is required'),
    phoneNumber: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Phone number is required'),
    buisnessName: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Buisness name is required'),
    buisnessLink: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Buisness link is required'),
    fronterName: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Fronter name is required'),
    closerName: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Closer name is required'),
    services: Yup.string()
      .min(2, 'Too Short!')
      .nullable(),
    workingDaysAndHours: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Working days and hours are required'),
    areaRadius: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Area/Radius Miles is required'),
    closingNotes: Yup.string()
      .required('Closing notes are required'),
    upsellNotes: Yup.string()
      .nullable(),
    googleListing: Yup.string()
      .required('Google list link is required'),
    aioPrice: Yup.string()
      .nullable(),
    cardDetails: Yup.string()
      .required('Card details are required'),
    anyUpsell: Yup.string()
      .nullable(),
  })

  let initialValues = {
    name: file?.name || '',
    lastName: file?.last_name || '',
    date: file?.closing_date ? dayjs(file.closing_date) : dayjs(),
    phoneNumber: file?.phone_number || '',
    buisnessName: file?.business_name || '',
    buisnessLink: file?.business_link || '',
    services: file?.services || '',
    areaRadius: file?.area_radius_miles || '',
    fronterName: file?.closer_name || '',
    closerName: file?.closer_name || '',
    closingNotes: file?.closing_notes || '',
    upsellNotes: file?.upsell_notes || '',
    anyUpsell: file?.any_upsell || '',
    googleListing: file?.google_listing || '',
    aioPrice: file?.aio_price || '',
    cardDetails: file?.card_details || '',
    workingDaysAndHours: file?.working_days_hours || '',
  }
  const clientFileData = {
    'First Name': file.name || 'N/A',
    'Last Name': file.name || 'N/A',
    'Date': file.closing_date || 'N/A',
    'Phone Number': file.phone_number || 'N/A',
    'Business Name': file.business_name || 'N/A',
    'Business Link': file.business_link || 'N/A',
    'Fronter Name': file.fronter_name || 'N/A',
    'Closer Name': file.closer_name || 'N/A',
    'Services': file.services || 'N/A',
    'Working Days and Hours': file.working_days_hours || 'N/A',
    'Area/Radius Miles': file.area_radius_miles || 'N/A',
    'Closing Notes': file.closing_notes || 'N/A',
    'Upsell Notes': file.upsell_notes || 'N/A',
    'Any Upsell': file.any_upsell || 'N/A',
    'Google Listing': file.google_listing || 'N/A',
    'AIO Price': file.aio_price || 'N/A',
    'Card Details': file.card_details || 'N/A',

  }

  const onSubmit = async (values) => {
    let data = await updateClientFile(clientId, file.id, file.lead, values)
    if (data.status === 200) {
      toast.success("Client file updated successfully")
      navigate(-1)
    }
  };

  const renderButton = () => (
    <div className="flex justify-end">
      {userRoles != 'qaExecutive' && (
        <div className="text-right mr-5">
          <PrimaryButton
            text="Download PDF"
            icon={<i className="ri-download-2-line" />}
            onClick={() =>
              generateAndDownloadClientFilePdf({
                fileTitle: file?.first_name || 'Client',
                formData: clientFileData,
              })
            }
          />
        </div>
      )}
      <PrimaryButton
        type="submit"
        text="Submit"
        className={'w-24'}
        disabled={!allowedRoles.includes(userRoles)}
      />
    </div>
  );

  return (
    <div className='bg-white rounded-2xl dark:bg-gray-900 dark:bg-border'>
      <GlobalForm
        enableReinitialize
        validationSchema={closerFileSchema}
        renderButton={renderButton}
        initialValues={initialValues}
        onSubmit={onSubmit}
        className={'p-6'}
      >
        {/* Section 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <GlobalField name="name" labelName="Name" placeHolder="Enter  Name" />
          <GlobalDatePicker name="date" labelName="Date" className="h-10" />

          <GlobalField name="phoneNumber" labelName="Phone Number" placeHolder="Enter phone number" />
          <GlobalField name="buisnessName" labelName="Business Name" placeHolder="Enter business name" />
          <GlobalField name="buisnessLink" labelName="Business Link" placeHolder="Enter business link" />
        </div>

        {/* Section 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <GlobalField name="fronterName" labelName="Fronter Name" placeHolder="Enter fronter name" disabled />
          <GlobalField name="closerName" labelName="Closer Name" placeHolder="Enter closer name" disabled />
        </div>

        {/* Section 3 */}
        <div className="mt-4">
          <GlobalField name="services" labelName="Services" placeHolder="Services..." className="h-[136px]" as />
        </div>

        {/* Section 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          <GlobalField name="workingDaysAndHours" labelName="Working Days and Hours" placeHolder="Enter working days" />
          <GlobalField name="areaRadius" labelName="Area/Radius Miles" placeHolder="Enter Area/Radius Miles" />
        </div>

        {/* Section 5 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <GlobalField name="closingNotes" labelName="Closing Notes" placeHolder="Enter closing notes" />
          <GlobalField name="upsellNotes" labelName="Upsell Notes" placeHolder="Upsell Notes" />
          <GlobalField name="anyUpsell" labelName="Any Upsell" placeHolder="Enter upsell" />
          <GlobalField name="googleListing" labelName="Google Listing" placeHolder="Enter google listing" />
          <GlobalNumberField name="aioPrice" labelName="AIO Price" placeHolder="Enter AIO Price" disbaled={!isCloser} />
          <GlobalField name="cardDetails" labelName="Card Details" placeHolder="Enter Card Details" />
        </div>
      </GlobalForm>
    </div >
  );
}

export default ClientFile;
