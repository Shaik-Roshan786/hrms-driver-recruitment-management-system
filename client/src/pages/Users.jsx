import React, { useEffect, useState } from "react";
import {
    Card,
    Row,
    Col,
    Statistic,
    Table,
    Button,
    Modal,
    Form,
    Input,
    Select,
    Switch,
    Tag,
    Space,
    Typography,
    Popconfirm,
    message
} from "antd";

import {
    UserOutlined,
    TeamOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    ReloadOutlined
} from "@ant-design/icons";

import api from "../services/api";

const { Title, Text } = Typography;

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [form] = Form.useForm();

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get("/users");
            setUsers(response.data.users || []);
        } catch (error) {
            message.error(
                error.response?.data?.message || "Failed to load users"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const openCreateModal = () => {
        setEditingUser(null);
        form.resetFields();
        form.setFieldsValue({
            role: "Recruiter",
            isActive: true
        });
        setModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        form.resetFields();
        form.setFieldsValue({
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        });
        setModalOpen(true);
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();

            if (editingUser) {
                if (!values.password) {
                    delete values.password;
                }

                await api.put(`/users/${editingUser._id}`, values);
                message.success("User updated successfully");
            } else {
                await api.post("/users", values);
                message.success("User created successfully");
            }

            setModalOpen(false);
            form.resetFields();
            fetchUsers();
        } catch (error) {
            if (error.response) {
                message.error(
                    error.response.data?.message || "Operation failed"
                );
            }
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/users/${id}`);
            message.success("User deleted successfully");
            fetchUsers();
        } catch (error) {
            message.error(
                error.response?.data?.message || "Failed to delete user"
            );
        }
    };

    const columns = [
        {
            title: "USER",
            key: "user",
            render: (_, record) => (
                <Space>
                    <UserOutlined style={{ fontSize: 20, color: "#2563eb" }} />
                    <div>
                        <strong>{record.name}</strong>
                        <div style={{ color: "#888", fontSize: 12 }}>
                            {record.email}
                        </div>
                    </div>
                </Space>
            )
        },
        {
            title: "ROLE",
            dataIndex: "role",
            key: "role",
            render: (role) => {
                const colors = {
                    Admin: "blue",
                    "HR Manager": "purple",
                    Recruiter: "cyan"
                };

                return <Tag color={colors[role] || "default"}>{role}</Tag>;
            }
        },
        {
            title: "STATUS",
            dataIndex: "isActive",
            key: "isActive",
            render: (active) => (
                <Tag color={active ? "success" : "error"}>
                    {active ? "Active" : "Inactive"}
                </Tag>
            )
        },
        {
            title: "CREATED",
            dataIndex: "createdAt",
            key: "createdAt",
            render: (date) =>
                date ? new Date(date).toLocaleDateString() : "-"
        },
        {
            title: "ACTIONS",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />

                    <Popconfirm
                        title="Delete this user?"
                        description="This action cannot be undone."
                        onConfirm={() => handleDelete(record._id)}
                        okText="Delete"
                        cancelText="Cancel"
                    >
                        <Button
                            type="text"
                            danger
                            icon={<DeleteOutlined />}
                        />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const adminCount = users.filter(user => user.role === "Admin").length;
    const hrCount = users.filter(user => user.role === "HR Manager").length;
    const recruiterCount = users.filter(user => user.role === "Recruiter").length;
    const activeCount = users.filter(user => user.isActive).length;

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col>
                    <Title level={2}>User Management</Title>
                    <Text type="secondary">
                        Manage system users, roles and account access.
                    </Text>
                </Col>

                <Col>
                    <Space>
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={fetchUsers}
                        >
                            Refresh
                        </Button>

                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={openCreateModal}
                        >
                            Add User
                        </Button>
                    </Space>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Total Users"
                            value={users.length}
                            prefix={<TeamOutlined />}
                        />
                    </Card>
                </Col>

                <Col xs={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Administrators"
                            value={adminCount}
                            prefix={<UserOutlined />}
                        />
                    </Card>
                </Col>

                <Col xs={12} lg={6}>
                    <Card>
                        <Statistic title="HR Managers" value={hrCount} />
                    </Card>
                </Col>

                <Col xs={12} lg={6}>
                    <Card>
                        <Statistic title="Active Users" value={activeCount} />
                    </Card>
                </Col>
            </Row>

            <Card
                title="System Users"
                extra={<Text type="secondary">{recruiterCount} Recruiters</Text>}
            >
                <Table
                    columns={columns}
                    dataSource={users}
                    rowKey="_id"
                    loading={loading}
                    pagination={{ pageSize: 8, showSizeChanger: false }}
                    scroll={{ x: 650 }}
                />
            </Card>

            <Modal
                title={editingUser ? "Edit User" : "Create New User"}
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                }}
                onOk={handleSubmit}
                okText={editingUser ? "Save Changes" : "Create User"}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    preserve={false}
                    initialValues={{ role: "Recruiter", isActive: true }}
                >
                    <Form.Item
                        label="Full Name"
                        name="name"
                        rules={[
                            { required: true, message: "Enter full name" }
                        ]}
                    >
                        <Input placeholder="Enter full name" />
                    </Form.Item>

                    <Form.Item
                        label="Email Address"
                        name="email"
                        rules={[
                            { required: true, message: "Enter email address" },
                            { type: "email", message: "Enter a valid email" }
                        ]}
                    >
                        <Input placeholder="Enter email address" />
                    </Form.Item>

                    <Form.Item
                        label={editingUser ? "New Password (Optional)" : "Password"}
                        name="password"
                        rules={[
                            {
                                required: !editingUser,
                                message: "Enter password"
                            },
                            {
                                min: 6,
                                message: "Password must contain at least 6 characters"
                            }
                        ]}
                    >
                        <Input.Password
                            placeholder={
                                editingUser
                                    ? "Leave blank to keep current password"
                                    : "Enter password"
                            }
                        />
                    </Form.Item>

                    <Form.Item
                        label="User Role"
                        name="role"
                        rules={[{ required: true, message: "Select a role" }]}
                    >
                        <Select
                            options={[
                                { label: "Admin", value: "Admin" },
                                { label: "HR Manager", value: "HR Manager" },
                                { label: "Recruiter", value: "Recruiter" }
                            ]}
                        />
                    </Form.Item>

                    {editingUser && (
                        <Form.Item
                            label="Account Status"
                            name="isActive"
                            valuePropName="checked"
                        >
                            <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
                        </Form.Item>
                    )}
                </Form>
            </Modal>
        </div>
    );
};

export default Users;
