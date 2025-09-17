import React from 'react'
import { Field, ErrorMessage } from 'formik'
import { InputNumber } from 'antd';

const GlobalNumberField = ({ labelName, name, className, placeHolder, disbaled }) => {
  return (
    <div className="mb-4">
      {labelName && <label className="block mb-1 font-medium dark:text-white">{labelName}</label>}

      <Field name={name}>
        {({ field, form }) => (
          <InputNumber
            {...field}
            value={field.value}
            onChange={(val) => form.setFieldValue(name, val)}
            placeholder={placeHolder}
            disabled={disbaled}
            className={`w-full px-3 py-2 border rounded-md text-start
                  bg-white text-black border-gray-300
                  dark:bg-gray-700 dark:text-white
                  dark:border-deepTeal
                  ${className}`}
            min={1}
          />
        )}
      </Field>

      <ErrorMessage name={name} component="div" className="text-red-500 text-sm mt-1" />
    </div>
  )
}

export default GlobalNumberField
