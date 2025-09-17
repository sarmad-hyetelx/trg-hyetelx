import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout, ConfigProvider } from 'antd';
import antTheme from 'theme/antTheme';
import NavigationSider from './Sider';
import HeaderMenu from './Header';

const { Content } = Layout;

// Its the main page layout that is use to display all the webpage and responsibel for the whole project design.
const PageLayout = () => {
	const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

	useEffect(() => {
		if (theme === 'dark') {
			document.documentElement.classList.add('dark');
			localStorage.setItem('theme', 'dark');
		} else {
			document.documentElement.classList.remove('dark');
			localStorage.setItem('theme', 'light');
		}
	}, [theme]);

	const toggleTheme = () => {
		setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
	};

	return (
		<ConfigProvider theme={antTheme(theme === 'dark')}>
			<Layout style={{ height: '100vh' }}>
				<NavigationSider />

				<Layout>
					<HeaderMenu theme={theme} onToggle={toggleTheme} className='dark:bg-gray-800' />
					<Content className="p-4 bg-[#F3F5F6] dark:bg-gray-800 overflow-y-auto" style={{ height: 'calc(100vh - 64px - 48px)' }}>
						<Outlet />
					</Content>
				</Layout>
			</Layout>
		</ConfigProvider>
	);
};

export default PageLayout;
