import React, { useEffect, useState } from 'react';
import { ReactComponent as TotalEmoployee } from 'assets/images/total_employees.svg';
import { ReactComponent as ActiveEmployee } from 'assets/images/active.svg';
import { ReactComponent as InActiveEmployee } from 'assets/images/inactive.svg';
import { Row, Statistic, Progress } from 'antd';
import CountUp from 'react-countup';
import { Spin } from 'antd';
import { Donut } from './Donut';
import Barchart from './Barchart';
import GlobalCard from 'components/Card';
import { Tooltip } from 'antd';
import { employeeStats } from 'services/requests/ceoDashboardRequest';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';

export default function DashBoard() {
  const [employees, setEmployees] = useState({});
  const [loading, setLoading] = useState(true);


  const stateAllEmployees = async () => {
    setLoading(true);
    const result = await employeeStats();
    setEmployees(result)
    setLoading(false);
  }

  useEffect(() => {
    stateAllEmployees();
    subscribeUser("employeeUpdate", null, false);
  }, [])

  const { messages, subscribeUser } = useWebSocket();
  const componentKey = "employeeUpdates";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    subscribeUser("employeeUpdate", null, false);
  }, []);

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;

      if (msgId && msg.entityType === "employeeUpdate" && !isProcessed(componentKey, msgId)) {
        const { event, archived, is_active, department } = msg.data;

        setEmployees((prev) => {
          if (!prev || typeof prev.total_employees === "undefined") return prev;

          const updated = { ...prev };
          let total = Number(prev.total_employees || 0);
          let active = Number(prev.active_employees || 0);
          let inactive = Number(prev.inactive_employees || 0);
          let archivedCount = Number(prev.archived_employees || 0);
          let unarchived = Number(prev.unarchived_employees || 0);
          let deptDist = [...(prev.department_distribution || [])];

          const updateDeptCount = (dep, delta) => {
            if (!dep) return;
            const idx = deptDist.findIndex((d) => d.department === dep);
            if (idx >= 0) {
              deptDist[idx] = { ...deptDist[idx], count: Math.max(deptDist[idx].count + delta, 0) };
            } else if (delta > 0) {
              deptDist.push({ department: dep, count: delta });
            }
          };

          if (event === "created") {
            total += 1;
            if (archived) {
              archivedCount += 1;
              inactive += 1;
            } else {
              unarchived += 1;
              if (is_active) {
                active += 1;
                updateDeptCount(department, +1);
              } else {
                inactive += 1;
              }
            }
          } else if (event === "archived") {
            archivedCount += 1;
            unarchived = Math.max(unarchived - 1, 0);
            if (active > 0) {
              active = Math.max(active - 1, 0);
              inactive += 1;
              updateDeptCount(department, -1);
            } else {
              inactive += 1;
            }
          } else if (event === "unarchived") {
            archivedCount = Math.max(archivedCount - 1, 0);
            unarchived += 1;
            inactive = Math.max(inactive - 1, 0);
            active += 1;
            updateDeptCount(department, +1);
          }

          updated.total_employees = total;
          updated.active_employees = active;
          updated.inactive_employees = inactive;
          updated.archived_employees = archivedCount;
          updated.unarchived_employees = unarchived;
          updated.department_distribution = deptDist;

          return updated;
        });

        // Mark this message as processed for this component
        markProcessed(componentKey, msgId);
      }
    });
  }, [messages, isProcessed, markProcessed]);

  const formatter = value => <CountUp end={value} separator="," className='dark:text-white' />;

  const cardItems = [
    { icon: <TotalEmoployee style={{ fontSize: 20 }} />, label: 'TotalEmoployee', value: employees.total_employees },
    { icon: <ActiveEmployee style={{ fontSize: 20 }} />, label: 'Active Now', value: employees.active_employees },
    { icon: <InActiveEmployee style={{ fontSize: 20 }} />, label: 'In-Active', value: employees.inactive_employees }
  ]

  return (

    <>
      {loading ? (<div className="flex justify-center items-center min-h-[300px]">
        <Spin size="large" />
      </div>) :
        <div className="w-full ">
          {/* // Main card section for listing employees */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cardItems.map((item) => (
              <GlobalCard
                key={item.label}
                className="w-full max-w-full sm:max-w-md md:max-w-lg lg:max-w-xl flex"
              >
                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 p-4">
                  <div className="text-4xl sm:text-5xl">{item.icon}</div>
                  <Statistic
                    title={<span className='dark:text-white'>{item.label}</span>}
                    value={item.value}
                    // valueStyle={{ color: 'white' }}
                    formatter={formatter}
                    className="w-auto text-center sm:text-left"
                  />
                </div>
              </GlobalCard>
            ))}

            <GlobalCard className='w-full max-w-full sm:flex-wrap sm:max-w-md md:max-w-lg lg:max-w-xl flex'>
              <Row gutter={[16, 16]} justify="space-between">
                <div className='flex gap-8 md:flex-wrap md:items-center md:justify-center sm:items-center '>
                  <div className='flex flex-col gap-4 items-center justify-center'>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full bg-blue-500 `} />
                      <span className="text-sm font-medium">Total</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full bg-green-500 `} />
                      <span className="text-sm font-medium">Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full bg-red-500 `} />
                      <span className="text-sm font-medium w-16">In Active</span>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-16 items-center h-32 md:ml-[150px]">
                    <div className="w-4 h-32 flex justify-center items-end">
                      <div className="transform rotate-[-90deg] origin-bottom-left transition  duration-300 ease-in-out hover:-translate-y-1 hover:scale-110 cursor-pointer">
                        <Tooltip placement="leftTop" title={'Total'}>
                          <Progress percent={100} showInfo={false} strokeColor="#1799E6" strokeWidth={10} style={{ width: 128 }} />
                        </Tooltip>
                      </div>
                    </div>

                    <div className="w-6 h-32 flex justify-center items-end transition duration-300 ease-in-out hover:-translate-y-1 hover:scale-110 cursor-pointer">
                      <div className="transform rotate-[-90deg] origin-bottom-left">
                        <Tooltip placement="top" title={'Active'}>
                          <Progress
                            percent={
                              employees.total_employees
                                ? Math.round((employees.active_employees / employees.total_employees) * 100)
                                : 0
                            }
                            showInfo={false}
                            strokeColor="#1BC28C"
                            strokeWidth={10}
                            style={{ width: 128 }}
                          />
                        </Tooltip>
                      </div>
                    </div>

                    <div className="w-6 h-32 flex justify-center items-end transition duration-300 ease-in-out hover:-translate-y-1 hover:scale-110 cursor-pointer">
                      <div className="transform rotate-[-90deg] origin-bottom-left">
                        <Tooltip placement="rightTop" title={'In - Active'}>
                          <Progress
                            percent={
                              employees.total_employees
                                ? Math.round((employees.inactive_employees / employees.total_employees) * 100)
                                : 0
                            }
                            showInfo={false}
                            strokeColor="#F65858"
                            strokeWidth={10}
                            style={{ width: 128 }}
                          />
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                </div>

              </Row>
            </GlobalCard>
          </div>

          <div className='mt-5'>
            <Donut departmentDistribution={employees.department_distribution} />
          </div>

          <div className='mt-5'>
            <Barchart />
          </div>
        </div >
      }
    </>
  );
}
