import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import GlobalCard from 'components/Card';
import { Avatar, List } from 'antd';
import { Link } from 'react-router-dom';
import { cstClientTeam, systemActivites } from 'services/requests/ceoDashboardRequest';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import calendar from 'dayjs/plugin/calendar';
import { useWebSocket } from 'WebSocketContext';
import { useProcessedIds } from 'ProcessedIdsContext';

dayjs.extend(relativeTime);
dayjs.extend(calendar);

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    title: {
      display: false,
    }
  },
  scales: {
    x: {
      grid: { display: false },
    },
    y: {
      grid: { color: '#E5E7EB' },
    }
  }
};

const Barchart = () => {
  const [teams, setTeams] = useState([]);
  const [chartData, setChartData] = useState(null)
  const [activity, setActivity] = useState([]);

  const callCstTeam = async () => {
    const response = await cstClientTeam();

    if (response && response.sale_status_distribution) {
      const teamStats = response.sale_status_distribution;

      setTeams(teamStats);

      const labels = teamStats.map(item => item.sale_status);
      const data = teamStats.map(item => item.count);

      const backgroundColor = [
        '#5ffb3a',
        '#9f4f78',
        '#1BC28C',
        '#ed963e',
        '#fffc42',
        '#f20b1d',
        '#808080'
      ].slice(0, labels.length);

      setChartData({
        labels,
        datasets: [
          {
            label: '',
            data,
            backgroundColor,
            borderRadius: 6,
            barThickness: 30,
          }
        ]
      });
    }
  };

  const callActivity = async () => {
    const data = await systemActivites();
    setActivity(data)
  }

  useEffect(() => {
    callCstTeam();
    callActivity();
  }, [])

  const { messages, sendMessage, subscribeUser, setMessages } = useWebSocket();
  const componentKey = "ceoActivityList";
  const { markProcessed, isProcessed } = useProcessedIds();

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    messages.forEach((msg) => {
      const msgId = msg.id;

      if (msgId && msg.data && msg.entityType === "ceo_system_activities" && !isProcessed(componentKey, msgId)) {
        const newActivity = msg.data;

        setActivity((prev) => {
          const updated = [newActivity, ...prev];
          return updated.slice(0, 20);
        });

        markProcessed(componentKey, msgId);
      }
    });
  }, [messages, isProcessed, markProcessed]);

  const transformActivityLog = (activityLog) => {
    return activityLog.map(item => {
      const title = item.description;
      const created = dayjs(item.created_at);
      let timeLine;

      if (created.isSame(dayjs(), 'day')) {
        timeLine = `Today ${created.format('h:mm A')}`;
      } else if (created.isSame(dayjs().subtract(1, 'day'), 'day')) {
        timeLine = `Yesterday ${created.format('h:mm A')}`;
      } else {
        timeLine = created.format('MMM D, h:mm A');
      }

      return { title, timeLine };
    });
  };

  const listData = transformActivityLog(activity);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlobalCard className="w-full ">
          <div>
            <span className="block mb-4 text-lg font-semibold">
              CST Executive Team
            </span>
            <div className="w-full flex justify-center">
              <div className="w-full h-[300px]"> {/* Responsive height */}
                {chartData && <Bar data={chartData} options={options} />}
              </div>
            </div>
          </div>
        </GlobalCard>


        <GlobalCard title={'Recent System Activity'} extra={<Link><span className="text-deepTeal underline">View All</span></Link>}>
          <div className="max-h-80 overflow-y-auto pr-2">
            <List
              itemLayout="horizontal"
              dataSource={listData}
              renderItem={(item, index) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${index}`} />}
                    title={item.title}
                    description={item.timeLine}
                  />
                </List.Item>
              )}
            />
          </div>
        </GlobalCard>
      </div>
    </>
  );
};

export default Barchart;
