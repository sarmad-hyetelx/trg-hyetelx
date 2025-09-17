import React, { use, useState, useRef } from 'react';
import * as Yup from 'yup';
import dayjs from 'dayjs';
import { QuillDeltaToHtmlConverter } from 'quill-delta-to-html';
import GlobalSearchBar from 'components/Form/Search';
import GlobalSelector from 'components/Form/Select';
import GlobalTable from 'components/Table';
import GlobalForm from 'components/Form';
import { EditIcon } from 'components/Icons';
import PrimaryButton from 'components/Buttons/PrimaryButton';
import GlobalModal from 'components/Modal';
import GlobalField from 'components/Form/Field';
import GlobalDropDown from 'components/DropDown';
import SearchForm from 'views/SalesDepartment/SearchForm';
import { useSelector } from 'react-redux';
import { createLead, createFronterNotes, getClosers, getLeads, getUpperManagementLeadsFronters, updateLead, getFronterNotes, getFronterNote } from 'services/requests/salesRequest';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import GlobalDateRangePicker from 'components/Form/DateRange';
import QuillEditor from 'components/QuillEditor';
import SecondaryButton from 'components/Buttons/SecondaryButton';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';

export default function SaleMangerFronter() {
  const [lead, setlead] = useState();
  const [leadData, setleadData] = useState();
  const [leads, setLeads] = useState(null);
  const [editLead, setEditLead] = useState(null);
  const [loading, setLoading] = useState(false);
  const [closers, setClosers] = useState(null);
  const [filters, setFilters] = useState({});
  const [disabled, setDisabled] = useState(true);
  const [notes, setNotes] = useState({ value: '', content: '' });
  const [editorState, setEditorState] = useState({
    isDirty: false,
    delta: null,
  });
  const [months, setMonths] = useState([]);
  const [modals, setModals] = useState({
    lead: false,
    createNotes: false,
    viewNotes: false,
    discardModal: false
  });

  const callAllLeads = async (input, type) => {
    setLoading(true);
    try {
      const updatedFilters = { ...filters };

      if (type === 'q') updatedFilters.q = input;
      if (type === 'status') updatedFilters.status = input;

      if (typeof input === 'object' && input !== null) {
        if ('status' in input) updatedFilters.status = input.status;
        if ('q' in input) updatedFilters.q = input.q;
      }

      const response = await getLeads(updatedFilters);
      if (response.status === 200) {
        const data = response.data;

        const filteredLeads = data.filter(lead => lead.status !== 'transferred');
        setLeads(filteredLeads);

      } else {
        console.warn('Unexpected status code:', response.status);
      }

    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const callCeoFronters = async (input, type) => {
    setLoading(true);
    try {

      const updatedFilters = { ...filters };

      if (type === 'q') updatedFilters.q = input;
      if (type === 'date') updatedFilters.date = input;
      if (type === 'status') updatedFilters.status = input;
      if (type === 'fronter') updatedFilters.fronter = input;

      if (typeof input === 'object' && input !== null) {
        if ('status' in input) updatedFilters.status = input.status;
        if ('fronter' in input) updatedFilters.fronter = input.fronter;
        if ('q' in input) updatedFilters.q = input.q;
        if ('date' in input) updatedFilters.date = input.date;
      }

      const response = await getUpperManagementLeadsFronters(updatedFilters);

      if (response.status === 200) {
        setLeads(response.data.leads);
      } else {
        console.error("Unexpected response:", response);
      }
      setFilters(updatedFilters);
    } catch (error) {
      console.error("Error fetching fronters data:", error);
    } finally {
      setLoading(false);
    }
  };

  const callFronterNotes = async () => {
    const response = await getFronterNotes();
    if (response.status === 200) {
      setMonths(response.data.months);
    }
  }

  const userRoles = useSelector((state) => state.auth.user?.role || '');
  const emailFronter = useSelector((state) => state.auth.user?.email || '');
  const loggedInUserId = useSelector((state) => state.auth.user?.id || null)


  useEffect(() => {
    if (userRoles === 'fronter') {
      callAllLeads();
      callFronterNotes();
    } else {
      callCeoFronters()
    }
  }, [])

  useEffect(() => {
    if (loggedInUserId != null) {
      subscribeUser("saleDepartment", loggedInUserId);
    }
  }, [loggedInUserId]);

  useEffect(() => {
    if (userRoles != 'fronter') {
      subscribeUser("saleManagementFronterDepartment", null, false);
    }
  }, [])


  const { messages, sendMessage, subscribeUser } = useWebSocket();
  const componentKey = "saleManagementFronter";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;
      if (!msgId || isProcessed(componentKey, msgId)) return;

      if (msg?.data?.lead_name && msg.entityType === "saleManagementFronterDepartment") {
        setLeads((prevLeads) => {
          const safeLeads = prevLeads ?? [];

          const index = safeLeads.findIndex((lead) => lead.id === msg.data.id);

          if (index !== -1) {
            const updatedLeads = [...safeLeads];
            updatedLeads[index] = { ...safeLeads[index], ...msg.data };
            toast.info("Lead Updated");
            return updatedLeads;
          }

          toast.info("New Lead Added in System");
          return [msg.data, ...safeLeads];
        });
      }

      markProcessed(componentKey, msgId);
    });
  }, [messages, markProcessed, isProcessed]);

  const sendLead = (leadData) => {
    sendMessage({ type: "lead", data: leadData });
  };

  const fronterLeadSchema = Yup.object().shape({
    leadName: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Name is required'),

    leadPhone: Yup.string()
      .min(2, 'Too Short!')
      .max(50, 'Too Long!')
      .required('Phone number is required'),

    status: Yup.string()
      .required('Select the status'),

    closerName: Yup.string()
      .nullable()
      .when('status', {
        is: 'transferred',
        then: (schema) => schema.required('Closer name is required when status is transferred'),
        otherwise: (schema) => schema.nullable(),
      }),

    callUrl: Yup.string()
      .required('Url is required'),
  })

  const handleAdd = () => {
    setEditLead(null);
    openModal('lead');
  };

  const handleEdit = (record) => {
    setEditLead(record);
    openModal('lead');
  };

  const handleClose = () => {
    closeModal('lead');
    setEditLead(null);
    setDisabled(true);
  };

  const openModal = (key) => setModals((prev) => ({ ...prev, [key]: true }));
  const closeModal = (key) => setModals((prev) => ({ ...prev, [key]: false }));

  const tableHeading = [
    { title: 'Serial No#', dataIndex: 'serial', key: 'serial' },
    { title: 'Lead Names', dataIndex: 'name', key: 'name' },
    { title: 'Numbers', dataIndex: 'number', key: 'number' },
    { title: "Status", dataIndex: 'status', key: 'status' },
    ...(userRoles === 'fronter' ?
      [

        { title: "Closer Name", dataIndex: "closerName", key: "closerName" },
        {
          title: "Action",
          dataIndex: "action",
          key: "action",
          render: (text, record) => {
            const hasRealCloser = record.closerName && record.closerName !== "N/A";
            return (
              <div
                className={`cursor-pointer ${hasRealCloser ? 'opacity-50 pointer-events-none' : ''}`}
                onClick={() => {
                  if (!hasRealCloser) handleEdit(record);
                }}
              >
                <EditIcon />
              </div>
            );
          },
        },

      ]
      :
      [
        { title: "Fronter Name", dataIndex: "fronterName", key: "fronterName" },
        { title: "Closer Name", dataIndex: "closerName", key: "closerName" },
        {
          title: "Source Url", dataIndex: "viewRecording", key: "viewRecording",
          render: (text, record) => (
            <a href={record.callUrl} target="_blank" rel="noopener noreferrer">
              <PrimaryButton text={'View Source'} className={'w-32'} />
            </a>
          ),
        }

      ]
    ),
  ];

  const tableData = leads
    ? leads.map((lead, index) => ({
      key: lead.id,
      serial: (index + 1).toString(),
      name: lead?.lead_name,
      fronterName: lead?.fronter_name,
      closerName: lead.closer_name || 'N/A',
      number: lead.phone_number,
      status: lead.status,
      callUrl: lead.source_url || '#',
    }))
    : [];

  const statusOptions = [
    { value: 'waiting', label: 'Waiting', isLeaf: false },
    { value: 'deadLead', label: 'Dead Lead', isLeaf: false },
    { value: 'transferred', label: 'Transferred', isLeaf: false }
  ];

  const viewNotesOptions = months?.map((month, index) => ({
    value: month,
    label: dayjs(month).format('YYYY-MM')
  }))

  const getClosersToAssign = async () => {
    try {
      const response = await getClosers();

      if (response.status === 200) {
        setClosers(response.data.closers);
      }
    } catch (error) {
      console.log(error)
    }
  }

  const setViewNotesModal = async (value) => {
    const response = await getFronterNote(value);
    if (response.status === 200) {
      openModal('viewNotes');
      const delta = response.data.content;
      const converter = new QuillDeltaToHtmlConverter(delta.ops, {});
      const html = converter.convert();
      setNotes({ value: value, content: html });
    }
  }

  const handelCreateNoteCancel = () => {
    if (editorState.isDirty) {
      openModal('discardModal')
    } else {
      closeModal('createNotes')
    }
  };

  const handleSaveCreateNotesDiscard = async () => {
    await handleNotePadSubmit(editorState.delta)
    closeModal('discardModal');
    closeModal('createNotes');
    setEditorState(false, null);
  }

  const handleCreateNoteDiscard = () => {
    closeModal('discardModal');
    closeModal('createNotes');
    setEditorState(false, null);
  }

  const closerOptions = closers
    ? closers.map((closer) => ({
      value: closer.id,
      label: closer.name,
      isLeaf: false
    }))
    : [];

  const handleNotePadSubmit = async (data) => {

    const response = await createFronterNotes(data);
    if (response.status === 200) {
      closeModal('createNotes')
      toast.success('Notepad Updated Successfully');
      const currentMonth = dayjs().format('YYYY-MM');

      setMonths(prevMonths => {
        if (prevMonths.includes(currentMonth)) {
          return prevMonths;
        }
        return [...prevMonths, currentMonth];
      });
    }
  };

  const onSubmit = async (values) => {
    try {
      const sanitizedValues = { ...values };
      if (sanitizedValues.closerName === 'N/A') {
        sanitizedValues.closerName = null;
      }

      const isTransferred = sanitizedValues.status === 'transferred' || sanitizedValues.status === 'deadLead';

      let response;

      if (editLead) {
        response = await updateLead(sanitizedValues, editLead.key);
        if (response.status === 200) {
          const updatedLead = response.data;

          if (isTransferred) {
            setLeads((prevLeads) =>
              prevLeads.filter((lead) => lead.id !== updatedLead.id),
              console.log(setleadData)
            );
            sendLead(updatedLead);
          } else {
            setLeads((prevLeads) =>
              prevLeads.map((lead) =>
                lead.id === updatedLead.id ? updatedLead : lead
              )
            );
          }
          toast.success("Lead updated successfully")
        }
      } else {
        response = await createLead(sanitizedValues);
        if (response.status === 201) {
          const newLead = response.data;
          if (!isTransferred) {
            setLeads((prevLeads) => [newLead, ...prevLeads]);
            console.log(setleadData);
          } else {
            sendLead(newLead);
          }
          toast.success("Lead created successfully")
        }
      }

      setModals(false);
      setEditLead(null);
      setDisabled(true);
    } catch (error) {
      return null
    }
  };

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
                  const updatedFilters = { ...filters, q: value };
                  setFilters(updatedFilters)
                  userRoles === 'fronter' ?
                    callAllLeads(updatedFilters)
                    : callCeoFronters(updatedFilters);
                }}
              />

            </div>

            {userRoles === 'fronter' ? (
              <>
                <div>
                  <GlobalSelector
                    placeHolder={'View Notes'}
                    name={'viewNotes'}
                    options={viewNotesOptions}
                    onChange={(value) => { if (!value) return; setViewNotesModal(value) }}
                  />
                </div>
                <div>
                  <PrimaryButton text={"Create Notes"} onClick={() => openModal('createNotes')} />
                </div>
                <div className="w-full md:w-auto">
                  <PrimaryButton text="Add Leads" onClick={handleAdd} />
                </div>
              </>
            ) : (
              <>
                <div className="w-full md:w-1/3">
                  <GlobalDateRangePicker
                    name="dateRange"
                    onChange={(formattedDates) => callCeoFronters(formattedDates, 'date')}
                  />
                </div>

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
                        onSubmit={callCeoFronters}
                        roleUrl="fronters"
                      />
                    }
                  />
                </div>
              </>
            )}
          </div>
        </GlobalForm>
        <GlobalTable heading={tableHeading} columns={tableData} loading={loading} />
        {modals.lead && (
          <GlobalModal
            title={editLead ? "Edit Lead" : "Create Lead"}
            open={modals.lead}
            onCancel={handleClose}
          >
            <GlobalForm
              validationSchema={fronterLeadSchema}
              initialValues={{
                leadName: editLead?.name || '',
                leadPhone: editLead?.number || '',
                status: editLead?.status || statusOptions[0].value,
                closerName: editLead?.closerName,
                callUrl: editLead?.callUrl || [],
              }}
              onSubmit={onSubmit}
            >
              <div className=" gap-4">
                <div>
                  <GlobalField name={"leadName"} placeHolder={"Enter lead name here"} labelName={"Lead Name"} />
                </div>

                <div>
                  <GlobalField name={"leadPhone"} labelName={"Lead Phone Number"} placeHolder={"Enter lead number here"} />
                </div>

                <div>
                  <GlobalField name={"callUrl"} labelName={"Lead Source"} placeHolder={"Enter lead source url"} />
                </div>

                <div>
                  <GlobalSelector
                    name={"status"}
                    labelName={"Status"} t
                    options={statusOptions}
                    placeHolder={"Select Status"}
                    className={"w-full"}
                    onChange={(value, form) => {
                      setDisabled(value !== 'transferred');
                      form.setFieldValue('closerName', null);
                    }}
                  />
                </div>

                <div>
                  <GlobalSelector
                    name={"closerName"}
                    options={closerOptions}
                    onOpenChange={getClosersToAssign}
                    placeHolder={"Select Closer"}
                    disabled={disabled}
                  />
                </div>
              </div>
            </GlobalForm>
          </GlobalModal>
        )}

        {modals.createNotes && (
          <GlobalModal
            open={modals.createNotes}
            title="Create Notes"
            onCancel={handelCreateNoteCancel}
            width={1000}
          >
            <QuillEditor
              onSubmitNotePadData={handleNotePadSubmit}
              userId={emailFronter}
              onDirtyChange={(dirty, delta) => {
                setEditorState({
                  isDirty: dirty,
                  delta: delta,
                });
              }}

              userRole={'fronter'}
            />
          </GlobalModal>
        )}

        {modals.discardModal && (
          <GlobalModal
            open={modals.discardModal}
            title="Unsaved Changes"
            onCancel={handleCreateNoteDiscard}
          >
            <p>You have unsaved changes. Do you want to save or discard?</p>
            <div className="flex justify-end gap-2 mt-4">
              <SecondaryButton text="Discard" onClick={handleCreateNoteDiscard} />
              <PrimaryButton text="Save" onClick={handleSaveCreateNotesDiscard} />
            </div>
          </GlobalModal>
        )}

        {modals.viewNotes && (
          <GlobalModal
            open={modals.viewNotes}
            title="View Notes"
            onCancel={() => setModals(false)}
            width={1000}
          >
            <div className="max-h-[400px] overflow-y-auto gap-4 space-y-4">
              <div>
                <p className="text-gray-500 text-sm mb-1">Month - {notes.value}</p>
                <div
                  className="border border-gray-300 rounded-md p-4"
                  dangerouslySetInnerHTML={{ __html: notes.content }}
                />
              </div>
            </div>
          </GlobalModal>
        )}
      </div>
    </>
  );
}
