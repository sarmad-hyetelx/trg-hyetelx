import React from 'react';
import { Field, ErrorMessage } from 'formik';
import { Input } from 'antd';

const { TextArea } = Input;

const GlobalField = ({ labelName, name, type, className = '', placeHolder, as = false, disabled = false, readOnly }) => {
  return (
    <div className="mb-4">
      {labelName && <label className="block mb-1 font-medium dark:text-white">{labelName}</label>}

      <Field name={name}>
        {({ field }) => (
          <>
            {as ? (
              <TextArea
                {...field}
                type={type}
                placeholder={placeHolder}
                autoSize={{ minRows: 5.5, maxRows: 10 }}
                disabled={disabled}
                className={`w-full px-3 py-2 border rounded-md text-start
                  bg-white text-black border-gray-300
                  dark:bg-gray-700 dark:text-white
                  dark:border-deepTeal
                  ${className}`}
              />
            ) : (
              <Input
                {...field}
                type={type}
                placeholder={placeHolder}
                disabled={disabled}
                readOnly={readOnly}
                className={`w-full px-3 py-2 border rounded-md text-start
        
                  ${className}`}
              />
            )}
          </>
        )}
      </Field>

      <ErrorMessage
        name={name}
        component="div"
        className="text-red-500 text-sm mt-1"
      />
    </div>
  );
};

export default GlobalField;
