import React, { useEffect, useState } from 'react';
import * as Yup from 'yup';
import GlobalSearchBar from 'components/Form/Search';
import GlobalTable from 'components/Table';
import { EditIcon, FilePlusIcon, ViewIcon } from 'components/Icons';
import GlobalModal from 'components/Modal';
import GlobalField from 'components/Form/Field';
import GlobalForm from 'components/Form';
import PrimaryButton from 'components/Buttons/PrimaryButton.jsx';
import { Link } from 'react-router-dom';
import { createCloserFeedBack, createFeedback, getQaExectuiveClients } from 'services/requests/qaRequests';
import { toast } from 'react-toastify';
import { useWebSocket } from 'WebSocketContext';
import { useSelector } from 'react-redux';
import { useProcessedIds } from 'ProcessedIdsContext';

const QaExecutiveList = () => {
  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});

  const closerFeedBackSchema = Yup.object().shape({
    closerFeedBack: Yup.string().required('Feedback is required'),
  });

  const callClients = async (input, type) => {
    setLoading(true);

    try {
      const updatedFilters = { ...filters };

      if (type === 'searchClient') updatedFilters.status = input;
      if (type === 'searchCloser') updatedFilters.saleStatus = input;
      if (type === 'searchCST') updatedFilters.qaExecutive = input;

      if (typeof input === 'object' && input !== null) {
        if ('searchClient' in input) updatedFilters.searchClient = input.searchClient;
        if ('searchCloser' in input) updatedFilters.searchCloser = input.searchCloser;
        if ('searchCST' in input) updatedFilters.searchCST = input.searchCST;
      }

      const shouldSkipFilters = input === undefined && type === undefined;
      const response = await getQaExectuiveClients(shouldSkipFilters ? {} : updatedFilters);

      if (response?.status === 200) {
        setClients(response.data);
      } else {
        console.error('Unexpected response:', response);
      }

      if (!shouldSkipFilters) {
        setFilters(updatedFilters);
      }
    } catch (error) {
      console.error('Error fetching QA Executive clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const loggedInUserId = useSelector((state) => state.auth.user?.id || null);

  useEffect(() => {
    callClients();
    subscribeUser("qaManagerToExecutive", loggedInUserId);
    subscribeUser("qaExecutiveoOnboarding", loggedInUserId);
  }, []);

  const { messages, subscribeUser } = useWebSocket();
  const componentKey = "qaExecutiveList";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;
      if (!msgId || isProcessed(componentKey, msgId)) return;

      if (
        msg?.data?.client_id &&
        (msg.entityType === "qaManagerToExecutive" || msg.entityType === "qaExecutiveoOnboarding" )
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
  }, [messages, markProcessed, isProcessed]);

  const handleAdd = (record) => {
    setModalMode('add');
    setSelectedClientId(record.key);
    setFeedbackText('');
    setOpenModal(true);
  };

  const handleView = (record) => {
    setModalMode('view');
    setFeedbackText(record.closerFeedback?.feedback_text || 'No feedback available');
    setOpenModal(true);
  };

  const handleClose = () => {
    setModalMode('');
    setFeedbackText('');
    setSelectedClientId(null);
    setOpenModal(false);
  };

  const tableHeading = [
    {
      title: 'Client Name',
      dataIndex: 'clientName',
      key: 'clientName',
    },
    {
      title: 'Closer Name',
      dataIndex: 'closerName',
      key: 'closerName',
    },
    {
      title: 'CST Executive Name',
      dataIndex: 'cstName',
      key: 'cstName',
    },
    {
      title: 'Phone Number',
      dataIndex: 'number',
      key: 'number',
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
    },
    {
      title: 'Client File',
      key: 'clientFile',
      render: (file, record) =>
        record.clientFile ? (
          <Link
            to='edit-file'
            state={{ clientId: record.key, fileData: record.clientFile }}
          >
            <PrimaryButton text='View File' className='w-24' />
          </Link>
        ) : (
          <span className='text-gray-400'>No File</span>
        ),
    },
    {
      title: 'Closer Feedback',
      key: 'closerFeedback',
      render: (_, record) =>
        record.closerFeedback ? (
          <div onClick={() => handleView(record)} className='cursor-pointer'>
            <ViewIcon />
          </div>
        ) : (
          <div onClick={() => handleAdd(record)} className='cursor-pointer'>
            <FilePlusIcon />
          </div>
        ),
    },
    {
      title: 'CST Feedback',
      key: 'cstFeedback',
      render: (text, record) => (
        <>
          <Link
            to='cst-feedback'
            state={{ clientId: record.key, feedbackData: record.cstFeedback }}
          >
            <ViewIcon />
          </Link>

        </>
      ),
    }
  ];

  const tableData = clients
    ? clients.map((item, index) => ({
      key: item.client_id,
      serial: (index + 1).toString(),
      clientName: item.client_name,
      closerName: item.closer_name,
      cstName: item.cst_executive_name ?? 'N/A',
      number: item.phone_number,
      onBoardingNotes: item.onboarding_note,
      clientFile: item.client_file,
      closerFeedback: item.closer_feedback?.[0] || null,
      cstFeedback: item.cst_feedback,
    }))
    : [];

  const submitCloserFeedback = async (values) => {
    const result = await createCloserFeedBack(selectedClientId, values);
    if (result.status === 201 && result.data) {
      toast.success("Closer feedback created successfully!");
      setClients(prev =>
        prev.map(client =>
          client.client_id === selectedClientId
            ? {
              ...client,
              closer_feedback: [result.data, ...(client.closer_feedback || [])],
            }
            : client
        )
      );
      handleClose();
    }
  }

  return (
    <>
      <div className='bg-white rounded-2xl p-6 dark:bg-gray-900'>
        <GlobalForm initialValues={{}} renderButton={null}>
          <div className="flex flex-col md:flex-row gap-4 my-4 w-full">
            <div className="w-full md:flex-1">
              <GlobalSearchBar
                name="searchClient"
                placeholder="Search Client"
                onSearchValue={(value) => {
                  const updatedFilters = { ...filters, searchClient: value };
                  setFilters(updatedFilters)
                  callClients(updatedFilters);
                }}
              />
            </div>
            <div className="w-full md:flex-1">
              <GlobalSearchBar
                name="searchCloser"
                placeholder="Search Closer"
                onSearchValue={(value) => {
                  const updatedFilters = { ...filters, searchCloser: value };
                  setFilters(updatedFilters)
                  callClients(updatedFilters);
                }}
              />
            </div>
            <div className="w-full md:flex-1">
              <GlobalSearchBar
                name="searchCST"
                placeholder="Search CST Executive"
                onSearchValue={(value) => {
                  const updatedFilters = { ...filters, searchCST: value };
                  setFilters(updatedFilters)
                  callClients(updatedFilters);
                }}
              />
            </div>
          </div>
        </GlobalForm>
        <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
      </div>

      {openModal && modalMode === 'add' && (
        <GlobalModal
          title={
            <div className='flex items-center justify-between'>
              <span className='text-base font-medium'>Write Feedback</span>
            </div>
          }
          open={openModal}
          onCancel={handleClose}
        >
          <GlobalForm
            validationSchema={closerFeedBackSchema}
            initialValues={{ closerFeedBack: '' }}
            onSubmit={submitCloserFeedback}
          >
            <GlobalField
              name='closerFeedBack'
              placeHolder='Write Feedback'
              labelName='Feedback'
              className='h-[500px]'
              as
            />
          </GlobalForm>
        </GlobalModal>
      )}

      {openModal && modalMode === 'view' && (
        <GlobalModal title='View Feedback' open={openModal} onCancel={handleClose}>
          <p>{feedbackText}</p>
        </GlobalModal>
      )}
    </>
  );
};

export default QaExecutiveList;
