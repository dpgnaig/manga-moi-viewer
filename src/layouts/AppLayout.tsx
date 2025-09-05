import { useEffect, useState } from 'react';
import { Layout, Menu, Drawer, Button, Spin, Typography } from 'antd';
import {
    MenuOutlined,
    HomeOutlined,
    SettingOutlined,
} from '@ant-design/icons';
import { useMediaQuery } from 'react-responsive';
import { Outlet, useNavigate } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import { Footer } from 'antd/es/layout/layout';
import { useSpinning } from '../hooks/SpinningContext';
import logo from '../assets/mangamoi_logo.png';
import { useLocation } from 'react-router-dom';


const { Content, Header } = Layout;
const { Title } = Typography;

export default function AppLayout() {
    const [drawerVisible, setDrawerVisible] = useState(false);
    const { spinning } = useSpinning();
    const isMobile = useMediaQuery({ maxWidth: 767 });
    const location = useLocation();
    const navigate = useNavigate();

    const [headerOpacity, setHeaderOpacity] = useState(1); // 👈 New state for opacity

    const menuItems = [
        {
            key: 'home',
            icon: <HomeOutlined />,
            label: 'Trang chủ',
            onClick: () => navigate('/manga/home'),
        },
        {
            key: 'settings',
            icon: <SettingOutlined />,
            label: 'Cài đặt',
        },
    ];

    // Auto-close drawer when switching to desktop
    useEffect(() => {
        if (!isMobile && drawerVisible) {
            setDrawerVisible(false);
        }
    }, [isMobile, drawerVisible]);

    // 👇 Scroll listener for opacity change
    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            // Fade from 1 to 0.7 between scroll 0 → 150px
            const newOpacity = Math.max(0.7, 1 - scrollY / 300);
            setHeaderOpacity(newOpacity);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Drawer
                style={{ background: '#001529' }}
                placement="left"
                title={<Title style={{ color: 'white' }} level={5}>MangaMoi</Title>}
                onClose={() => setDrawerVisible(false)}
                closeIcon={<img src={logo} style={{ width: 30, height: 30 }} alt="logo" />}
                open={drawerVisible}
                bodyStyle={{ padding: 0 }}
                width={300}
                zIndex={1500}
            >
                <Menu
                    theme="dark"
                    mode="inline"
                    items={menuItems}
                    onClick={() => setDrawerVisible(false)}
                />
            </Drawer>
            <Layout>
                {/* Sticky Header with opacity change */}
                <Header
                    style={{
                        background: `rgba(0, 21, 41, ${headerOpacity})`,
                        padding: '0 16px',
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 64,
                        zIndex: 1001,
                        transition: 'background 0.3s ease', // smooth fade
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            height: '100%',
                            width: '100%',
                        }}
                    >
                        {isMobile && (
                            <Button
                                type="text"
                                icon={<MenuOutlined />}
                                onClick={() => setDrawerVisible(true)}
                                style={{ marginRight: 16, color: 'white' }}
                            />
                        )}
                        <div style={{ flex: 1 }}>
                            <TopNavBar />
                        </div>
                    </div>
                </Header>

                <Content style={{ marginTop: 64, position: 'relative', background: '#111827', height: '100%' }}>
                    {spinning && (
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: '#111827',
                                zIndex: 1000,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Spin size="large" />
                        </div>
                    )}
                    <Outlet />
                </Content>

                {(!isMobile || isMobile && location.pathname.startsWith('manga/home')) &&
                    <Footer
                        style={{
                            height: 50,
                            background: '#001529',
                            color: '#ffffff',
                            textAlign: 'center',
                            lineHeight: '50px',
                            padding: 0,
                        }}
                    >
                        © {new Date().getFullYear()} MangaMoi. All rights reserved.
                    </Footer>}
            </Layout>
        </Layout>
    )
}
