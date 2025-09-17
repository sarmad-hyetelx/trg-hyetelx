import React, { useEffect, useState } from 'react';
import * as Yup from 'yup';
import SearchBar from 'components/Form/Search';
import { Spin } from 'antd';
import GlobalTable from 'components/Table';
import { EditIcon, FilePlusIcon, ViewIcon } from 'components/Icons';
import GlobalModal from 'components/Modal';
import GlobalField from 'components/Form/Field';
import GlobalForm from 'components/Form';
import { Link } from 'react-router-dom';
import GlobalSelector from 'components/Form/Select';
import GlobalDateRangePicker from 'components/Form/DateRange';
import GlobalDropDown from 'components/DropDown';
import SearchForm from 'views/SalesDepartment/SearchForm';
import { changeStatus, getCstExectuiveClients } from 'services/requests/cstRequest';
import { toast } from 'react-toastify';
import GlobalSearchBar from 'components/Form/Search';
import { useSelector } from 'react-redux';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';

// Its the list view of the cst executive where lsit of related data of cst executive will be displayed
const CstExecutiveList = () => {
  const [open, setOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [cardDetail, setCardDetail] = useState(false);
  const [clientNumber, setClientNumber] = useState({
    visible: false,
    number: '',
  });
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: null,
    saleStatus: null,
    qaExecutive: [],
  });
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState({
    clientId: null,
    newSaleStatus: null,
    previousStatus: null,
  });

  const callClients = async (input, type) => {
    setLoading(true);
    try {
      const updatedFilters = { ...filters };

      if (type === 'status') updatedFilters.status = input;
      if (type === 'date') updatedFilters.date = input;
      if (type === 'saleStatus') updatedFilters.saleStatus = input;
      if (type === 'qaExecutive') updatedFilters.qaExecutive = input;
      if (type === 'search') updatedFilters.search = input;

      if (typeof input === 'object' && input !== null) {
        if ('status' in input) updatedFilters.status = input.status;
        if ('saleStatus' in input) updatedFilters.saleStatus = input.saleStatus;
        if ('qaExecutive' in input) updatedFilters.qaExecutive = input.qaExecutive;
        if ('date' in input) updatedFilters.date = input.date;
        if ('search' in input) updatedFilters.search = input.search;
      }

      const shouldSkipFilters = input === undefined && type === undefined;
      const response = await getCstExectuiveClients(shouldSkipFilters ? {} : updatedFilters);

      if (response?.status === 200) {
        setClients(response.data);
      } else {
        console.error('Unexpected response:', response);
      }

      if (!shouldSkipFilters) {
        setFilters(updatedFilters);
      }
    } catch (error) {
      console.error('Error fetching QA Manager clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const { messages, sendMessage, subscribeUser, setMessages } = useWebSocket();
  const loggedInUserId = useSelector((state) => state.auth.user?.id || null);

  useEffect(() => {
    callClients();
  }, [])

  useEffect(() => {
    if (loggedInUserId != null) {
      subscribeUser("cstManagerToCstExecutive", loggedInUserId);
      subscribeUser("cstExecutiveOnBoardingNotes", loggedInUserId);
    }
  }, [])

  const componentKey = "cstExecutiveList";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;
      if (!msgId || isProcessed(componentKey, msgId)) return;

      if (
        msg?.data &&
        (msg.entityType === "cstManagerToCstExecutive" || msg.entityType === "cstExecutiveOnBoardingNotes")
      ) {
        setClients((prevClients) => {
          const index = prevClients.findIndex(
            (client) => client.client_id === msg.data.client_id
          );

          if (index !== -1) {
            toast.info(`Client ${msg.data.client_name} updated`);
            return prevClients.map((client, i) =>
              i === index ? { ...client, ...msg.data } : client
            );
          } else {
            toast.info(`New client ${msg.data.client_name} assigned to you`);
            return [msg.data, ...prevClients];
          }
        });
      }

      markProcessed(componentKey, msgId);
    });
  }, [messages, loggedInUserId, isProcessed, markProcessed]);

  const viewReason = Yup.object().shape({
    viewReason: Yup.string()
      .required('Reason is required'),
  });

  const handleStatus = (newStatus, record) => {
    setPendingStatusUpdate({
      clientId: record.key,
      newSaleStatus: newStatus,
      previousStatus: record.saleStatus,
    });

    setClients(prev =>
      prev.map(client =>
        client.client_id.toString() === record.key
          ? { ...client, sale_status: newStatus }
          : client
      )
    );

    setOpenModal(true);
  };

  const handleClose = () => {
    if (pendingStatusUpdate.clientId && pendingStatusUpdate.previousStatus) {
      setClients(prev =>
        prev.map(client =>
          client.client_id.toString() === pendingStatusUpdate.clientId
            ? { ...client, sale_status: pendingStatusUpdate.previousStatus }
            : client
        )
      );
    }

    setOpenModal(false);
    setPendingStatusUpdate({ clientId: null, newSaleStatus: null, previousStatus: null });
  };


  const clientStatus = [
    { value: 'preActive', label: 'Pre Active' },
    { value: 'active', label: 'Active' },
  ]

  const salesStatus = [
    { value: 'Free Month', label: 'Free Month' },
    { value: 'Cancelled', label: 'Cancelled' },
    { value: 'Deactivated', label: 'Deactivated' },
    { value: 'Upsell', label: 'Upsell' },
    { value: 'AIO Service', label: 'AIO Service' },
  ]

  const filterOptions = [
    { value: 'active', label: 'Active' },
    { value: 'preActive', label: 'Pre Active' },
  ]

  const saleFilters = [
    { value: 'Fresh', label: 'Fresh' },
    { value: 'Free Month', label: 'Free Month' },
    { value: 'Cancelled', label: 'Cancelled' },
    { value: 'Deactivated', label: 'Deactivated' }
  ]

  const setClientStatus = async (clientId, updatedFields) => {
    const result = await changeStatus(clientId, updatedFields);

    if (result.status === 200) {
      toast.success(result.data?.message || "Status updated successfully");

      setClients(prev =>
        prev.map(client =>
          client.client_id?.toString() === clientId
            ? {
              ...client,
              clientStatus: updatedFields.clientStatus,
              client_status: updatedFields.clientStatus.toLowerCase(),
            }
            : client
        )
      );
    } else {
      toast.error("Failed to update status");
    }
  };

  const tableHeading = [
    {
      title: 'Client Names',
      dataIndex: 'clientName',
      key: 'clientName',
    },
    {
      title: "Client Status",
      dataIndex: 'clientStatus',
      render: (text, record) => (
        <GlobalForm
          initialValues={{ clientStatus: record.clientStatus || clientStatus[0].value }}
          renderButton={false}
          className={'p-0 w-32'}
        >
          <div className='w-32'>
            <GlobalSelector
              name="clientStatus"
              placeholder="Select status"
              options={clientStatus}
              disabled={record.clientStatus?.toLowerCase() === 'active'}
              allowClear={false}
              onChange={(value) => setClientStatus(record.key, { clientStatus: value })}
            />
          </div>
        </GlobalForm>
      ),
    },
    {
      title: "Sale Status",
      dataIndex: 'saleStatus',
      render: (text, record) => (
        <GlobalForm
          key={record.clientId + '-' + record.saleStatus}
          initialValues={{ saleStatus: record.saleStatus }}
          enableReinitialize
          renderButton={false}
          className='p-0 w-32'
        >
          <GlobalSelector
            name="saleStatus"
            placeholder="Select status"
            options={salesStatus}
            allowClear={false}
            onChange={(value) => handleStatus(value, record)}
          />
        </GlobalForm>
      )
    },
    {
      title: 'Client Numbers',
      key: 'clientNumber',
      render: (text, record) => (
        <div onClick={() => setClientNumber({ visible: true, number: record.clientNumber })} className="cursor-pointer">
          {record.clientNumber}
        </div>
      ),
    },
    // {
    //   title: 'Card Details',
    //   key: 'cardDetails',
    //   render: (text, record) => (
    //     <div onClick={() => setCardDetail(true)} className='cursor-pointer'>
    //       <EditIcon />
    //     </div>
    //   ),
    // },
    {
      title: 'Client File',
      key: 'clientFile',
      render: (text, record) => (
        <Link to="client-file" state={{ fileData: record.clientFile, clientId: record.clientId }}>
          <EditIcon />
        </Link>
      ),
    },
    {
      title: 'Onboarding Notes',
      key: 'onBoardingNotes',
      render: (_, record) => (
        <div className='flex gap-4 items-center'>
          {record.onBoardingNotes ? (
            <div className='opacity-50 cursor-not-allowed'>
              <FilePlusIcon />
            </div>
          ) : (
            <Link
              to='boarding-notes'
              state={{ clientId: record.key, fileData: record.onBoardingNotes }}
            >
              <FilePlusIcon />
            </Link>
          )}

          {record.onBoardingNotes ? (
            <Link
              to='edit-boarding-notes'
              state={{ clientId: record.key, fileData: record.onBoardingNotes }}
            >
              <EditIcon />
            </Link>
          ) : (
            <div className='opacity-50 cursor-not-allowed' title="No file to edit">
              <EditIcon />
            </div>
          )}
        </div>
      ),
    }
  ];

  const tableData = clients.map((item, index) => ({
    key: item.client_id?.toString() || index.toString(),
    clientId: item.client_id,
    clientName: item.client_name || '-',
    closerName: item.closer_name || '-',
    exectName: item.qa_executive_name || '-',
    cstManagerName: item.cst_manager_name || '-',
    qaManager: item.qa_manager_name ? 'Accepted' : 'Not Accepted',
    clientFile: item.client_file || null,
    onBoardingNotes: item.onboarding_note || null,
    clientStatus: item.client_status || null,
    saleStatus: item.sale_status || 'Fresh',
    feedbackStatus:
      (Array.isArray(item.closer_feedback) && item.closer_feedback.length > 0) ||
        (Array.isArray(item.cst_feedback) && item.cst_feedback.length > 0)
        ? 'Done'
        : 'Pending',
    clientNumber: item.phone_number || '-',
    closerFeedback:
      item.closer_feedback && typeof item.closer_feedback === 'object'
        ? { feedback: item.closer_feedback, editable: true }
        : { feedback: null, editable: false },
    cstFeedback: Array.isArray(item.cst_feedback) && item.cst_feedback.length > 0
      ? item.cst_feedback
      : 'No feedback yet.',
    viewReason: item.view_reason || '-',
  }));

  return (
    <>
      <div className="bg-white rounded-2xl p-6 dark:bg-gray-900">
        <div>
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
              <div className="w-1/5">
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
                      statusOptions={filterOptions}
                      saleFilterOptions={saleFilters}
                      closeDropdown={() => setOpen(false)}
                      roleUrl="cstExecutive"
                      onSubmit={callClients}
                    />
                  }
                />
              </div>
            </div>
          </GlobalForm>
        </div >
        <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
      </div >
      {openModal && (
        <GlobalModal title={'Add Reason'} open={openModal} onCancel={handleClose}>
          <GlobalForm
            validationSchema={viewReason}
            initialValues={{ viewReason: '' }}
            onSubmit={async (values) => {
              if (pendingStatusUpdate.clientId && pendingStatusUpdate.newSaleStatus) {
                const result = await changeStatus(pendingStatusUpdate.clientId, {
                  saleStatus: pendingStatusUpdate.newSaleStatus,
                  reason: values.viewReason,
                });

                if (result.status === 200) {
                  toast.success("Sale status updated successfully!");
                  callClients();
                } else {
                  toast.error("Failed to update sale status");
                }
              }

              setOpenModal(false);
              setPendingStatusUpdate({ clientId: null, newSaleStatus: null });
            }}
          >
            <div>
              <GlobalField name="viewReason" placeHolder="Add Reason" as />
            </div>
          </GlobalForm>
        </GlobalModal>
      )}
      {
        cardDetail && (
          <GlobalModal title={'Add Reason'} open={cardDetail} onCancel={() => setCardDetail(false)}>
            <div>
              Card Numbre: 1234 1234 1234 1234
            </div>
            <div>
              Card Expiry: 10/10/2030
            </div>
          </GlobalModal>
        )
      }

      {
        clientNumber.visible && (
          <GlobalModal
            title="New number"
            open={clientNumber.visible}
            onCancel={() => setClientNumber({ visible: false, number: '' })}
          >
            <GlobalForm
              initialValues={{ Number: clientNumber.number }}
              onSubmit={(values) => {
                console.log('Submitted values:', values);
              }}
            >
              <div>
                <GlobalField name="Number" placeHolder="New number" />
              </div>
            </GlobalForm>
          </GlobalModal>
        )
      }
    </>
  );
};

export default CstExecutiveList;
