import React from 'react';
import { Formik, Form } from 'formik';
import PrimaryButton from 'components/Buttons/PrimaryButton.jsx';

const GlobalForm = ({
  children,
  initialValues,
  onSubmit,
  className,
  renderButton = () => (
    <div className="flex justify-end">
      <PrimaryButton type="submit" text="Submit" className={'w-24'} />
    </div>
  ),
  validationSchema,
  ...props
}) => {
  return (
    <div className={` ${className} `}>
      <Formik
        initialValues={initialValues}
        onSubmit={onSubmit}
        validationSchema={validationSchema}
        {...props}
      >
        <Form className="space-y-6">
          {children}
          {renderButton && renderButton()}
        </Form>
      </Formik>
    </div>
  );
};

export default GlobalForm;
