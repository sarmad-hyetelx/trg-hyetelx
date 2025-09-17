import React from 'react';
import * as Yup from 'yup';
import GlobalField from 'components/Form/Field';
import GlobalForm from 'components/Form';
import { toast } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';
import { editOnBoardingNotes, editOrCreateBoardingNotes } from 'services/requests/qaRequests';
import { useSelector } from 'react-redux';
import PrimaryButton from 'components/Buttons/PrimaryButton';

const OnBoardingNotes = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const userRoles = useSelector((state) => state.auth.user?.role || '');
  const allowedRoles = ['qaManager', 'cstManager', 'qaExecutive', 'cstExecutive'];

  const fileData = location.state?.fileData || {};
  const clientId = location.state?.clientId;

  const boardingNotesSchema = Yup.object().shape({
    clientTarget: Yup.string().required('Client target is required'),
    websiteLink: Yup.string().url('Enter a valid URL').required('Website link is required'),
    number: Yup.string().matches(/^[0-9+\-()\s]+$/, 'Enter a valid phone number').required('Phone number is required'),
    pitchedClientAio: Yup.string().required('Pitched client AIO info is required'),
    aio: Yup.string().required('AIO is required'),
    businessLink: Yup.string().url('Enter a valid business URL').notRequired(),
    jumpedOverCall: Yup.string().required('This field is required'),
    fronterName: Yup.string().required('Fronter name is required'),
    closerName: Yup.string().required('Closer name is required'),
    disclaimer: Yup.string().required('Disclaimer is required'),
    workingDaysAndHours: Yup.string().required('Working days and hours are required'),
    paymentCard: Yup.string().required('Payment information is required'),
  });

  const renderButton = () => (
    <div className="flex justify-end">
      <PrimaryButton
        type="submit"
        text="Submit"
        className={'w-24'}
        disabled={!allowedRoles.includes(userRoles)}
      />
    </div>
  );

  const submitData = async (values) => {
    let result;
    if (currentPath.includes('/qa-department/qa-exective/boarding-notes') || currentPath.includes('/cst-department/cst-exective/boarding-notes')) {
      result = await editOrCreateBoardingNotes(clientId, values);
      if (result.status == 201) {
        toast.success("Notes Created successfully!")
      }
    } else {
      result = await editOnBoardingNotes(fileData.client, fileData.id, values)
      if (result.status == 200) {
        toast.success("Notes updated successfully!")
      }
    }
    navigate(-1)
  }

  return (
    <div className="px-4 md:px-8 dark:bg-gray-900 dark:bg-border rounded-2xl bg-white">
      <GlobalForm
        validationSchema={boardingNotesSchema}
        initialValues={{
          clientTarget: fileData.client_target || '',
          websiteLink: fileData.website_link || '',
          number: fileData.phone_number || '',
          pitchedClientAio: fileData.pitched_client_aio || '',
          aio: fileData.aio || '',
          businessLink: '',
          jumpedOverCall: fileData.jumped_over_call || '',
          fronterName: fileData.fronter_name || '',
          closerName: fileData.closer_name || '',
          disclaimer: fileData.disclaimer_given || '',
          workingDaysAndHours: fileData.working_days_hours || '',
          paymentCard: fileData.payment_via_link_card || '',
        }}
        renderButton={renderButton}
        onSubmit={submitData}
        className={'p-6'}
      >
        {/* Section 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <GlobalField name="clientTarget" labelName="Client Target" placeHolder="Enter client target" />
          <GlobalField name="websiteLink" labelName="Website Link" placeHolder="Enter website URL" />
          <GlobalField name="number" labelName="Phone Number" placeHolder="Enter phone number" />
          <GlobalField name="pitchedClientAio" labelName="Pitched the Client AIO" placeHolder="Describe how the client was pitched" />
          <GlobalField name="aio" labelName="AIO" placeHolder="Enter AIO details" />
          <GlobalField name="jumpedOverCall" labelName="Jumped Over the Call" placeHolder="Explain if skipped initial call" />
        </div>

        {/* Section 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <GlobalField name="fronterName" labelName="Fronter Name" placeHolder="Enter fronter's name" />
          <GlobalField name="closerName" labelName="Closer Name" placeHolder="Enter closer's name" />
        </div>

        {/* Section 3 */}
        <div className="mt-4">
          <GlobalField
            name="disclaimer"
            labelName="Disclaimer Given"
            placeHolder="Mention any service disclaimers"
            as
          />
        </div>

        {/* Section 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <GlobalField name="workingDaysAndHours" labelName="Working Days and Hours" placeHolder="Specify days and working hours" />
          <GlobalField name="paymentCard" labelName="Payment via Link/Card" placeHolder="Enter payment method or notes" />
        </div>
      </GlobalForm>
    </div>
  );
};

export default OnBoardingNotes;
