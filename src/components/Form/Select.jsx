import React from 'react';
import { Field, ErrorMessage } from 'formik';
import { Select } from 'antd';

const GlobalSelector = ({ labelName, name, className, placeHolder, options, mode, bordered = true, allowClear = true, defaultValue = null, onChange, onOpenChange, disabled }) => {
  return (
    <div className="mb-4">
      {labelName && <label className="block mb-1 font-medium dark:text-white">{labelName}</label>}

      <Field name={name}>
        {({ form }) => (
          <Select
            value={form.values[name]}
            onChange={(value) => {
              const normalizedValue = value === undefined ? null : value;
              if (onChange) {
                const proceed = onChange(normalizedValue, form);
                if (proceed === false) return;
              }
              form.setFieldValue(name, normalizedValue);
            }}
            onBlur={() => form.setFieldTouched(name, true)}
            placeholder={placeHolder}
            defaultValue={defaultValue}
            className={`w-full  ${className}`}
            size='large'
            options={options}
            mode={mode}
            allowClear={allowClear}
            bordered={bordered}
            onOpenChange={onOpenChange}
            disabled={disabled}
          />
        )}
      </Field>

      <ErrorMessage name={name} component="div" className="text-red-500 text-sm mt-1" />
    </div>
  );
};

export default GlobalSelector;
