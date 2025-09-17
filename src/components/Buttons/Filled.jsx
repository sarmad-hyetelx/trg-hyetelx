import React from 'react';
import DefaultButton from '.';

const FilledButton = ({ text, onClick, className }) => {
  return (
    <>
      <DefaultButton
        text={text}
        onClick={onClick}
        className={`border border-[#00BFA6] ${className}`}
        variant="filled"
        color='primary'
      />
    </>
  )
}

export default FilledButton;
