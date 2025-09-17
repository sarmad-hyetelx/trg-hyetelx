import React, { useEffect, useState } from 'react';
import { List } from 'antd';
import InfiniteScroll from 'react-infinite-scroll-component';
import PrimaryButton from 'components/Buttons/PrimaryButton';
import SecondaryButton from 'components/Buttons/SecondaryButton';
import { getClosers, getUpperManagementFronters } from 'services/requests/salesRequest';
import { getAssignedQaExecutives } from 'services/requests/qaRequests';
import { getAssignedCstExecutives } from 'services/requests/cstRequest';

const SearchForm = ({ roleUrl, statusOptions, saleFilterOptions, onSubmit }) => {
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [slectedSaleStatus, setSelectedSaleStatus] = useState(null);
  const [selectedNames, setSelectedNames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);

  const loadMoreData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      let response;
      let results = [];

      if (roleUrl === 'fronters') {
        response = await getUpperManagementFronters();
        results = Array.isArray(response.data.fronters) ? response.data.fronters : [];
      } else if (roleUrl === 'closers') {
        response = await getClosers();
        results = Array.isArray(response.data.closers) ? response.data.closers : [];
      } else if (roleUrl === 'qaManager') {
        response = await getAssignedQaExecutives();
        results = Array.isArray(response.data.qa_executives) ? response.data.qa_executives : [];
      } else if (roleUrl === 'cstManager') {
        response = await getAssignedCstExecutives();
        results = Array.isArray(response.data.cst_executives) ? response.data.cst_executives : [];
      } else {
        return;
      }

      const mergedData = [...data, ...results];
      const uniqueMap = new Map();

      mergedData.forEach(item => {
        if (item.personal_email) {
          uniqueMap.set(item.personal_email, item);
        }
      });

      const uniqueResults = Array.from(uniqueMap.values());
      setData(uniqueResults);
      setPage(prev => prev + 1);
    } catch (error) {
      console.error('Failed to load more data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMoreData();
  }, []);

  const toggleNameSelection = (identifier) => {
    setSelectedNames(prev => (prev.includes(identifier) ? [] : [identifier]));
  };

  let headingText = '';

  switch (roleUrl) {
    case 'fronters':
      headingText = 'Select Fronters';
      break;
    case 'closers':
      headingText = 'Select Closers';
      break;
    case 'qaManager':
      headingText = 'Select Qa Executive';
      break;
    case 'cstManager':
      headingText = 'Select CST Executive';
      break;
    default:
      headingText = '';
  }

  return (
    <div
      id="scrollableDiv"
      className="absolute right-2 w-auto max-h-[32rem] overflow-y-auto
             bg-white dark:bg-gray-900 border border-gray-200 dark:border-deepTeal
             rounded-2xl shadow-lg"
    >
      <div className="search-form-wrapper flex sm:flex-row max-1318:flex-col gap-6 h-full">
        {/* Status Filter */}
        <div className="w-full max-1318:w-full sm:w-1/3 border-r sm:border-r border-b sm:border-b-0 border-gray-200 dark:border-deepTeal p-4 bg-gray-50 dark:bg-gray-800">
          <div className="sticky top-0">
            <h3 className="text-sm font-semibold text-deepTeal mb-3">Status</h3>
            <div className="flex flex-col space-y-2">
              {statusOptions.map((item) => (
                <div
                  key={item.value}
                  onClick={() =>
                    setSelectedStatus(selectedStatus === item.value ? null : item.value)
                  }
                  className={`text-center text-sm font-medium px-3 py-2 rounded-lg cursor-pointer transition-all duration-200
            ${selectedStatus === item.value
                      ? 'bg-deepTeal text-white shadow-sm'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 dark:border-gray-700'}`}
                >
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {(roleUrl === 'qaManager' || roleUrl === 'cstManager' || roleUrl === 'cstExecutive' || roleUrl === 'coordinationManager') && (
          <div className="w-auto min-w-fit border-r sm:border-r border-b sm:border-b-0 border-gray-200 dark:border-deepTeal p-4 bg-gray-50 dark:bg-gray-800">
            <div className="sticky top-0">
              <h3 className="text-sm font-semibold text-deepTeal mb-3">Sale Status</h3>
              <div className="flex flex-col gap-2">
                <List
                  dataSource={saleFilterOptions}
                  renderItem={(item) => (
                    <List.Item
                      key={item.value}
                      onClick={() =>
                        setSelectedSaleStatus(
                          slectedSaleStatus === item.value ? null : item.value
                        )
                      }
                      className={`text-center text-sm font-medium px-3 py-2 rounded-lg cursor-pointer transition-all duration-200
                ${slectedSaleStatus === item.value
                          ? 'bg-deepTeal text-white shadow-sm'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 dark:border-gray-700'}
                !mb-2`}
                    >
                      {item.label}
                    </List.Item>
                  )}
                />
              </div>
            </div>
            {(roleUrl === 'cstExecutive' || roleUrl === 'coordinationManager') && (
              <div className="mt-4 flex flex-col gap-3">
                <SecondaryButton
                  text="Remove all filters"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    const payload = { status: null };
                    setSelectedStatus(null);
                    setSelectedSaleStatus(null);
                    setSelectedNames([]);

                    if (roleUrl === 'fronters') {
                      payload.fronter = null;
                    } else if (roleUrl === 'closers') {
                      payload.closer = null;
                    } else if (roleUrl === 'qaManager') {
                      payload.qaExecutive = null;
                      payload.saleStatus = null;
                    } else if (roleUrl === 'cstExecutive' || roleUrl === 'coordinationManager') {
                      payload.saleStatus = null;
                    }

                    onSubmit?.(payload);
                  }}
                />

                <PrimaryButton
                  text="Search"
                  className="w-full"
                  onClick={() => {
                    const selectedFronters = selectedNames.map(email => {
                      const user = data.find(item => item.personal_email === email);
                      return user ? `${user.name}`.trim() : email;
                    });

                    let payload = {
                      status: selectedStatus,
                    };
                    if (roleUrl === 'cstExecutive') {
                      payload.saleStatus = slectedSaleStatus;
                    } else if (roleUrl === 'coordinationManager') {
                      payload.saleStatus = slectedSaleStatus;
                    }

                    onSubmit?.(payload);
                  }}
                />
              </div>
            )}

          </div>
        )}

        {/* User List */}
        {(roleUrl !== 'cstExecutive' && roleUrl !== 'coordinationManager') && (
          <div className="w-full max-1318:w-full sm:w-3/4 flex flex-col p-4">
            <div className="flex-1 overflow-auto pr-1">
              <h3 className="text-sm font-semibold text-deepTeal mb-3">
                {headingText}
              </h3>
              <InfiniteScroll
                dataLength={data.length}
                next={loadMoreData}
                hasMore={data.length < 50}
                scrollableTarget="scrollableDiv"
                className="h-64"
              >
                <List
                  dataSource={data}
                  renderItem={item => {
                    const displayName = item.name;
                    const identifier = item.personal_email;

                    return (
                      <List.Item
                        key={identifier}
                        onClick={() => toggleNameSelection(identifier)}
                        className={`text-sm px-3 py-2 rounded-lg cursor-pointer transition-all duration-200 mb-1 dark:text-white dark:border-deepTeal
                ${selectedNames.includes(identifier)
                            ? 'bg-deepTeal text-white shadow-sm'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                      >
                        {displayName}
                      </List.Item>
                    );
                  }}
                />
              </InfiniteScroll>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:gap-4">
              <SecondaryButton
                text="Remove all filters"
                className="w-full sm:w-auto"
                onClick={() => {
                  setSelectedStatus(null);
                  setSelectedSaleStatus(null);
                  setSelectedNames([]);

                  const payload = {};

                  switch (roleUrl) {
                    case 'fronters':
                      payload.fronter = undefined;
                      break;
                    case 'closers':
                      payload.closer = undefined;
                      break;
                    case 'qaManager':
                      payload.qaExecutive = undefined;
                      payload.saleStatus = undefined;
                      break;
                    case 'cstManager':
                      payload.cstExecutive = undefined;
                      payload.saleStatus = undefined;
                      break;
                    case 'cstExecutive':
                    case 'coordinationManager':
                      payload.saleStatus = undefined;
                      break;
                    default:
                      break;
                  }

                  payload.status = undefined;

                  onSubmit?.(payload);
                }}
              />

              <PrimaryButton
                text="Search"
                className="w-full sm:w-auto"
                onClick={() => {
                  const selectedFronters = selectedNames.map(email => {
                    const user = data.find(item => item.personal_email === email);
                    return user ? `${user.name}`.trim() : email;
                  });

                  let payload = {
                    status: selectedStatus,
                  };

                  if (roleUrl === 'fronters') {
                    payload.fronter = selectedFronters;
                  } else if (roleUrl === 'closers') {
                    payload.closer = selectedFronters;
                  } else if (roleUrl === 'qaManager') {
                    payload.saleStatus = slectedSaleStatus;
                    payload.qaExecutive = selectedFronters;
                  }
                  else if (roleUrl === 'cstManager') {
                    payload.saleStatus = slectedSaleStatus;
                    payload.cstExecutive = selectedFronters;
                  }

                  onSubmit?.(payload);
                }}
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default SearchForm;
