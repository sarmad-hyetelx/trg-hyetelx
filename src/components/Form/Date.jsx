import React from 'react';
import { DatePicker } from 'antd';
import { Field, ErrorMessage } from 'formik';

const GlobalDatePicker = ({ labelName, name, picker, className, disabled, ...props }) => (
  <div className="mb-4">
    {labelName && <label className="block mb-1 font-medium dark:text-white">{labelName}</label>}

    <Field name={name}>
      {({ form, field }) => (
        <DatePicker
          {...props}
          value={field.value}
          onChange={(date) => form.setFieldValue(name, date)}
          className={`w-full px-3 py-2 border rounded-md text-start
                  bg-white text-black border-gray-300
                  dark:bg-gray-700 dark:text-white
                  dark:border-deepTeal
                  ${className}`}
          disabled={disabled}
          picker={picker}
        />
      )}
    </Field>

    <ErrorMessage name={name} component="div" className="text-red-500 text-sm mt-1" />
  </div>
);

export default GlobalDatePicker;
