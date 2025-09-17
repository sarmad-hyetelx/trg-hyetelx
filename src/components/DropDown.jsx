// GlobalDropDown.tsx
import { Dropdown } from 'antd';

const GlobalDropDown = ({ open, onOpenChange, viewIcon, menu }) => {
  return (
    <Dropdown
      open={open}
      onOpenChange={onOpenChange}
      popupRender={() => <div>{menu}</div>}
      trigger={['click']}
    >
      <div>{viewIcon}</div>
    </Dropdown>
  );
};

export default GlobalDropDown;
