import React from 'react';
import { Field, ErrorMessage } from 'formik';
import { Cascader } from 'antd';

const GlobalNestedSelector = ({ labelName, name, className, placeHolder, options, mode, loadData, allowClear = true, defaultValue = null, onNestedChange }) => {
  return (
    <div className="mb-4">
      {labelName && <label className="block mb-1 font-medium">{labelName}</label>}

      <Field name={name}>
        {({ form }) => (
          <Cascader
            value={form.values[name]}
            onChange={(value) => {
              form.setFieldValue(name, value);
              if (onNestedChange) onNestedChange(value);
            }}
            onBlur={() => form.setFieldTouched(name, true)}
            placeholder={placeHolder}
            defaultValue={defaultValue}
            className={`w-full h-[40px] ${className}`}
            rootClassName="dark:bg-gray-700 dark:text-white"
            options={options}
            mode={mode}
            allowClear={allowClear}
            loadData={loadData}
            changeOnSelect
          />
        )}
      </Field>

      <ErrorMessage name={name} component="div" className="text-red-500 text-sm mt-1" />
    </div>
  );
};

export default GlobalNestedSelector;
