import React, { useEffect, useState, useMemo } from 'react';
import { Statistic, Divider } from 'antd';
import { Doughnut } from 'react-chartjs-2';
import CountUp from 'react-countup';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Link } from 'react-router-dom';
import GlobalCard from 'components/Card';
import { useWebSocket } from 'WebSocketContext';
import { closerTeam, fronterTeam } from 'services/requests/ceoDashboardRequest';
import { useProcessedIds } from 'ProcessedIdsContext';

ChartJS.register(ArcElement, Tooltip, Legend);

export const Donut = ({ departmentDistribution }) => {
  const [fronters, setFronters] = useState({});
  const [closers, setClosers] = useState({});


  // ✅ Single memoized formatter for all stats
  const formatter = useMemo(
    () => (value) => (
      <CountUp end={value || 0} separator="," className="dark:text-white" redraw={false} preserveValue />
    ),
    []
  );

  const data = {
    labels: departmentDistribution?.map(dep => dep.department) || [],
    datasets: [{
      label: 'Department Distribution',
      data: departmentDistribution?.map(dep => dep.count) || [],
      backgroundColor: [
        '#0DC6D1',
        '#1799E6',
        '#1BC28C',
        '#FFB648',
      ],
      hoverOffset: 4,
    }],
  };

  const options = {
    cutout: '40%',
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
      },
    },
  };

  const callFronterStats = async () => {
    const data = await fronterTeam();
    setFronters(data);
  };

  const callCloserStats = async () => {
    const data = await closerTeam();
    setClosers(data);
  };

  useEffect(() => {
    callFronterStats();
    callCloserStats();
  }, []);

  const { messages, subscribeUser } = useWebSocket();
  const componentKey = "ceoLeadUpdates"; // unique key for this component
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    subscribeUser("fronterLeadUpdate_ceo", null, false);
    subscribeUser("closerLeadUpdate_ceo", null, false);
  }, []);

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;

      if (msgId && msg.entityType === "fronterLeadUpdate_ceo" && !isProcessed(componentKey, msgId)) {
        const { status } = msg.data;

        setFronters((prev) => {
          let updated = { ...prev };

          if (status === "waiting") updated.waiting = (updated.waiting || 0) + 1;
          if (status === "deadLead") updated.dead_lead = (updated.dead_lead || 0) + 1;
          if (status === "transferred") updated.transferred = (updated.transferred || 0) + 1;

          updated.total_leads = (updated.dead_lead || 0) + (updated.waiting || 0) + (updated.transferred || 0);
          return updated;
        });

        markProcessed(componentKey, msgId);
      }

      if (msgId && msg.entityType === "closerLeadUpdate_ceo" && !isProcessed(componentKey, msgId)) {
        const { status } = msg.data;

        setClosers((prev) => {
          let updated = { ...prev };

          if (status === "waiting") updated.waiting = (updated.waiting || 0) + 1;
          if (status === "deadLead") updated.dead_lead = (updated.dead_lead || 0) + 1;
          if (status === "preActive") updated.pre_active = (updated.pre_active || 0) + 1;

          updated.total_leads = (updated.dead_lead || 0) + (updated.waiting || 0) + (updated.pre_active || 0);
          return updated;
        });

        markProcessed(componentKey, msgId);
      }
    });
  }, [messages, isProcessed, markProcessed]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Donut Section */}
      <GlobalCard className="bg-white w-full h-full ">
        <div>
          <span className="block mb-4 text-lg font-semibold">
            Employee Distribution by Department
          </span>
          <div className="w-full flex justify-center">
            <div className="w-full max-w-80 aspect-square">
              <Doughnut data={data} options={options} />
            </div>
          </div>
        </div>
      </GlobalCard>

      {/* Fronter and Closer cards */}
      <div>
        <GlobalCard
          className="mx-auto rounded-xl shadow-sm"
          title="Fronter Team"
          extra={
            <Link to="/sales-department/fronter">
              <span className="text-deepTeal underline">View All</span>
            </Link>
          }
        >
          <div className="flex flex-wrap justify-between gap-y-4 gap-x-6 dark:text-white">
            <Statistic title={<span className="dark:text-white">Dead Lead</span>} value={fronters.dead_lead} formatter={formatter} />
            <Divider type="vertical" className="h-20 hidden sm:inline-block" />
            <Statistic title={<span className="dark:text-white">Waiting</span>} value={fronters.waiting} formatter={formatter} />
            <Divider type="vertical" className="h-20 hidden sm:inline-block" />
            <Statistic title={<span className="dark:text-white">Transferred</span>} value={fronters.transferred} formatter={formatter} />
          </div>
        </GlobalCard>
        <br />
        <br />
        <GlobalCard
          className="mx-auto rounded-xl shadow-sm"
          title="Closer Team"
          extra={
            <Link to="/sales-department/closer">
              <span className="text-deepTeal underline">View All</span>
            </Link>
          }
        >
          <div className="flex flex-wrap justify-between gap-y-4 gap-x-6 dark:text-white">
            <Statistic title={<span className="dark:text-white">Dead Lead</span>} value={closers.dead_lead} formatter={formatter} />
            <Divider type="vertical" className="h-20 hidden sm:inline-block" />
            <Statistic title={<span className="dark:text-white">Waiting</span>} value={closers.waiting} formatter={formatter} />
            <Divider type="vertical" className="h-20 hidden sm:inline-block" />
            <Statistic title={<span className="dark:text-white">Pre - Active</span>} value={closers.pre_active} formatter={formatter} />
          </div>
        </GlobalCard>
      </div>
    </div>
  );
};
