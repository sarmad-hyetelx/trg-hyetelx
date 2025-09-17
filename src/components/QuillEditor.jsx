import React, { useEffect, useRef } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import PrimaryButton from './Buttons/PrimaryButton';
import { getFronterNote } from 'services/requests/salesRequest';
import dayjs from 'dayjs';

const QuillEditor = ({ onSubmitNotePadData, onDirtyChange, userRole }) => {
  const editorRef = useRef(null);
  const quillInstanceRef = useRef(null);
  const initialDeltaRef = useRef(null);

  const callCurrentFronterNote = async () => {
    const response = await getFronterNote(dayjs().format('YYYY-MM'));
    if (response.status === 200 && response.data?.content) {
      const delta = response.data.content;
      if (quillInstanceRef.current) {
        quillInstanceRef.current.setContents(delta);
        initialDeltaRef.current = quillInstanceRef.current.getContents();
      }
    }
  };

  useEffect(() => {
    if (userRole === 'fronter') {
      callCurrentFronterNote();
    }

    if (editorRef.current && !quillInstanceRef.current) {
      quillInstanceRef.current = new Quill(editorRef.current, {
        theme: 'snow',
        placeholder: 'Write something...',
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            ['link', 'blockquote', 'code-block'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['clean'],
          ],
        },
      });

      initialDeltaRef.current = quillInstanceRef.current.getContents();

      quillInstanceRef.current.on('text-change', () => {
        const currentDelta = quillInstanceRef.current.getContents();
        const isDirty = JSON.stringify(currentDelta) !== JSON.stringify(initialDeltaRef.current);
        onDirtyChange?.(isDirty, currentDelta);
      });
    }
  }, []);

  const handleSubmit = () => {
    if (quillInstanceRef.current) {
      const delta = quillInstanceRef.current.getContents();

      onSubmitNotePadData?.(delta);

      initialDeltaRef.current = delta;
      onDirtyChange?.(false);
    }
  };

  return (
    <>
      <div className="max-h-[400px] overflow-y-auto">
        <div ref={editorRef} className="min-h-[200px] rounded-md border border-gray-300" />
      </div>
      <div className="flex justify-end mt-8">
        <PrimaryButton
          type="button"
          text="Submit"
          className="w-24"
          onClick={handleSubmit}
        />
      </div>
    </>
  );
};

export default QuillEditor;
