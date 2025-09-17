import React, { useDeferredValue, useEffect, useState } from 'react';
import * as Yup from 'yup';
import GlobalField from 'components/Form/Field';
import GlobalForm from 'components/Form';
import GlobalDatePicker from 'components/Form/Date';
import GlobalNumberField from 'components/Form/NumberField';
import { createPayment, getPaymentToUpdate, updatePayment } from 'services/requests/coordinationRequest';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import GlobalSelector from 'components/Form/Select';
// CoordinationForm component allows the closer to create a client file by filling out various details such as client name, business info, status, and notes. 
// Upon form submission, a PDF is generated and downloaded, and a success toast message is displayed.

const coordinationFileSchema = Yup.object().shape({
  recurringCharges: Yup.number()
    .typeError('Recurring Charge must be a number')
    .required('Recurring Charge is required'),

  freshWeb: Yup.number()
    .typeError('Fresh Web must be a number')
    .required('Fresh Web is required'),

  upsellCharges: Yup.number()
    .typeError('Upsell Charges must be a number')
    .required('Upsell Charges is required'),

  upsellDate: Yup.date()
    .typeError('Upsell Date is required')
    .required('Upsell Date is required'),

  paymentPlatform: Yup.string()
    .min(2, 'Too short')
    .max(50, 'Too long')
    .required('Payment Platform is required'),

  remaniningAmount: Yup.number()
    .typeError('Remaining Amount must be a number')
    .required('Remaining Amount is required'),

  totalReceived: Yup.number()
    .typeError('Total Received must be a number')
    .required('Total Received is required'),

  chargedOn: Yup.date()
    .typeError('Charged On date is required')
    .required('Charged On date is required'),

  cardDetails: Yup.string()
    .min(2, 'Too short')
    .max(100, 'Too long')
    .required('Card Details are required'),
});

const paymentOptions = [
  { value: "paypal", label: "Paypal" },
  { value: "authorize_net", label: "Authorize.Net" },
  { value: "square", label: "Square" },
  { value: "stripe", label: "Stripe" }
]

const defaultInitialValues = {
  recurringCharges: '',
  freshWeb: '',
  upsellCharges: '',
  upsellDate: '',
  paymentPlatform: paymentOptions[0],
  remaniningAmount: '',
  totalReceived: '',
  chargedOn: '',
  cardDetails: '',
};

const CoordinationForm = () => {
  const [initialValues, setInitialValues] = useState(defaultInitialValues);
  const navigate = useNavigate();
  const { id, paymentId } = useParams();

  const fetchData = async () => {
    const result = await getPaymentToUpdate(paymentId);
    if (result.status === 200) {
      const data = result.data;
      setInitialValues({
        recurringCharges: data.recurring_charge || '',
        freshWeb: data.fresh_web || '',
        upsellCharges: data.upsell_charges || '',
        upsellDate: data.upsell_date ? dayjs(data.upsell_date) : '',
        paymentPlatform: data.payment_platform || paymentOptions[0],
        remaniningAmount: data.remaining_amount || '',
        totalReceived: data.total_received || '',
        chargedOn: data.charged_on ? dayjs(data.charged_on) : '',
        cardDetails: data.card_info || '',
      });
    }
  };

  useEffect(() => {
    if (paymentId) {
      fetchData();
    }
  }, [paymentId]);

  const onSubmit = async (values) => {
    let response;
    if (paymentId) {
      response = await updatePayment(id, paymentId, values);
      if (response.status === 200) {
        toast.success('Payment updated successfully');
      }
    } else {
      response = await createPayment(id, values);
      if (response.status === 201) {
        toast.success('Payment created successfully');
      }
    }

    if (response?.status === 200 || response?.status === 201) {
      navigate(-1);
    } else {
      toast.error('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="bg-white rounded-2xl dark:bg-gray-900 dark:bg-border">
      <GlobalForm
        enableReinitialize
        validationSchema={coordinationFileSchema}
        initialValues={initialValues}
        onSubmit={onSubmit}
        className="p-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <GlobalNumberField name="recurringCharges" labelName="Recurring Charge" placeHolder="Recurring Charge" />
          <GlobalNumberField name="freshWeb" labelName="Fresh Web" placeHolder="Fresh Web" />
          <GlobalNumberField name="upsellCharges" labelName="Upsell Charges" placeHolder="Upsell Charges" />
          <GlobalDatePicker name="upsellDate" labelName="Upsell Date" />
          <GlobalSelector name="paymentPlatform" labelName="Payment Platform" placeHolder="Payment Platform" options={paymentOptions} allowClear={false} />
          <GlobalNumberField name="remaniningAmount" labelName="Remaining Amount" placeHolder="Remaining Amount" />
          <GlobalNumberField name="totalReceived" labelName="Total Received" placeHolder="Total Received" />
          <GlobalDatePicker name="chargedOn" labelName="Charged On" />
          <GlobalField name="cardDetails" labelName="Card Details" placeHolder="Card Details" />
        </div>
      </GlobalForm>
    </div>
  );
};

export default CoordinationForm;