import React from 'react';
import DefaultButton from '.';

const PrimaryButton = ({ text, onClick, className, disabled }) => {
  return (
    <DefaultButton text={text} type={'primary'} onClick={onClick} className={`${className} `} disabled={disabled} />
  )
}

export default PrimaryButton;
