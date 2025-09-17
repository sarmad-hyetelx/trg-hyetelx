import React, { useEffect, useState } from 'react';
import SearchBar from 'components/Form/Search';
import GlobalTable from 'components/Table';
import GlobalForm from 'components/Form';
import GlobalDateRangePicker from 'components/Form/DateRange';
import FilledButton from 'components/Buttons/Filled';
import OutlinedButton from 'components/Buttons/Outlined';
import SecondaryButton from 'components/Buttons/SecondaryButton';
import PrimaryButton from 'components/Buttons/PrimaryButton';
import GlobalSelector from 'components/Form/Select';
import { EditIcon, ViewIcon } from 'components/Icons';
import { Link } from 'react-router-dom';
import GlobalModal from 'components/Modal';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { callAllClients } from 'services/requests/coordinationRequest';
import GlobalDropDown from 'components/DropDown';
import SearchForm from 'views/SalesDepartment/SearchForm';
import GlobalField from 'components/Form/Field';

// Its the list view of the cst manager where lsit of related data of cst manager will be displayed
const CoordinationClientView = () => {

  const [openModal, setOpenModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState('');
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const callClients = async () => {
    setLoading(true);
    const result = await callAllClients(id);

    if (result) {
      setClients(result);
    }

    setLoading(false);
  };

  useEffect(() => {

    if (id) {
      callClients(id)
    }
  }, [id])

  const handleOpenModal = (record) => {
    setOpenModal(true);
    setSelectedRecord(record.cardDetails)
  }

  const handleModalClose = () => {
    setSelectedRecord(null);
    setOpenModal(false);
  }

  const statusFilters = [
    { value: 'charged', label: 'Charged' },
    { value: 'chargeAgain', label: 'Charge Again' },
    { value: 'declined', label: 'Declined' },
    { value: 'pending', label: 'Pending' }
  ]

  const saleFilters = [
    { value: 'fresh', label: 'Fresh' },
    { value: 'freeMonth', label: 'Free Month' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'deActivated', label: 'Deactivated' }
  ]

  const tableHeading = [
    {
      title: 'Recurring Charges',
      dataIndex: 'recurringCharges',
      key: 'recurringCharges',
    },
    {
      title: 'Fresh Web',
      dataIndex: 'freshWeb',
      key: 'freshWeb',
    },
    {
      title: 'Upsell Charges',
      dataIndex: 'upsellCharges',
      key: 'upsellCharges',
    },
    {
      title: 'Upsell Date',
      dataIndex: 'upsellDate',
      key: 'upsellDate',
    },
    {
      title: 'Payment Platform',
      dataIndex: 'paymentPlatform',
      key: 'paymentPlatform',
    },
    {
      title: 'Remaining Amount',
      dataIndex: 'pendingAmount',
      key: 'pendingAmount',
    },
    {
      title: 'Total Received',
      dataIndex: 'totalReceived',
      key: 'totalReceived',
    },
    {
      title: 'Charged On',
      dataIndex: 'chargedOn',
      key: 'chargedOn',
    },
    {
      title: 'Card Details',
      dataIndex: 'cardDetails',
      render: (text, record) => (
        <div className='cursor-pointer'>
          <div onClick={() => handleOpenModal(record)} className='cursor-pointer'>
            <ViewIcon />
          </div>
        </div>
      )
    },
    {
      title: 'Edit',
      key: 'edit',
      render: (text, record) => (
        <div className='cursor-pointer' title='Edit'>
          <Link to={`edit/${record.key}`}>
            <EditIcon />
          </Link>
        </div>
      ),
    },
  ];

  const formatCurrency = (amount) => {
    if (isNaN(amount)) return '$0.00';
    return `$${parseFloat(amount).toFixed(2)}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  };

  const capitalize = (text) => {
    if (!text) return '-';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  const maskCard = (card) => {
    if (!card || card.length < 4) return '**** **** **** ****';
    return `**** **** **** ${card.slice(-4)}`;
  };

  const tableData = clients.map((item, index) => ({
    key: item.id?.toString() || index.toString(),
    clientName: item.client_name || '-',
    saleStatus: item.sale_status || '-',
    recurringCharges: formatCurrency(item.recurring_charge),
    freshWeb: formatCurrency(item.fresh_web),
    upsellCharges: formatCurrency(item.upsell_charges),
    upsellDate: formatDate(item.upsell_date),
    paymentPlatform: capitalize(item.payment_platform),
    totalReceived: formatCurrency(item.total_received),
    pendingAmount: formatCurrency(item.remaining_amount),
    paymentStatus: (item.payment_status),
    cardDetails: maskCard(item.card_info),
    chargedOn: formatDate(item.charge_date),
  }));

  const clientName = location.state?.clientName;

  return (
    <>
      <div className="bg-white rounded-2xl p-6 dark:bg-gray-900">
        <div className='flex items-center justify-between w-full my-4'>
          <div className='w-full'>
            {/* <GlobalForm initialValues={[]} renderButton={null}>
              <div className="flex flex-col md:flex-row gap-4">
                <div className='w-full md:w-1/3'>
                  <GlobalDateRangePicker name={'dateRange'} />
                </div>
              </div>
            </GlobalForm> */}
          </div>
          <div className='ml-4'>
            <Link to="create">
              <PrimaryButton text="Add Payment" />
            </Link>
          </div>
        </div>

        <div className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Client Name: <span className="text-deepTeal dark:text-deepTeal">{clientName}</span>
        </div>
        <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
      </div>

      {openModal && (
        <GlobalModal
          title={"View Card Detail"}
          open={openModal}
          onCancel={handleModalClose}
        >
          <div className="gap-4 space-y-4">
            <div>
              <p className="text-gray-500 text-sm mb-1">Card Number</p>
              <p className="font-medium">{selectedRecord}</p>
            </div>
          </div>
        </GlobalModal>
      )}
    </>
  )
}

export default CoordinationClientView;
