import React, { useState, useEffect } from 'react';
import GlobalSearchBar from 'components/Form/Search';
import GlobalSelector from 'components/Form/Select';
import GlobalTable from 'components/Table';
import { FilePlusIcon, ViewIcon } from 'components/Icons';
import GlobalForm from 'components/Form';
import { EditIcon } from 'components/Icons';
import { Link } from 'react-router-dom';
import GlobalField from 'components/Form/Field';
import GlobalDropDown from 'components/DropDown';
import SearchForm from 'views/SalesDepartment/SearchForm';
import { useSelector } from 'react-redux';
import { closerAssignLeads, changeLeadStatusByCloser, getUpperManagementClosers, getCloserFeedback } from 'services/requests/salesRequest';
import { toast } from 'react-toastify';
import GlobalDateRangePicker from 'components/Form/DateRange';
import GlobalModal from 'components/Modal';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';

export default function CloserList() {
  const [openFeedbackModal, setOpenFeedbackModal] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState('');
  const [leads, setLeads] = useState(null);
  const [loading, setLoading] = useState(false);
  const [closerFilters, setCloserFilters] = useState({});

  const callAllLeads = async (input, type) => {
    setLoading(true);

    const updatedFilters = { ...closerFilters };

    if (type === 'q') updatedFilters.q = input;
    if (type === 'status') updatedFilters.status = input;

    if (typeof input === 'object' && input !== null) {
      if ('status' in input) updatedFilters.status = input.status;
      if ('q' in input) updatedFilters.q = input.q;
    }

    const response = await closerAssignLeads(updatedFilters);

    if (response.status === 200) {
      const data = response.data
      const filteredLeads = data.filter(lead => lead.status !== 'preActive')
      setLeads(filteredLeads);
    } else {
      console.warn('Unexpected status code:', response.status);
    }
    setLoading(false);
  };

  const callCeoClosers = async (input, type) => {
    setLoading(true);

    const updatedFilters = { ...closerFilters };

    if (type === 'q') updatedFilters.q = input;
    if (type === 'date') updatedFilters.date = input;
    if (type === 'status') updatedFilters.status = input;
    if (type === 'closer') updatedFilters.closer = input;

    if (typeof input === 'object' && input !== null) {
      if ('status' in input) updatedFilters.status = input.status;
      if ('closer' in input) updatedFilters.closer = input.closer;
      if ('q' in input) updatedFilters.q = input.q;
      if ('date' in input) updatedFilters.date = input.date;
    }

    const response = await getUpperManagementClosers(updatedFilters);

    if (response.status === 200) {
      setLeads(response.data.leads);
    } else {
      console.error("Unexpected response:", response);
    }
    setCloserFilters(updatedFilters)
    setLoading(false);
  };

  const userRole = useSelector((state) => state.auth.user?.role || '');
  const loggedInUserId = useSelector((state) => state.auth.user?.id || null)
  const { messages, sendMessage, subscribeUser, setMessages } = useWebSocket();

  useEffect(() => {
    if (loggedInUserId != null) {
      subscribeUser("saleDepartment", loggedInUserId);
      subscribeUser("qaManager", null, false);
    }

    if (userRole != 'closer') {
      subscribeUser("saleManagementCloserDepartment", null, false);
    }

  }, [loggedInUserId, subscribeUser]);

  const componentKey = "closerComponent"; // unique for this component
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;
      if (!msgId || isProcessed(componentKey, msgId)) return;
      // --- SALE EXECUTIVE ASSIGNED
      if (msg?.data?.lead_name && msg.entityType === "saleDepartment") {
        setLeads((prevLeads) => {
          const safeLeads = prevLeads ?? [];
          const index = safeLeads.findIndex((lead) => lead.id === msg.data.id);

          if (index !== -1) {
            const updatedLeads = [...safeLeads];
            updatedLeads[index] = { ...safeLeads[index], ...msg.data };
            toast.info("Lead Updated");
            return updatedLeads;
          }

          toast.info("New Lead Assigned to you");
          return [msg.data, ...safeLeads];
        });
      }

      // --- CLOSER LEAD (but only for non-closers)
      if (
        msg?.data?.lead_name &&
        msg.entityType === "saleManagementCloserDepartment" &&
        userRole !== "closer"
      ) {
        setLeads((prevLeads) => {
          const safeLeads = prevLeads ?? [];
          const index = safeLeads.findIndex((lead) => lead.id === msg.data.id);

          if (index !== -1) {
            const updatedLeads = [...safeLeads];
            updatedLeads[index] = { ...safeLeads[index], ...msg.data };
            toast.info("Lead Updated");
            return updatedLeads;
          }

          toast.info("New Lead Added to Closer");
          return [msg.data, ...safeLeads];
        });
      }

      markProcessed(componentKey, msgId);
    });
  }, [messages, userRole, markProcessed, isProcessed]);


  useEffect(() => {
    if (userRole === 'closer') {
      callAllLeads()
    } else {
      callCeoClosers()
    }
  }, [])

  const sendLead = (leadData) => {
    sendMessage({ type: "client", data: leadData });
  };

  const statusOptions = [
    { value: 'waiting', label: 'Waiting' },
    { value: 'deadLead', label: 'Dead - Lead' },
    { value: 'preActive', label: 'Pre - Active' },
  ]

  const handleStatus = async (newStatus, id) => {
    const response = await changeLeadStatusByCloser(newStatus, id);

    if (response.status === 200) {
      toast.success(`Status has been changed to ${newStatus}`);

      if (newStatus === 'preActive' || newStatus === 'deadLead') {
        if (newStatus === 'preActive') {
          const lead = leads.find(l => l.id === id);
          if (lead) {
            // Build table row with updated status
            const tableRow = {
              key: lead.id,
              serial: (leads.indexOf(lead) + 1).toString(),
              name: lead.lead_name,
              fronterName: lead.fronter_name,
              closerName: lead.closer_name,
              number: lead.phone_number,
              status: formatLeadStatus(newStatus),
              callUrl: lead.call_url || '#',
              clientFile: lead.client_file || '',
              hasClientFile: lead.has_client_file,
              feedback:
                leads.indexOf(lead) % 2 === 0
                  ? `This is feedback for lead #${leads.indexOf(lead) + 1}`
                  : '',
              revision: !!lead.revision,
            };

            sendLead(tableRow);
          }
        }
        setLeads(prevLeads => prevLeads.filter(lead => lead.id !== id));
      } else {
        setLeads(prevLeads =>
          prevLeads.map(lead =>
            lead.id === id ? { ...lead, status: newStatus } : lead
          )
        );
      }
    }
  };

  const handleFeedbackModal = async (record) => {
    const result = await getCloserFeedback(record.key)
    if (result?.status === 200 && result.data?.feedback_text) {
      setSelectedFeedback(result.data.feedback_text);
      setOpenFeedbackModal(true);
    } else {
      toast.info("No Feedback is present");
    }
  }

  const tableHeading = [
    { title: 'Serial No#', dataIndex: 'serial', key: 'serial' },
    { title: 'Lead Names', dataIndex: 'name', key: 'name' },
    { title: 'Numbers', dataIndex: 'number', key: 'number' },
    ...(userRole === "closer"
      ? [
        { title: "Fronter Name", dataIndex: "fronterName", key: "fronterName" },
        {
          title: "Status",
          dataIndex: 'status',
          render: (text, record) => (
            <GlobalForm
              initialValues={{ status: record.status || statusOptions[0].value }}
              renderButton={false}
              className={'p-0 w-32'}
            >
              <div className='w-32'>
                <GlobalSelector
                  name="status"
                  placeholder="Select status"
                  options={statusOptions}
                  allowClear={false}
                  onChange={(value) => {
                    if (value === 'preActive' && !record.hasClientFile) {
                      toast.error("Client file required to set status to Pre Active");
                      return false;
                    }
                    handleStatus(value, record.key);
                  }}
                />
              </div>
            </GlobalForm>
          ),
        },
        {
          title: "Feedback",
          dataIndex: "feedback",
          key: "action",
          render: (text, record) => (
            <div
              onClick={record.revision ? () => handleFeedbackModal(record) : undefined}
              className={`cursor-pointer ${!record.revision ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <ViewIcon />
            </div>
          )
        },
        {
          title: "Action",
          dataIndex: "action",
          key: "action",
          render: (text, record) => {
            const isDisabled = record.status === 'preActive';

            return (
              <div className={`flex gap-2 ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}>
                <Link
                  to="create"
                  state={{ leadData: record }}
                >
                  <FilePlusIcon />
                </Link>
                <div className={record.hasClientFile === false ? 'opacity-50 pointer-events-none' : ''}>
                  <Link to={`${record.key}/edit`}>
                    <EditIcon />
                  </Link>
                </div>
              </div>
            );
          },
        }
      ]
      : [
        { title: 'Status', dataIndex: 'status', key: 'status', },
        { title: "Closer Name", dataIndex: "closerName", key: "closerName" },
        {
          title: 'Action', key: 'action', render: (text, record) => {
            const isDisabled = ['Dead Lead', 'Waiting', 'Transferred'].includes(record.status);
            return (
              <div className="flex gap-2">
                <span
                  className={`cursor-pointer ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <Link to={`${record.key}/view`}>
                    <ViewIcon />
                  </Link>
                </span>
              </div>
            );
          },
        }
      ]),
  ];

  const formatLeadStatus = (status) => {
    const statusMap = {
      preActive: 'Pre Active',
      deadLead: 'Dead Lead',
      waiting: 'Waiting',
    };

    return statusMap[status] || 'Unknown';
  };

  const tableData = leads
    ? leads.map((lead, index) => ({
      key: lead.id,
      serial: (index + 1).toString(),
      name: lead?.lead_name,
      fronterName: lead.fronter_name,
      closerName: lead.closer_name,
      number: lead.phone_number,
      status: formatLeadStatus(lead.status),
      callUrl: lead.call_url || '#',
      clientFile: lead.client_file || '',
      hasClientFile: lead.has_client_file,
      feedback: index % 2 === 0 ? `This is feedback for lead #${index + 1}` : '',
      revision: lead.revision ? true : false
    }))
    : [];

  return (
    <>
      <div className="bg-white rounded-2xl p-6 dark:bg-gray-900">
        <GlobalForm
          initialValues={{
            search: '',
            status: null,
            dateRange: '',
            filterOption: null
          }}
          renderButton={null}
        >
          <div className="flex flex-col md:flex-row flex-wrap items-end gap-4 my-4">
            <div className="w-full md:flex-1">
              <GlobalSearchBar
                name="search"
                placeholder="Search Lead"
                onSearchValue={(value) => {
                  const updatedFilters = { ...closerFilters, q: value };
                  setCloserFilters(updatedFilters)
                  userRole === 'closer'
                    ? callAllLeads(updatedFilters)
                    : callCeoClosers(updatedFilters)
                }}
              />
            </div>

            {userRole !== 'closer' && (
              <>
                <GlobalDateRangePicker
                  name="dateRange"
                  onChange={(formattedDates) => {
                    const updatedFilters = { ...closerFilters, date: formattedDates };
                    setCloserFilters(updatedFilters);
                    callCeoClosers(updatedFilters);
                  }} />
                <div className="w-full md:w-1/3">
                  <GlobalDropDown
                    viewIcon={
                      <GlobalField
                        name="filterOption"
                        className="w-full cursor-pointer"
                        placeHolder="Filter By"
                        readOnly
                      />
                    }
                    menu={
                      <SearchForm
                        statusOptions={statusOptions}
                        roleUrl="closers"
                        onSubmit={callCeoClosers}
                      />
                    }
                  />
                </div>
              </>
            )}
          </div>
        </GlobalForm>
        <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
      </div>

      {openFeedbackModal && (
        <GlobalModal
          title="View Feedback"
          open={openFeedbackModal}
          onCancel={() => setOpenFeedbackModal(false)}
        >
          <p>{selectedFeedback}</p>
        </GlobalModal>
      )}

    </>
  );
}
