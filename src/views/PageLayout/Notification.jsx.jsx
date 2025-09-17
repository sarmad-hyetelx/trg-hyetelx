import React from 'react';
import { Badge, List, Avatar } from 'antd';
import { BellOutlined, CloseOutlined } from '@ant-design/icons';
import GlobalDropDown from 'components/DropDown';

const GlobalNotification = ({ notificationIcon, notifications = [], onDismiss }) => {
  const overlay = (
    <div className="w-80 max-h-96 overflow-y-auto px-4 bg-white shadow-lg rounded dark:bg-gray-900">
      {notifications.length > 0 ? (
        <List
          dataSource={notifications}
          renderItem={(item) => (
            <List.Item
              className=" hover:bg-gray-100 dark:hover:bg-deepTeal transition flex justify-between items-center"
              key={item.id}
            >
              <List.Item.Meta
                avatar={<Avatar icon={<BellOutlined />} className="bg-[#03726C] text-white-600" />}
                title={<span className="text-sm">{item.message}</span>}
              />
              <CloseOutlined
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss && onDismiss(item.id);
                }}
                className="text-gray-400 hover:text-red-500 cursor-pointer"
              />
            </List.Item>
          )}
        />
      ) : (
        <div className="p-4 text-center text-gray-400">No notifications</div>
      )}
    </div>
  );

  return (
    <>
      <GlobalDropDown
        menu={overlay}
        trigger={['click']}
        placement="bottomRight"
        viewIcon={
          <div className="cursor-pointer">
            <Badge count={notifications.length} size="small" overflowCount={9}>
              {notificationIcon}
            </Badge>
          </div>
        }
      />
    </>
  );
};

export default GlobalNotification;
