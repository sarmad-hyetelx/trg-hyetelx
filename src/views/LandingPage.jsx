import { Layout } from 'antd';
import { ReactComponent as TheLogo } from 'assets/images/image 145.svg';
import Marquee from "react-fast-marquee"
import { Card } from 'antd';
import { ReactComponent as Management } from 'assets/images/lead-management.svg';
import { ReactComponent as Analytics } from 'assets/images/analytics.svg';
import { ReactComponent as Integrations } from 'assets/images/integrations.svg';
import { ReactComponent as Customizable } from 'assets/images/settings.svg';
import PrimaryButton from 'components/Buttons/PrimaryButton';
import { Link } from 'react-router';

// Its the view of the main landing page mean entry point of the project.
const { Header, Content, Footer } = Layout;

const cardDetails = [{
  id: 1,
  img: <Management />,
  title: 'Lead Management',
  description: 'Efficiently manage and organize your sales leads with intuitive tools. Track progress, assign responsibilities, and never miss a follow-up with centralized lead data.'
},
{
  id: 2,
  img: <Analytics />,
  title: 'Analytics',
  description: 'Gain actionable insights into y-our sales performance. Use visual dashboards and metrics to identify trends, optimize strategies, and drive smarter decisions.'
},
{
  id: 3,
  img: <Integrations />,
  title: 'Integrations',
  description: 'Seamlessly connect with your favorite tools. Our platform integrates with CRMs, communication tools, and productivity suites for a unified workflow.'
},
{
  id: 4,
  img: <Customizable />,
  title: 'Customizable',
  description: 'Tailor the platform to match your business needs. From workflows to user permissions, you control how the system works for your team.'
}]

const LandingPage = () => {
  return (
    <>
      <Header className="flex justify-between items-center px-8 h-24" style={{ backgroundColor: '#00454B' }}>
        <div className="flex items-center">
          <TheLogo />
        </div>
      </Header>

      <Content className="flex flex-col justify-center items-center text-center h-100 bg-[#F2FBFB]">
        <div className="max-w-5xl w-full">
          <h1 className='text-[#014B4F] text-[4.25rem] font-bold '>Empower Your Sales Team with Clarity</h1>
          <span className='text-[2.25rem]'>Streamline your sales process with intuitive tools designed for performance and easy management</span>
          <div className='mt-20'>
            <Link to='/login'>
              <PrimaryButton text={'Get Started'} className={'bg-deepTeal'} />
            </Link>
          </div>
        </div>
      </Content>

      <Content className="flex flex-col justify-center items-center h-[60vh]">
        <h1 className="text-[#014B4F] dark:text-white text-[4.25rem] font-bold text-center">
          Features
        </h1>
        <div className="max-w-5xl w-full">
          <Marquee>
            <div className="flex gap-8 px-4">
              {cardDetails.map((cardDetail) => (
                <Card
                  key={cardDetail.id}
                  className="w-96 h-56 bg-[#F2FBFB]"
                >
                  <Card.Meta
                    avatar={cardDetail.img}
                    title={cardDetail.title}
                    description={<p className="text-black">{cardDetail.description}</p>}
                  />
                </Card>
              ))}
            </div>
          </Marquee>
        </div>
      </Content>

      <Content className="flex flex-col justify-center items-center text-center h-[100%]  bg-[#F2FBFB]">
        <div className="max-w-5xl w-full">
          <h1 className='text-[#014B4F] text-[4.25rem] font-bold '>Boost Your Sales Today</h1> <br /> <br />
          <span className='text-[2.25rem]'>Sign In to start optimizing your sales pipeline.</span>
          <div className='mt-20'>
            <Link to='/login'>
              <PrimaryButton text={'Get Started'} className={'bg-deepTeal'} />
            </Link>
          </div>
        </div>
        <br /><br />
      </Content>

      <Footer className="flex justify-center items-center px-8" style={{ backgroundColor: '#00454B', height: '90px' }}>
        <span className="text-white text-center font-bold">
          Powered by The Ranking Geeks © 2025 | All rights reserved.
        </span>
      </Footer>
    </>
  );
};

export default LandingPage;
