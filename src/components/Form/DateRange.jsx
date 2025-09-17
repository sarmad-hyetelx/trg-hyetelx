import React from 'react';
import { DatePicker } from 'antd';
import { Field, ErrorMessage } from 'formik';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

const GlobalDateRangePicker = ({ labelName, name, className, disabled, picker, onChange, ...props }) => (
  <div className="mb-4">
    {labelName && <label className="block mb-1 font-medium dark:text-white">{labelName}</label>}

    <Field name={name}>
      {({ form, field }) => (
        <RangePicker
          {...props}
          value={field.value}
          onChange={(dates) => {
            if (!dates || dates.length === 0) {
              form.setFieldValue(name, null);
              if (onChange) onChange(null);
            } else {
              form.setFieldValue(name, dates);
              if (onChange) {
                const formatted = dates
                  .map(date => dayjs(date).format('YYYY-MM-DD'))
                  .join(',');
                onChange(formatted);
              }
            }
          }}
          className={`w-full px-3 py-2 border rounded-md text-start
                  bg-white text-black border-gray-300
                  dark:bg-gray-700 dark:text-white
                  dark:border-deepTeal
                  ${className}`}
          disabled={disabled}
          disabledDate={(current) => current && current > dayjs().endOf('day')}
          picker={picker}
          allowClear
        />
      )}
    </Field>

    <ErrorMessage name={name} component="div" className="text-red-500 text-sm mt-1" />
  </div>
);

export default GlobalDateRangePicker;
