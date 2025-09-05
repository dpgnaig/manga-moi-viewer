import { useEffect, useState } from 'react';
import { Button, Form, Input, Typography, message, Modal } from 'antd';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { isTokenExpired } from '../utils/jwtUtils';
import SplitText from '../components/animations/TextAnimations/SplitText/SplitText';
import { toast } from 'react-toastify';


export default function Login() {
    const navigate = useNavigate();
    const [registerVisible, setRegisterVisible] = useState(false);
    const [registerLoading, setRegisterLoading] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            if (isTokenExpired(token)) {
                localStorage.removeItem('token');
            } else {
                navigate('/manga/home');
            }
        }
    }, [navigate]);

    const onFinishLogin = async (values: { email: string; password: string }) => {
        try {
            const response = await api.post('/auth/login', values);
            const token = response.data.access_token;
            localStorage.setItem('accept-warning-modal', 'false');
            localStorage.setItem('token', token);
            toast.success('Đăng nhập thành cong!');
            navigate('/manga/home');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Login failed');
            toast.error('Sai thông tin đăng nhập dòi thồn lằng')
        }
    };

    const onFinishRegister = async (values: { name: string; email: string; password: string }) => {
        try {
            setRegisterLoading(true);
            await api.post('/auth/register', values);
            toast.success('Đăng ký thành cong!. Đặng nhập cmmđ.');
            setRegisterVisible(false);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Registration failed');
            toast.success('Tổn luồi đăng ký được.');
        } finally {
            setRegisterLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: 320, margin: '100px auto' }}>
            <SplitText
                text="MangaMoi Xin Chào"
                className="fs-2 fw-semibold text-center"
                delay={100}
                duration={0.6}
                ease="power3.out"
                splitType="chars"
                from={{ opacity: 0, y: 40 }}
                to={{ opacity: 1, y: 0 }}
                threshold={0.1}
                rootMargin="-100px"
                textAlign="center"
            />
            <Form layout="vertical" onFinish={onFinishLogin}>
                <Form.Item
                    name="email"
                    label="Email"
                    rules={[{ required: true, message: 'Nhập đúng email của mày vào' }]}
                >
                    <Input />
                </Form.Item>

                <Form.Item
                    name="password"
                    label="Password"
                    rules={[{ required: true, message: 'Nhập mật khẩu vào con chó' }]}
                >
                    <Input.Password />
                </Form.Item>

                <Form.Item>
                    <Button type="primary" htmlType="submit" block>
                        Đăng nhập
                    </Button>
                </Form.Item>
            </Form>

            <div style={{ textAlign: 'center' }}>
                <Typography.Text>Chưa có tài khoản? </Typography.Text>
                <Button type="link" onClick={() => setRegisterVisible(true)}>
                    Đăng ký
                </Button>
            </div>

            {/* Register Modal */}
            <Modal
                title="Đăng ký tài khoản"
                open={registerVisible}
                onCancel={() => setRegisterVisible(false)}
                footer={null}
            >
                <Form layout="vertical" onFinish={onFinishRegister}>
                    <Form.Item
                        name="name"
                        label="Họ và tên"
                        rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        label="Email"
                        rules={[
                            { required: true, message: 'Vui lòng nhập email!' },
                            { type: 'email', message: 'Email không hợp lệ!' }
                        ]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        label="Mật khẩu"
                        rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                    >
                        <Input.Password />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={registerLoading} block>
                            Đăng ký
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}
