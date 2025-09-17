import React, { useEffect, useState } from 'react';
import * as Yup from 'yup';
import GlobalSearchBar from 'components/Form/Search';
import GlobalTable from 'components/Table';
import { ViewIcon, EditIcon } from 'components/Icons';
import GlobalSelector from 'components/Form/Select';
import GlobalModal from 'components/Modal';
import GlobalForm from 'components/Form';
import GlobalDropDown from 'components/DropDown';
import SearchForm from 'views/SalesDepartment/SearchForm';
import GlobalField from 'components/Form/Field';
import { Link } from 'react-router-dom';
import GlobalDateRangePicker from 'components/Form/DateRange';
import PrimaryButton from 'components/Buttons/PrimaryButton';
import { Spin } from 'antd';
import { useSelector } from 'react-redux';
import OutlinedButton from 'components/Buttons/Outlined';
import { Switch } from 'antd';
import { ReloadOutlined, RedoOutlined } from '@ant-design/icons';
import { acceptLead, assignCstManagerToClient, assignQaExecutiveToClient, editCloserFeedBack, getAllCstManagers, getAssignedQaExecutives, getQaManagerClients } from 'services/requests/qaRequests';
import { toast } from 'react-toastify';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';

// QaManagerList component displays a list of QA Manager data including client names, QA exec names, client files, feedback, and requests. 
// It features modals for viewing closer and customer feedback, a search bar, and table rendering with action buttons.

const QaMansgerList = () => {
  const [open, setOpen] = useState(false);
  const [openReason, setOpenReason] = useState(false);
  const [closerModal, setCloserModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState({ clientId: null, feedBacktext: null });
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectExecutives, setSeletedExecutives] = useState([]);
  const [sendBackToCloser, setSendBackToCloser] = useState(false);
  const [filters, setFilters] = useState({
    status: null,
    saleStatus: null,
    qaExecutive: [],
  });

  const userRole = useSelector((state) => state.auth.user?.role || '');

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
      const response = await getQaManagerClients(shouldSkipFilters ? {} : updatedFilters);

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

  const { messages, subscribeUser } = useWebSocket();

  useEffect(() => {
    if (!loggedInUserId) return;

    if (userRole === 'qaManager') {
      subscribeUser("qaManagerId", loggedInUserId);
      subscribeUser("qaManager", null, false);
      subscribeUser("qaManagerLeadAccepted", null, false);
      subscribeUser("qaManagerToExecutive", loggedInUserId);
      subscribeUser("qaManagerToCstExecutive", loggedInUserId);
    } else {
      subscribeUser("managerDeparment", null, false);
      subscribeUser("cstManagerDeparment", null, false);
    }
  }, [subscribeUser]);

  const componentKey = "qaManagerList";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;
      if (!msgId || isProcessed(componentKey, msgId)) return;

      const { entityType, data, userId } = msg;
      if (!data?.client_id) return;

      // --- QA MANAGER new client
      if (entityType === "qaManager" && userRole === "qaManager") {
        toast.info(`New Client ${data.client_name} to QA Department`);

        setClients((prev) => {
          const exists = prev.some((c) => c.client_id === data.client_id);
          return exists ? prev : [data, ...prev];
        });
      }

      // --- QA MANAGER client updated (only for current user)
      if (entityType === "qaManagerId" && loggedInUserId === userId) {
        toast.info(`Client ${data.client_name} Updated`);

        setClients((prev) =>
          prev.some((c) => c.client_id === data.client_id)
            ? prev.map((c) =>
              c.client_id === data.client_id ? { ...c, ...data } : c
            )
            : prev
        );
      }

      // --- QA MANAGER Lead Accepted (remove if another manager took it)
      if (entityType === "qaManagerLeadAccepted" && userRole === "qaManager") {
        const { client_id, qa_manager_id, client_name } = data;

        if (loggedInUserId !== qa_manager_id) {
          setClients((prev) => prev.filter((c) => c.client_id !== client_id));
          toast.info(`Client ${client_name} was accepted and removed from your queue`);
        }
      }

      // --- Manager Department update (for non-QA managers)
      if (entityType === "managerDeparment" && userRole !== "qaManager") {
        setClients((prev) => {
          const exists = prev.some((c) => c.client_id === data.client_id);
          return exists
            ? prev.map((c) =>
              c.client_id === data.client_id ? { ...c, ...data } : c
            )
            : [data, ...prev];
        });

        toast.info(`Client ${data.client_name} added in department`);
      }

      markProcessed(componentKey, msgId);
    });
  }, [messages, loggedInUserId]);

  const closerFeedBackSchema = Yup.object().shape({
    closerFeedBack: Yup.string()
      .required('Feedback is required'),
  });

  const handleCloserModal = (clientId, record, needRevision) => {
    setSelectedRecord({ clientId: clientId, feedBacktext: record });
    if (needRevision === 'In Revision') {
      setSendBackToCloser(true);
    } else {
      setSendBackToCloser(false)
    }
    setCloserModal(true);
  }

  const handleCloserClose = () => {
    setSelectedRecord({ clientId: null, feedBacktext: null, needRevision: null });
    setCloserModal(false);
  }

  const handleResponseOpen = (record) => {
    setOpenReason(true);
    setSelectedRecord(record.viewReason)
  }

  const handleResponseClose = () => {
    setSelectedRecord(null);
    setOpenReason(false);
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

  const callAssignQaExecutives = async () => {
    const restult = await getAssignedQaExecutives();
    if (restult?.status === 200) {
      setSeletedExecutives(restult.data.qa_executives)
    }
  }

  const callAllCstManagers = async () => {
    const result = await getAllCstManagers();
    if (result?.status === 200) {
      setSeletedExecutives(result.data.cst_managers)
    }
  }

  const assignClinetToQaExecutive = async (clientId, qaExecutiveId, qaExecutiveName) => {
    const response = await assignQaExecutiveToClient(clientId, qaExecutiveId);
    if (response.status === 200) {
      toast.success("QA Executive assigned successfully");
      setClients(prev =>
        prev.map(client =>
          client.client_id === clientId
            ? { ...client, qa_executive_name: qaExecutiveName }
            : client
        )
      );
    }
  };

  const assignClinetToCstManager = async (clientId, managerId) => {
    const response = await assignCstManagerToClient(clientId, managerId);
    if (response.status === 200) {
      toast.success("Transferred to Cst Manager successfully");
      setClients(prev =>
        prev.map(client =>
          client.client_id === clientId
            ? { ...client, cst_manager_name: true }
            : client
        )
      );
    }
  }

  const cstManagerOptions = selectExecutives
    ? selectExecutives.map((exectuive) => ({
      value: exectuive.id,
      label: exectuive.name,
      isLeaf: false
    }))
    : [];

  const acceptClient = async (leadId) => {
    try {
      const res = await acceptLead(leadId);
      if (res?.status === 200 || res?.success) {
        toast.success('Client accepted successfully');
        setClients(prev =>
          prev.map(client =>
            client.client_file?.lead === leadId
              ? { ...client, qa_manager_name: true }
              : client
          )
        );
      }
    } catch (err) {
      console.error('Error accepting client:', err);
    }
  };

  const handleCloserFeedback = async (values, sendBack) => {
    const result = await editCloserFeedBack(selectedRecord.clientId, values, sendBack)
    if (result.status === 200) {
      toast.success("Closer feedback updated successfully!")
      setClients((prevClients) =>
        prevClients.map((client) =>
          client.client_id === selectedRecord.clientId
            ? {
              ...client,
              closer_feedback: [
                {
                  ...client.closer_feedback?.[0],
                  feedback_text: values.closerFeedBack,
                },
              ],
              ...(sendBack && { client_status: 'in_revision' }),
            }
            : client
        )
      );
      handleCloserClose();
    }
  }

  const tableHeading = [
    { title: 'Client Names', dataIndex: 'clientName', key: 'clientName' },
    ...(userRole === 'qaManager'
      ? [{
        title: 'Accept File',
        dataIndex: 'qaManager',
        key: 'qaManager',
        render: (text, record) => (
          record.qaManager === 'Accepted' ? (
            <OutlinedButton text="Accepted" className="w-24" />
          ) : (
            <PrimaryButton
              text="Accept Client"
              className="w-24"
              onClick={() => acceptClient(record.clientFile.lead)}
            />
          )
        ),
      }]
      : [{
        title: "QA Manager",
        dataIndex: "qaManagerName",
        key: 'qaManagerName'
      }]
    ),
    { title: 'Closer Name', dataIndex: 'closerName', key: 'closerName' },
    { title: 'Q/A Exe Name', dataIndex: 'exectName', key: 'exectName' },
    { title: 'Client Status', dataIndex: 'clientStatus', key: 'clientStatus' },
    { title: 'Sales Status', dataIndex: 'saleStatus', key: 'saleStatus' },

    {
      title: 'View Reason',
      key: 'viewReason',
      render: (text, record) => {
        const isAcceptedByQa = record.qaManager === 'Accepted';
        return isAcceptedByQa && record.viewReason ? (
          <div onClick={() => handleResponseOpen(record)} className='cursor-pointer'>
            <ViewIcon />
          </div>
        ) : (
          <div className='text-gray-100 opacity-50 cursor-not-allowed'>
            <ViewIcon />
          </div>
        );
      },
    },

    { title: 'Client Number', dataIndex: 'clientNumber', key: 'clientNumber' },

    {
      title: 'Client File',
      key: 'clientFile',
      render: (text, record) => {
        const isAcceptedByQa = record.qaManager === 'Accepted';
        return isAcceptedByQa && record.clientFile ? (
          <Link
            to='edit-file'
            state={{ fileData: record.clientFile, clientId: record.clientId }}
          >
            <EditIcon />
          </Link>
        ) : (
          <div className='text-gray-100 opacity-50 cursor-not-allowed'>
            <EditIcon />
          </div>
        );
      },
    },

    {
      title: 'On Boarding Notes',
      key: 'onBoardingNotes',
      render: (text, record) => {
        const isAcceptedByQa = record.qaManager === 'Accepted';
        return isAcceptedByQa && record.onBoardingNotes !== null ? (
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
        );
      },
    },
    {
      title: 'Closer Feedback',
      key: 'closerFeedback',
      render: (text, record) => {
        const isAcceptedByQa = record.qaManager === 'Accepted';
        const hasFeedback = record.closerFeedback?.editable === true;

        const isDisabled = !isAcceptedByQa || !hasFeedback;

        return (
          <div
            className={`cursor-pointer ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}
            onClick={() => {
              if (!isDisabled && record.closerFeedback.feedback) {
                handleCloserModal(record.clientId, record.closerFeedback.feedback.feedback_text, record.clientStatus);
              }
            }}
          >
            <EditIcon />
          </div>
        );
      }
    },

    {
      title: 'Cst Feedback',
      key: 'cstFeedback',
      render: (text, record) => {
        const isAcceptedByQa = record.qaManager === 'Accepted';
        const isDisabled = !isAcceptedByQa || !record.cstFeedback || record.cstFeedback.length === 0;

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
      title: 'Assign QA Executive',
      key: 'qaExecutive',
      render: (text, record) => {
        const isAcceptedByQa = record.qaManager === 'Accepted';
        const isAssigned = !!record.exectName && record.exectName !== '-';

        return (
          <GlobalForm
            initialValues={{ assignTo: isAssigned ? record.exectName : null }}
            renderButton={false}
            className="p-0 w-32"
          >
            <div className="w-32">
              <GlobalSelector
                name="assignTo"
                placeHolder="Select QA"
                options={cstManagerOptions}
                disabled={!isAcceptedByQa || isAssigned || userRole === 'ceo' || userRole === 'operationsManager' || userRole === 'qaDirector'}
                onOpenChange={(open) => {
                  if (open) callAssignQaExecutives();
                }}
                onChange={(value) => {
                  const selectedOption = cstManagerOptions.find(opt => opt.value === value);
                  const label = selectedOption?.label || '';
                  assignClinetToQaExecutive(record.clientId, value, label);
                }}
              />
            </div>
          </GlobalForm>
        );
      }
    },
    {
      title: 'Forward to Cst',
      key: 'cstManager',
      render: (text, record) => {
        const isAcceptedByQa = record.qaManager === 'Accepted';
        const isAssigned = !!record.cstManagerName && record.cstManagerName !== '-';
        const isQaExecutiveAssigned = !!record.exectName && record.exectName !== '-';

        return (
          <GlobalForm
            initialValues={{ assignTo: isAssigned ? record.cstManagerName : null }}
            renderButton={false}
            className="p-0 w-32"
          >
            <div className="w-32">
              <GlobalSelector
                name="assignTo"
                placeHolder="Select Cst"
                options={cstManagerOptions}
                disabled={!isAcceptedByQa || !isQaExecutiveAssigned ||isAssigned || userRole === 'ceo' || userRole === 'operationsManager' || userRole === 'qaDirector'}
                onOpenChange={(open) => {
                  if (open) callAllCstManagers();
                }}
                onChange={(value) => {
                  assignClinetToCstManager(record.clientId, value);
                }}
              />
            </div>
          </GlobalForm>
        );
      },
    }
  ];

  const formatClientStatus = (status) => {
    const statusMap = {
      active: 'Active',
      preActive: 'Pre Active',
      in_revision: 'In Revision'
    };

    return statusMap[status] || 'N/A';
  };

  const tableData = clients.map((item, index) => ({
    key: item.client_id?.toString() || index.toString(),
    clientId: item.client_id,
    clientName: item.client_name || '-',
    closerName: item.closer_name || '-',
    exectName: item.qa_executive_name || '-',
    cstManagerName: item.cst_manager_name || '-',
    qaManager: item.qa_manager_name ? 'Accepted' : 'Not Accepted',
    qaManagerName: item.qa_manager_name || 'N/A',
    clientFile: item.client_file || null,
    onBoardingNotes: item.onboarding_note || null,
    clientStatus: formatClientStatus(item.client_status),
    saleStatus: item.sale_status || 'N/A',
    feedbackStatus:
      item.closer_feedback?.length || item.cst_feedback?.length
        ? 'Done'
        : 'Pending',
    clientNumber: item.phone_number || '-',
    closerFeedback: item.closer_feedback?.length > 0
      ? { feedback: item.closer_feedback[0] || null, editable: true }
      : { feedback: null, editable: false },
    cstFeedback:
      item.cst_feedback || 'No feedback yet.',
    viewReason: item.view_reason || null,
    needRevision: item.needs_revsion || false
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
                      roleUrl="qaManager"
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
      {closerModal && selectedRecord && (
        <GlobalModal
          title={
            <div className="flex items-center space-x-72">
              <span className="text-base font-medium">Closer FeedBack</span>
              <div title='Send back to closer'>
                <Switch
                  checked={sendBackToCloser}
                  onChange={setSendBackToCloser}
                  checkedChildren={<ReloadOutlined />}
                  unCheckedChildren={<RedoOutlined />}
                  size="small"
                />
              </div>
            </div>
          }
          open={closerModal}
          onCancel={handleCloserClose}
        >
          <GlobalForm
            validationSchema={closerFeedBackSchema}
            initialValues={{
              closerFeedBack: selectedRecord.feedBacktext || '',
            }}
            onSubmit={(values) => handleCloserFeedback(values, sendBackToCloser)}
          >

            <div>
              <GlobalField name={"closerFeedBack"} placeHolder={"Write FeedBack"} labelName={"FeedBack"} className={'h-[500px]'} as />
            </div>
          </GlobalForm>
        </GlobalModal>
      )}

      {openReason && (
        <GlobalModal
          title={"View Reason"}
          open={openReason}
          onCancel={handleResponseClose}
        >
          <div className="space-y-2">
            <p> {selectedRecord}</p>
          </div>
        </GlobalModal>
      )}
    </>
  )
}

export default QaMansgerList;
