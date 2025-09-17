import React from 'react';
import { Field, ErrorMessage } from 'formik';
import { Input } from 'antd';

const { Search } = Input;

const GlobalSearchBar = ({
  labelName,
  name,
  size = 'large',
  className,
  placeholder = 'Search...',
  onSearchValue
}) => {
  return (
    <div className="mb-4">
      {labelName && <label className="block mb-1 font-medium">{labelName}</label>}

      <Field name={name}>
        {({ form }) => (
          <Search
            value={form.values[name]}
            onChange={(e) => form.setFieldValue(name, e.target.value)}
            onSearch={(value, e) => {
              e?.preventDefault();
              form.setFieldValue(name, value);
              if (onSearchValue) onSearchValue(value, form);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                form.setFieldValue(name, undefined);
                if (onSearchValue) onSearchValue(undefined, form);
              }
            }}
            onBlur={() => form.setFieldTouched(name, true)}
            placeholder={placeholder}
            className={`w-full ${className}`}
            size={size}
            enterButton
            allowClear
          />
        )}
      </Field>

      <ErrorMessage name={name} component="div" className="text-red-500 text-sm mt-1" />
    </div>
  );
};

export default GlobalSearchBar;
