import React from 'react';
import { Modal } from 'antd';

const GlobalModal = ({
  title,
  open,
  onCancel,
  children,
  centered = true,
  width
}) => {
  return (
    <Modal
      title={title}
      open={open}
      onCancel={onCancel}
      footer={null}
      centered={centered}
      width={width}
    >
      {children}
    </Modal>
  );
};

export default GlobalModal;
