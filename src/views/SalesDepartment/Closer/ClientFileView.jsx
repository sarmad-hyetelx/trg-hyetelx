import React, { useState, useEffect } from 'react';
import { Spin } from 'antd';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getClientFile } from 'services/requests/clientFileRequest';
import generateAndDownloadClientFilePdf from 'services/generateClientFile';
import PrimaryButton from 'components/Buttons/PrimaryButton';

const defaultFile = {
  first_name: 'N/A',
  last_name: 'N/A',
  date: 'N/A',
  phone_number: 'N/A',
  business_name: 'N/A',
  business_link: 'N/A',
  fronter_name: 'N/A',
  closer_name: 'N/A',
  services: 'N/A',
  working_days_hours: 'N/A',
  area_radius_miles: 'N/A',
  closing_notes: 'N/A',
  upsell_notes: 'N/A',
  any_upsell: 'N/A',
  google_listing: 'N/A',
  aio_price: 'N/A',
  card_details: 'N/A',
};

const ClientFileView = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const cstFile = location.state?.fileData;

  const callClientFile = async () => {
    setLoading(true);
    try {
      const response = await getClientFile(id);
      if (response.status === 200) {
        setFile(response.data);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error('File not found');
        navigate('/sales-department/closer');
      } else {
        toast.error('Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (cstFile) {
      setFile(cstFile);
    } else if (id) {
      callClientFile();
    } else {
      // If neither cstFile nor id exists, fallback to default
      setFile(defaultFile);
    }
  }, [cstFile, id]);

  if (loading || !file) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <Spin size="large" />
      </div>
    );
  }

  const clientFileData = {
    'First Name': file.name || 'N/A',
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
  };

  const Section = ({ title, children }) => (
    <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-2xl shadow mb-6">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm text-gray-700 dark:text-gray-200">
        {children}
      </div>
    </div>
  );

  const InfoRow = ({ label, value }) => (
    <div>
      <span className="font-medium">{label}:</span> {value}
    </div>
  );

  return (
    <div className="p-6 md:p-8 bg-white dark:bg-gray-900 rounded-xl shadow">
      <Section title="Basic Info">
        <InfoRow label="First Name" value={file.name || 'N/A'} />
        <InfoRow label="Date" value={file.closing_date || 'N/A'} />
        <InfoRow label="Phone Number" value={file.phone_number || 'N/A'} />
      </Section>

      <Section title="Business Details">
        <InfoRow label="Business Name" value={file.business_name || 'N/A'} />
        <InfoRow label="Business Link" value={file.business_link || 'N/A'} />
        <InfoRow label="Fronter Name" value={file.fronter_name || 'N/A'} />
        <InfoRow label="Closer Name" value={file.closer_name || 'N/A'} />
      </Section>

      <Section title="Service Info">
        <InfoRow label="Services" value={file.services || 'N/A'} />
        <InfoRow label="Working Days and Hours" value={file.working_days_hours || 'N/A'} />
        <InfoRow label="Area/Radius Miles" value={file.area_radius_miles || 'N/A'} />
        <InfoRow label="Closing Notes" value={file.closing_notes || 'N/A'} />
      </Section>

      <Section title="Upsell & Payment Info">
        <InfoRow label="Upsell Notes" value={file.upsell_notes || 'N/A'} />
        <InfoRow label="Any Upsell" value={file.any_upsell || 'N/A'} />
        <InfoRow label="Google Listing" value={file.google_listing || 'N/A'} />
        <InfoRow label="AIO Price" value={file.aio_price || 'N/A'} />
        <InfoRow label="Card Details" value={file.card_details || 'N/A'} />
      </Section>

      <div className="text-right mt-6">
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
    </div>
  );
};

export default ClientFileView;
