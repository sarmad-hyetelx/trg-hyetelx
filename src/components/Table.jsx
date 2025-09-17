import React from 'react';
import { Table } from 'antd';

const GlobalTable = ({ heading, columns, loading }) => {
  const totalItems = columns.length;
  const defaultPageSize = 10;

  let rangeStart = 1;
  let rangeEnd = Math.min(defaultPageSize, totalItems);

  const handlePaginationChange = (page, pageSize) => {
    rangeStart = (page - 1) * pageSize + 1;
    rangeEnd = Math.min(page * pageSize, totalItems);
    const result = document.querySelector('#results-display');
    if (result) {
      result.textContent = `Results: ${rangeStart}-${rangeEnd} of ${totalItems}`;
    }
  };

  const paginationConfig = {
    total: totalItems,
    defaultPageSize,
    defaultCurrent: 1,
    showSizeChanger: true,
    onChange: handlePaginationChange,
    className: 'custom-pagination dark:text-white',
  };

  return (
    <div className="w-full overflow-x-auto rounded-2xl shadow-sm bg-white p-4 text-[#014B4F] dark:bg-gray-900 ">
      <Table
        dataSource={columns}
        columns={heading}
        pagination={paginationConfig}
        scroll={{ x: 'max-content' }}
        rowClassName=" dark:bg-gray-900 dark:text-white"
        loading={loading}
      />

      <div className="flex justify-end mt-4 text-sm text-gray-500 font-medium dark:text-white">
        <div id="results-display">
          Results: {rangeStart}–{rangeEnd} of {totalItems}
        </div>
      </div>
    </div>
  );
};

export default GlobalTable;
