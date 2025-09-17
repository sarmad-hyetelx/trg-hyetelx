import React from 'react';
import { Button } from 'antd';

const DefaultButton = ({ text, onClick, type, color, className, variant, danger, disabled }) => (
  <Button color={color} htmlType={type} onClick={onClick} type={type} className={`${className}  mb-4`} variant={variant} danger={danger} disabled={disabled} >
    {text}
  </Button>
);

export default DefaultButton;
