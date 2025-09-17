import React from 'react';
import DefaultButton from '.';

const OutlinedButton = ({ text, onClick, className }) => {
  return (
    <>
      <DefaultButton
        text={text}
        onClick={onClick}
        className={className}
        variant="outlined"
        color='primary'
      />
    </>
  )
}

export default OutlinedButton;
