import React, { useEffect, useState } from 'react';
import GlobalSearchBar from 'components/Form/Search';
import GlobalTable from 'components/Table';
import GlobalForm from 'components/Form';
import GlobalDateRangePicker from 'components/Form/DateRange';
import FilledButton from 'components/Buttons/Filled';
import OutlinedButton from 'components/Buttons/Outlined';
import SecondaryButton from 'components/Buttons/SecondaryButton';
import PrimaryButton from 'components/Buttons/PrimaryButton';
import { ViewIcon } from 'components/Icons';
import GlobalDropDown from 'components/DropDown';
import SearchForm from 'views/SalesDepartment/SearchForm';
import GlobalField from 'components/Form/Field';
import { Link } from 'react-router-dom';
import { getCoordinationClients } from 'services/requests/coordinationRequest';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';
import { toast } from 'react-toastify';

// Its the list view of the cst manager where lsit of related data of cst manager will be displayed
const CoordinationClientList = () => {

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [filters, setFilters] = useState({
    status: null,
    saleStatus: null,
  });

  const { messages, sendMessage, subscribeUser, setMessages } = useWebSocket();

  useEffect(() => {
    callClients();
  }, [])

  useEffect(() => {
    subscribeUser("coordinationDeprtment", null, false);
  }, []);

  const componentKey = "coordinationClientList";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;

      if (
        msgId &&
        msg.entityType === "coordinationDeprtment" &&
        !isProcessed(componentKey, msgId)
      ) {
        toast.info("New Client Transfer to QA and Coordination Department");

        setClients((prevClients) => {
          const exists = prevClients.some(
            (client) => client.client_id === msg.data.client_id
          );
          if (exists) return prevClients;

          return [msg.data, ...prevClients];
        });

        markProcessed(componentKey, msgId);
      }
    });
  }, [messages, markProcessed, isProcessed]);

  const callClients = async (input, type) => {
    setLoading(true);
    const updatedFilters = { ...filters };

    if (type === 'status') updatedFilters.status = input;
    if (type === 'date') updatedFilters.date = input;
    if (type === 'saleStatus') updatedFilters.saleStatus = input;
    if (type === 'search') updatedFilters.search = input;

    if (typeof input === 'object' && input !== null) {
      if ('status' in input) updatedFilters.status = input.status;
      if ('saleStatus' in input) updatedFilters.saleStatus = input.saleStatus;
      if ('date' in input) updatedFilters.date = input.date;
      if ('search' in input) updatedFilters.search = input.search;
    }

    const shouldSkipFilters = input === undefined && type === undefined;
    const result = await getCoordinationClients(shouldSkipFilters ? {} : updatedFilters);
    if (result) {
      setClients(result);
    }

    setLoading(false);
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
      title: 'Client Names',
      dataIndex: 'clientName',
      key: 'clientName',
    },
    {
      title: 'Fronter Name',
      dataIndex: 'fronterName',
      key: 'fronterName',
    },
    {
      title: 'Closer Name',
      dataIndex: 'closerName',
      key: 'closerName',
    },

    {
      title: 'Sale Status',
      dataIndex: 'saleStatus',
      key: 'saleStatus',
    },
    {
      title: 'Payment Status',
      key: 'paymentStatus',
      dataIndex: 'paymentStatus',
    },
    {
      title: 'View',
      key: 'view',
      render: (text, record) => (
        <div className='cursor-pointer' title='View Client Info'>
          <Link to={`${record.key}/view`} state={{ clientName: record.clientName }}>
            <ViewIcon />
          </Link>
        </div>
      ),
    }
  ];

  const getPaymentButton = (status) => {
    switch (status?.toLowerCase()) {
      case 'charged':
        return <FilledButton text="Charged" className="w-24" />;
      case 'mrc':
        return <PrimaryButton text="MRC" className="w-24" />;
      case 'declined':
        return <SecondaryButton text="Declined" className="w-24" />;
      case 'pending':
      default:
        return <OutlinedButton text="Pending" className="w-24" />;
    }
  };


  const tableData = clients.map((item, index) => ({
    key: item.client_id?.toString() || index.toString(),
    clientId: item.client_id,
    clientName: item.client_name || '-',
    fronterName: item.fronter_name || '-',
    closerName: item.closer_name || '-',
    saleStatus: item.sale_status || 'N/A',
    paymentStatus: getPaymentButton(item.payment_status),
  }));

  return (
    <>
      <div className="bg-white rounded-2xl p-6 dark:bg-gray-900">
        <div >
          <GlobalForm initialValues={{}} renderButton={null}>
            <div className="flex flex-col md:flex-row gap-4 my-4">
              <div className='w-1/2'>
                <GlobalSearchBar
                  name="search"
                  placeholder='Search Client'
                  onSearchValue={(value) => {
                    const updatedFilters = { ...filters, search: value };
                    setFilters(updatedFilters)
                    callClients(updatedFilters);
                  }}
                />
              </div>
              <div className='w-1/3'>
                <GlobalDateRangePicker
                  name={'dateRange'}
                  onChange={(formattedDates) => callClients(formattedDates, 'date')}
                />
              </div>
              <div className="w-1/2">
                <GlobalDropDown
                  open={open}
                  onOpenChange={setOpen}
                  viewIcon={
                    <div onClick={() => setOpen(true)}>
                      <GlobalField
                        name="filterOption"
                        className="w-full cursor-pointer"
                        placeHolder="Filter By"
                        readOnly
                      />
                    </div>
                  }
                  menu={
                    <SearchForm
                      statusOptions={statusFilters}
                      saleFilterOptions={saleFilters}
                      closeDropdown={() => setOpen(false)}
                      roleUrl="coordinationManager"
                      onSubmit={callClients}
                    />
                  }
                />
              </div>
            </div>
          </GlobalForm>
        </div>
        <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
      </div>
    </>
  )
}

export default CoordinationClientList;
