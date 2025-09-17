import React, { useState, useEffect } from 'react';
import { Spin } from 'antd';
import GlobalTable from 'components/Table';
import { EditIcon, ViewIcon } from 'components/Icons';
import SearchForm from 'views/SalesDepartment/SearchForm';
import GlobalModal from 'components/Modal';
import GlobalDropDown from 'components/DropDown';
import GlobalField from 'components/Form/Field';
import GlobalForm from 'components/Form';
import GlobalSelector from 'components/Form/Select';
import GlobalDateRangePicker from 'components/Form/DateRange';
import { Link } from 'react-router-dom';
import { getCstManagerClients, getAssignedCstExecutives, assignCstExecutiveToClient } from 'services/requests/cstRequest';
import { toast } from 'react-toastify';
import GlobalSearchBar from 'components/Form/Search';
import { useSelector } from 'react-redux';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';

// Its the list view of the cst manager where lsit of related data of cst manager will be displayed
const CstManagerList = () => {
  const [openModal, setOpenModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState('');
  const [open, setOpen] = useState(false);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectExecutives, setSeletedExecutives] = useState([]);
  const [filters, setFilters] = useState({
    status: null,
    saleStatus: null,
    cstExecutive: [],
  });

  const userRole = useSelector((state) => state.auth.user?.role || '');

  const callClients = async (input, type) => {
    setLoading(true);
    try {
      const updatedFilters = { ...filters };

      if (type === 'status') updatedFilters.status = input;
      if (type === 'date') updatedFilters.date = input;
      if (type === 'saleStatus') updatedFilters.saleStatus = input;
      if (type === 'cstExecutive') updatedFilters.cstExecutive = input;
      if (type === 'search') updatedFilters.search = input;

      if (typeof input === 'object' && input !== null) {
        if ('status' in input) updatedFilters.status = input.status;
        if ('saleStatus' in input) updatedFilters.saleStatus = input.saleStatus;
        if ('cstExecutive' in input) updatedFilters.cstExecutive = input.cstExecutive;
        if ('date' in input) updatedFilters.date = input.date;
        if ('search' in input) updatedFilters.search = input.search;
      }

      const shouldSkipFilters = input === undefined && type === undefined;
      const response = await getCstManagerClients(shouldSkipFilters ? {} : updatedFilters);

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

  const loggedInUserId = useSelector((state) => state.auth.user?.id || null);

  useEffect(() => {
    callClients();
  }, [])

  const componentKey = "cstManagerList";
  const { markProcessed, isProcessed } = useProcessedIds();
  const { messages, sendMessage, subscribeUser, setMessages } = useWebSocket();

  useEffect(() => {
    if (userRole === "cstManager") {
      subscribeUser("qaManagerToCstExecutive", loggedInUserId);
      subscribeUser("cstExecutiveOnBoardingNotes", loggedInUserId);
      subscribeUser("cstManagerToCstExecutive", loggedInUserId);
      subscribeUser("cstClientStatus", loggedInUserId);
      subscribeUser("cstManagerDeparment", null, false);
    } else {
      subscribeUser("managerDeparment", null, false);
    }
  }, [loggedInUserId]);

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;
      const { entityType, data, userId } = msg;

      // Handle messages for the logged-in CST manager
      if (
        (msg.entityType === "qaManagerToCstExecutive" || msg.entityType === "cstClientStatus" || msg.entityType === "cstExecutiveOnBoardingNotes") &&
        loggedInUserId === msg.userId &&
        !isProcessed(componentKey, msgId)
      ) {
        setClients((prevClients) => {
          const index = prevClients.findIndex(
            (client) => client.client_id === msg.data.client_id
          );

          if (index !== -1) {
            const updatedClients = [...prevClients];
            updatedClients[index] = {
              ...prevClients[index],
              ...msg.data,
            };
            toast.info(`Client ${msg.data.client_name} updated`);
            return updatedClients;
          }

          toast.info(`New client ${msg.data.client_name} assigned to you`);
          return [msg.data, ...prevClients];
        });

        markProcessed(componentKey, msgId);
      }

      // Handle messages for other roles (CST department)
      if (
        msg?.data?.client_id &&
        msg.entityType === "cstManagerDeparment" &&
        userRole !== "cstManager" &&
        !isProcessed(componentKey, msgId)
      ) {
        toast.info(`Client ${msg.data.client_name} Updated`);

        setClients((prevClients) => {
          const exists = prevClients.some(
            (client) => client.client_id === msg.data.client_id
          );

          if (exists) {
            return prevClients.map((client) =>
              client.client_id === msg.data.client_id
                ? { ...client, ...msg.data }
                : client
            );
          }

          return [msg.data, ...prevClients];
        });

        markProcessed(componentKey, msgId);
      }

      if (entityType === "managerDeparment" && userRole !== "cstManager") {
        // Skip if this message has already been processed
        if (isProcessed(componentKey, msgId)) return;

        setClients((prevClients) => {
          const exists = prevClients.some(
            (client) => client.client_id === data.client_id
          );

          if (exists) {
            toast.info(`Client ${data.client_name} updated`);
            return prevClients.map((client) =>
              client.client_id === data.client_id ? { ...client, ...data } : client
            );
          }

          toast.info(`New client ${data.client_name} added to department`);
          return [data, ...prevClients];
        });

        // Mark this message as processed
        markProcessed(componentKey, msgId);
        return;
      }
    });

  }, [messages, loggedInUserId, isProcessed, markProcessed]);
  const handleOpenModal = (record) => {
    setOpenModal(true);
    setSelectedRecord(record.viewReason)
  }

  const handleModalClose = () => {
    setSelectedRecord(null);
    setOpenModal(false);
  }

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

  const callAssignCstExecutives = async () => {
    const restult = await getAssignedCstExecutives();
    if (restult?.status === 200) {
      setSeletedExecutives(restult.data.cst_executives)
    }
  }

  const assignClinetToCstExecutive = async (clientId, qaExecutiveId, cstExecutiveName) => {
    const response = await assignCstExecutiveToClient(clientId, qaExecutiveId);
    if (response.status === 200) {
      toast.success("QA Executive assigned successfully");
      setClients(prev =>
        prev.map(client =>
          client.client_id === clientId
            ? { ...client, cst_executive_name: cstExecutiveName }
            : client
        )
      );
    }
  };

  const cstExecutivesOptions = selectExecutives
    ? selectExecutives.map((exectuive) => ({
      value: exectuive.id,
      label: exectuive.name,
      isLeaf: false
    }))
    : [];

  const tableHeading = [
    {
      title: 'Client Names',
      dataIndex: 'clientName',
      key: 'clientName',
    },
    {
      title: 'Assign Cst Executive',
      key: 'cstExectuitve',
      render: (text, record) => {
        const isAssigned = !!record.cstExectuitve && record.cstExectuitve !== '-';

        return (
          <GlobalForm
            initialValues={{ assignTo: isAssigned ? record.cstExectuitve : null }}
            renderButton={false}
            className="p-0 w-32"
          >
            <div className="w-32">
              <GlobalSelector
                name="assignTo"
                placeHolder="Select Cst"
                options={cstExecutivesOptions}
                disabled={isAssigned || userRole !== 'cstManager'}
                onOpenChange={(open) => {
                  if (open) callAssignCstExecutives();
                }}
                onChange={(value) => {
                  const selectedOption = cstExecutivesOptions.find(opt => opt.value === value);
                  const label = selectedOption?.label || '';
                  assignClinetToCstExecutive(record.clientId, value, label);
                }}
              />
            </div>
          </GlobalForm>
        );
      }
    },
    {
      title: 'CST Exec',
      key: 'cstExecutive',
      dataIndex: 'cstExecutive'
    },
    {
      title: 'Client Status',
      key: 'clientStatus',
      dataIndex: 'clientStatus'
    },
    {
      title: 'Sales Status',
      key: 'saleStatus',
      dataIndex: 'saleStatus'
    },
    {
      title: 'View Reason',
      key: 'viewReason',
      render: (text, record) =>
        (record.saleStatus === 'Deactivated' || record.saleStatus === 'Cancelled') ? (
          <div onClick={() => handleOpenModal(record)} className='cursor-pointer'>
            <ViewIcon />
          </div>
        ) : (
          'N/A'
        ),
    },
    {
      title: 'Client Number',
      key: 'clientNumber',
      dataIndex: 'clientNumber'
    },
    {
      title: 'Cst Feedback',
      key: 'cstFeedback',
      render: (text, record) => {
        const isDisabled = !record.cstFeedback || record.cstFeedback.length === 0;

        return isDisabled ? (
          <div className="opacity-50 cursor-not-allowed">
            <ViewIcon />
          </div>
        ) : (
          <div className="cursor-pointer">
            <Link
              to="cst-feedback"
              state={{ clientId: record.key, feedbackData: record.cstFeedback }}
            >
              <ViewIcon />
            </Link>
          </div>
        );
      }
    },
    {
      title: 'On Boarding Notes',
      key: 'onBoardingNotes',
      render: (text, record) =>
        record.onBoardingNotes !== null ? (
          <Link
            to="boarding-notes"
            state={{ fileData: record.onBoardingNotes }}
          >
            <EditIcon />
          </Link>
        ) : (
          <div className="text-gray-100 cursor-not-allowed opacity-50 ">
            <EditIcon />
          </div>
        ),
    },
    {
      title: 'Client File',
      key: 'clientFile',
      render: (text, record) => (
        <div className='cursor-pointer'>
          <Link
            to='view'
            state={{ fileData: record.clientFile, }}
          >
            <ViewIcon />
          </Link>
        </div>
      ),
    }
  ];

  const tableData = clients.map((item, index) => ({
    key: item.client_id?.toString() || index.toString(),
    clientId: item.client_id,
    clientName: item.client_name || '-',
    cstExectuitve: item.cst_executive_name || '-',
    cstExecutive: item.cst_executive_name || 'Not Assigned yet',
    clientFile: item.client_file || null,
    onBoardingNotes: item.onboarding_note || null,
    clientStatus: item.client_status || '-',
    saleStatus: item.sale_status || '-',
    feedbackStatus:
      (item.closer_feedback && Object.keys(item.closer_feedback).length) || item.cst_feedback?.length
        ? 'Done'
        : 'Pending',
    clientNumber: item.phone_number || '-',
    closerFeedback: item.closer_feedback
      ? { feedback: item.closer_feedback, editable: true }
      : { feedback: null, editable: false },
    cstFeedback:
      item.cst_feedback || 'No feedback yet.',
    viewReason: item.view_reason || '-',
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
                      statusOptions={filterOptions}
                      saleFilterOptions={saleFilters}
                      closeDropdown={() => setOpen(false)}
                      roleUrl="cstManager"
                      onSubmit={callClients}
                    />
                  }
                />
              </div>
            </div>
          </GlobalForm>
        </div>
        {/* {loading ? (
          <div className="flex justify-center items-center min-h-[300px]">
            <Spin size="large" />
          </div>
        ) :  */}
        <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
        {/* } */}
      </div>
      {openModal && (
        <GlobalModal
          title={"View Reason"}
          open={openModal}
          onCancel={handleModalClose}
        >
          <div className="space-y-2">
            <p> {selectedRecord}</p>
          </div>
        </GlobalModal>
      )}
    </>
  )
}

export default CstManagerList;
