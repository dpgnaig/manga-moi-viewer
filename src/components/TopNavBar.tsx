import { Image, Menu, Dropdown, Button, Modal, Form, Input, message, Row, Col, Flex } from 'antd';
import { UserOutlined, LogoutOutlined, LockOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/axios';
import { jwtDecode } from 'jwt-decode';
import type { UserInfo } from '../utils/jwtUtils';
import { useMediaQuery } from 'react-responsive';
import QuickSearch from './QuickSearchAutocomplete';
import logo from '../assets/mangamoi_logo.png';



export default function TopNavBar() {
    const navigate = useNavigate();
    const isMobile = useMediaQuery({ maxWidth: 767 });
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [openDrawer, setOpenDrawer] = useState(false);
    const [userName, setUserName] = useState('');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('accept-warning-modal');
        message.success('Logged out');
        navigate('/');
    };

    const showChangePasswordModal = () => setIsModalVisible(true);
    const closeChangePasswordModal = () => setIsModalVisible(false);

    const handleChangePassword = async (values: { oldPassword: string; newPassword: string }) => {
        try {
            await api.post('/auth/change-password', values); // ✅ Replace with actual endpoint
            message.success('Password changed successfully');
            closeChangePasswordModal();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            message.error(err.response?.data?.message || 'Failed to change password');
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userInfo: UserInfo = jwtDecode(token ?? '');
        setUserName(userInfo.name ?? '');
    }, [])

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userInfo: UserInfo = jwtDecode(token ?? '');
        setUserName(userInfo.name ?? '');
    }, [])

    const userMenu = (
        <Menu>
            <Menu.Item key="info">
                Em chào {userName}
            </Menu.Item>
            <Menu.Item icon={<LockOutlined />} key="change-password" onClick={showChangePasswordModal}>
                Đổi mật khẩu
            </Menu.Item>
            <Menu.Item icon={<LogoutOutlined />} key="logout" onClick={handleLogout}>
                Cook
            </Menu.Item>
        </Menu>
    );

    return (
        <>
            <QuickSearch openQuickSearch={openDrawer} setOpenQuickSearch={setOpenDrawer} ></QuickSearch>

            <Row>
                {!isMobile && (
                    <>
                        <Col span={12}>
                            <Flex justify='between' align='center'>
                                <Image src={logo} alt="Manga Stolen Logo" width={50} preview={false} onClick={() => navigate('/manga/home')} style={{ cursor: 'pointer' }} />
                            </Flex>
                        </Col>
                    </>
                )}
                <Col span={isMobile ? 24 : 12}>
                    <div style={{ display: 'flex', justifyContent: 'end', alignItems: 'center', height: '100%', gap: '10px' }}>
                        <Button type="dashed" icon={<SearchOutlined />} style={{ color: 'black' }} shape="circle" onClick={() => setOpenDrawer(true)}>
                        </Button>
                        <Dropdown overlay={userMenu} placement="bottomRight">
                            <Button icon={<UserOutlined />} style={{ color: 'black' }} type='dashed' shape="circle">
                            </Button>
                        </Dropdown>
                    </div>
                </Col>
            </Row >

            <Modal
                title="Change Password"
                open={isModalVisible}
                onCancel={closeChangePasswordModal}
                footer={null}
            >
                <Form layout="vertical" onFinish={handleChangePassword}>
                    <Form.Item
                        name="oldPassword"
                        label="Old Password"
                        rules={[{ required: true }]}
                    >
                        <Input.Password />
                    </Form.Item>
                    <Form.Item
                        name="newPassword"
                        label="New Password"
                        rules={[{ required: true }]}
                    >
                        <Input.Password />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>
                            Change Password
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </>
    );
}
