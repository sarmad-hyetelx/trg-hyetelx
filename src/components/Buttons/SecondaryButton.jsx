import React from 'react';
import DefaultButton from '.';

const SecondaryButton = ({ text, onClick, className }) => {
  return (
    <DefaultButton
      text={text}
      onClick={onClick}
      className={className}
      type={'primary'}
      danger
    />
  );
};

export default SecondaryButton;
