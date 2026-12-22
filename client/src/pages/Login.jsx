import React, { useState } from "react";
import { Form, Input, Button, Card, Typography, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const { Title, Text } = Typography;

const Login = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleLogin = async (values) => {
        try {
            setLoading(true);

            const response = await axios.post(
                "http://localhost:5000/api/auth/login",
                values
            );

            localStorage.setItem("token", response.data.token);
            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            message.success("Login successful!");
            navigate("/dashboard");

        } catch (error) {
            message.error(
                error.response?.data?.message || "Login failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <Card className="login-card" bordered={false}>
                <div className="login-logo">
                    <div className="logo-icon">HR</div>
                    <Title level={3}>HRMS</Title>
                    <Text type="secondary">
                        Driver Recruitment Management
                    </Text>
                </div>

                <Title level={4}>Welcome Back!</Title>
                <Text type="secondary">
                    Sign in to access your dashboard.
                </Text>

                <Form
                    layout="vertical"
                    onFinish={handleLogin}
                    className="login-form"
                >
                    <Form.Item
                        label="Email Address"
                        name="email"
                        rules={[
                            { required: true, message: "Enter your email" },
                            { type: "email", message: "Enter a valid email" }
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Enter your email"
                            size="large"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[
                            { required: true, message: "Enter your password" }
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Enter your password"
                            size="large"
                        />
                    </Form.Item>

                    <Button
                        type="primary"
                        htmlType="submit"
                        size="large"
                        block
                        loading={loading}
                    >
                        Sign In
                    </Button>
                </Form>

                <div className="login-footer">
                    HRMS Driver Recruitment Management System
                </div>
            </Card>
        </div>
    );
};

export default Login;
