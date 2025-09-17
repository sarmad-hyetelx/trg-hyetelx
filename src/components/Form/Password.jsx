import React from 'react';
import { Field, ErrorMessage } from 'formik';
import { Input } from 'antd';

const GlobalPasswordField = ({ labelName, name, className, placeHolder }) => {
  return (
    <div className="mb-4">
       {labelName && <label className="block mb-1 font-medium dark:text-white">{labelName}</label>}

      <Field name={name}>
        {({ field }) => (
          <Input.Password
            {...field}
            placeholder={placeHolder}
            className={`w-full px-3 py-2 border rounded-md ${className}`}
          />
        )}
      </Field>

      <ErrorMessage name={name} component="div" className="text-red-500 text-sm mt-1" />
    </div>
  );
};

export default GlobalPasswordField;
