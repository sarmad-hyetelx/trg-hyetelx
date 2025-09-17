import React, { useState, useEffect } from 'react';
import * as Yup from 'yup';
import dayjs from 'dayjs';
import SearchBar from 'components/Form/Search';
import GlobalTable from 'components/Table';
import { EditIcon, ViewIcon } from 'components/Icons';
import GlobalModal from 'components/Modal';
import GlobalField from 'components/Form/Field';
import GlobalForm from 'components/Form';
import PrimaryButton from 'components/Buttons/PrimaryButton.jsx';
import GlobalDatePicker from 'components/Form/Date';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { createCstFeedback, createFeedback, editCstFeedBack } from 'services/requests/qaRequests';
import { toast } from 'react-toastify';
import { useProcessedIds } from 'ProcessedIdsContext';
import { useWebSocket } from 'WebSocketContext';

// CstFeedbackList component displays a list of customer feedback from QA executives with options to view call recordings and edit feedback.
// It includes a modal to submit feedback with validation, a search bar, and a table displaying serial numbers, call recordings, dates, and feedback.

const CstFeedbackList = () => {

  const location = useLocation();
  const currentPath = location.pathname;

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [cstModal, setCstModal] = useState(false);
  const [trendsModal, setTrendsModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const userRole = useSelector((state) => state.auth.user?.role || '');
  const [file, setFile] = useState(location.state?.feedbackData);

  let clientId = location.state?.clientId;


  const loggedInUserId = useSelector((state) => state.auth.user?.id || null);
  const { messages, sendMessage, subscribeUser } = useWebSocket();

  useEffect(() => {
    if (!loggedInUserId) return;

    if (userRole === 'cstManager') {
      subscribeUser("cstExecutiveFeedback", loggedInUserId)
    }

    if (userRole === 'qaManager') {
      subscribeUser("qaManagerId", loggedInUserId);
    } else {
      subscribeUser("managerDeparment", null, false);
    }
  }, [subscribeUser]);

  const componentKey = "cstFeedBack";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;
      if (!msgId || isProcessed(componentKey, msgId)) return;

      const { entityType, data, userId } = msg;

      // --- CST Feedback updates ---
      if ((entityType === "qaManagerId" || entityType === "cstExecutiveFeedback") && loggedInUserId === userId) {
        if (Array.isArray(data?.cst_feedback)) {
          setFile((prev) => {
            const safePrev = Array.isArray(prev) ? prev : [];

            const merged = [...safePrev];
            data.cst_feedback.forEach((feedback) => {
              const exists = merged.some((f) => f.id === feedback.id);
              if (!exists) {
                merged.push(feedback);
              }
            });

            return merged;
          });

          toast.info("Feedback Added");
        }
      }

      markProcessed(componentKey, msgId);
    });
  }, [messages, loggedInUserId]);


  const cstFeedBackSchema = Yup.object().shape({
    cstFeedBack: Yup.string()
      .required('Feedback is required'),
  });

  const handleCstModal = (record) => {
    setSelectedRecord(record);
    setCstModal(true);
  }

  const handleCstClose = () => {
    setSelectedRecord(null);
    setCstModal(false);
  }

  const handleEdit = (record) => {
    setEditData(record);
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
    setEditData(null);
  };

  const submitCstFeedBack = async (values) => {
    let result;
    if (currentPath.includes('/qa-department/qa-manager/cst-feedback')) {
      result = await editCstFeedBack(clientId, values)
      if (result.status === 200) {
        toast.success("FeedBack updated successfully!")
        setFile(prev => [
          ...(prev || []),
          result.data,
        ]);
        setOpenModal(false);
      }
    } else {
      result = await createCstFeedback(clientId, values)
      if (result.status === 201 && result.data) {
        toast.success("Feedback Created Successfully");

        setFile(prev => [
          ...(prev || []),
          result.data,
        ]);
        setOpenModal(false);
      }

    }
  }

  const tableHeading = [
    {
      title: 'Serial No#',
      dataIndex: 'serial',
      key: 'serial',
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Trends',
      key: 'trends',
      dataIndex: 'trends'
    },
    {
      title: 'Feedback',
      key: 'feedback',
      render: (text, record) => {
        return (
          (userRole !== 'qaExecutive' && userRole !== 'cstManager' && userRole !== 'cstDirector') ? (
            <div className='cursor-pointer' onClick={() => handleEdit(record)}>
              <EditIcon />
            </div>
          ) : (
            <div onClick={() => handleCstModal(record)} className='cursor-pointer'>
              <ViewIcon />
            </div>
          )
        );
      }
    }
  ];

  const tableData = file?.map((item, index) => ({
    key: item.id?.toString() || index.toString(),
    serial: `Call ${index + 1}`,
    date: dayjs(item.created_at).format('YYYY-MM-DD'),
    number: item.number || '-',
    trends: item.trends || '-',
    callDuration: item.call_duration || '-',
    cst_feedback: item.feedback_text || '-',
  })) || [];

  return (
    <>
      <div className="bg-white rounded-2xl p-6 dark:bg-gray-900">
        {userRole === 'qaExecutive' && (
          <div className="flex justify-end">
            <PrimaryButton text={'Add FeedBack'} onClick={() => setOpenModal(true)} />
          </div>
        )}
        <GlobalTable heading={tableHeading} columns={tableData} />
      </div>

      {openModal && (
        <GlobalModal
          title={'Write Feedback'}
          open={openModal}
          onCancel={handleClose}
        >
          <GlobalForm
            validationSchema={cstFeedBackSchema}
            initialValues={{
              date: editData?.date ? dayjs(editData.date) : dayjs(),
              number: editData?.number || '',
              trends: editData?.trends || '',
              callDuration: editData?.callDuration || '',
              cstFeedBack: editData?.cst_feedback || '',
            }}


            onSubmit={submitCstFeedBack}
          >
            <div className="gap-4">
              <div>
                <GlobalDatePicker name={"date"} placeHolder={"Date"} labelName={"Date"} />
              </div>
              <div>
                <GlobalField name={"number"} placeHolder={"Number"} labelName={"Number"} />
              </div>
              <div>
                <GlobalField name={"trends"} placeHolder={"Trends"} labelName={"Trends"} />
              </div>
              <div>
                <GlobalField name={"callDuration"} labelName={"Call Duration"} placeHolder={"Call Duration"} />
              </div>
              <div>
                <GlobalField
                  name={"cstFeedBack"}
                  placeHolder={"Cst Feedback"}
                  labelName={"Cst Feedback"}
                  as
                />
              </div>
            </div>
          </GlobalForm>
        </GlobalModal>
      )}

      {cstModal && selectedRecord && (
        <GlobalModal
          title={"Cst FeedBack"}
          open={cstModal}
          onCancel={handleCstClose}
        >
          <div className="gap-4 space-y-4">
            <div>
              <p className="text-gray-500 text-sm mb-1">Date</p>
              <p className="font-medium">{selectedRecord.date || '-'}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Number</p>
              <p className="font-medium">{selectedRecord.number || '-'}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Trends</p>
              <p className="font-medium">{selectedRecord.trends || '-'}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Call Duration</p>
              <p className="font-medium">{selectedRecord.callDuration || '-'}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">CST Feedback</p>
              <p className="font-medium whitespace-pre-line">{selectedRecord.cst_feedback || '-'}</p>
            </div>
          </div>
        </GlobalModal>
      )}
    </>
  );
};

export default CstFeedbackList;
