import React, { useEffect, useState } from "react";

import {
    Table,
    Button,
    Modal,
    Form,
    Input,
    Select,
    InputNumber,
    Space,
    Tag,
    Popconfirm,
    Typography,
    Row,
    Col,
    Card,
    message
} from "antd";

import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined
} from "@ant-design/icons";

import api from "../services/api";

const { Title, Text } = Typography;

const Candidates = () => {
    const [drivers, setDrivers] = useState([]);
    const [filteredDrivers, setFilteredDrivers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingDriver, setEditingDriver] = useState(null);
    const [search, setSearch] = useState("");

    const [form] = Form.useForm();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const canDelete = ["Admin", "HR Manager"].includes(user.role);

    // Fetch candidates
    const fetchDrivers = async () => {
        try {
            setLoading(true);

            const response = await api.get("/drivers");

            setDrivers(response.data);
            setFilteredDrivers(response.data);

        } catch (error) {
            message.error("Unable to load candidates");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrivers();
    }, []);

    // Search candidates
    const handleSearch = (value) => {
        setSearch(value);

        const filtered = drivers.filter((driver) => {
            const fullName =
                `${driver.firstName} ${driver.lastName}`.toLowerCase();

            return (
                fullName.includes(value.toLowerCase()) ||
                driver.email.toLowerCase().includes(value.toLowerCase()) ||
                driver.phone.includes(value) ||
                driver.licenseNumber.toLowerCase().includes(value.toLowerCase())
            );
        });

        setFilteredDrivers(filtered);
    };

    // Create candidate
    const openCreateModal = () => {
        setEditingDriver(null);

        form.resetFields();

        form.setFieldsValue({
            status: "Pending"
        });

        setModalOpen(true);
    };

    // Edit candidate
    const openEditModal = (driver) => {
        setEditingDriver(driver);
        form.setFieldsValue(driver);
        setModalOpen(true);
    };

    // Save candidate
    const handleSubmit = async (values) => {
        try {
            if (editingDriver) {
                await api.put(
                    `/drivers/${editingDriver._id}`,
                    values
                );

                message.success("Candidate updated successfully");
            } else {
                await api.post("/drivers", values);

                message.success("Candidate registered successfully");
            }

            setModalOpen(false);
            form.resetFields();

            fetchDrivers();

        } catch (error) {
            message.error(
                error.response?.data?.message ||
                "Unable to save candidate"
            );
        }
    };

    // Delete candidate
    const handleDelete = async (id) => {
        try {
            await api.delete(`/drivers/${id}`);

            message.success("Candidate deleted successfully");

            fetchDrivers();

        } catch (error) {
            message.error(
                error.response?.data?.message ||
                "Unable to delete candidate"
            );
        }
    };

    const columns = [
        {
            title: "Candidate",
            key: "candidate",
            render: (_, record) => (
                <div>
                    <strong>
                        {record.firstName} {record.lastName}
                    </strong>
                    <br />
                    <Text type="secondary">
                        {record.email}
                    </Text>
                </div>
            )
        },
        {
            title: "Phone",
            dataIndex: "phone",
            key: "phone"
        },
        {
            title: "License Number",
            dataIndex: "licenseNumber",
            key: "licenseNumber"
        },
        {
            title: "License Class",
            dataIndex: "licenseClass",
            key: "licenseClass",
            render: (value) => value || "-"
        },
        {
            title: "Experience",
            dataIndex: "experience",
            key: "experience",
            render: (value) => `${value || 0} years`
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (status) => (
                <Tag
                    color={
                        status === "Active"
                            ? "success"
                            : status === "Rejected"
                            ? "error"
                            : "warning"
                    }
                >
                    {status}
                </Tag>
            )
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />

                    {canDelete && (
                        <Popconfirm
                            title="Delete candidate?"
                            description="This will permanently delete the candidate record."
                            onConfirm={() => handleDelete(record._id)}
                        >
                            <Button
                                danger
                                type="text"
                                icon={<DeleteOutlined />}
                            />
                        </Popconfirm>
                    )}
                </Space>
            )
        }
    ];

    return (
        <div>
            <Row
                justify="space-between"
                align="middle"
                style={{ marginBottom: 24 }}
            >
                <Col>
                    <Title level={3}>Candidate Management</Title>
                    <Text type="secondary">
                        Manage driver profiles and recruitment candidates.
                    </Text>
                </Col>

                <Col>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openCreateModal}
                    >
                        Add Candidate
                    </Button>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                <Col xs={24} sm={8}>
                    <Card>
                        <div>Total Candidates</div>
                        <Title level={3}>{drivers.length}</Title>
                    </Card>
                </Col>

                <Col xs={24} sm={8}>
                    <Card>
                        <div>Active Drivers</div>
                        <Title level={3} style={{ color: "#52c41a" }}>
                            {drivers.filter(d => d.status === "Active").length}
                        </Title>
                    </Card>
                </Col>

                <Col xs={24} sm={8}>
                    <Card>
                        <div>Pending Candidates</div>
                        <Title level={3} style={{ color: "#faad14" }}>
                            {drivers.filter(d => d.status === "Pending").length}
                        </Title>
                    </Card>
                </Col>
            </Row>

            <Card>
                <Input
                    placeholder="Search by name, email, phone or license..."
                    prefix={<SearchOutlined />}
                    value={search}
                    onChange={(e) => handleSearch(e.target.value)}
                    style={{
                        maxWidth: 400,
                        marginBottom: 20
                    }}
                    allowClear
                />

                <Table
                    columns={columns}
                    dataSource={filteredDrivers}
                    rowKey="_id"
                    loading={loading}
                    pagination={{ pageSize: 8 }}
                    scroll={{ x: 1000 }}
                />
            </Card>

            <Modal
                title={
                    editingDriver
                        ? "Edit Candidate"
                        : "Register New Candidate"
                }
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                }}
                onOk={() => form.submit()}
                okText={editingDriver ? "Update" : "Register"}
                width={700}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="First Name"
                                name="firstName"
                                rules={[{ required: true }]}
                            >
                                <Input placeholder="First name" />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Last Name"
                                name="lastName"
                                rules={[{ required: true }]}
                            >
                                <Input placeholder="Last name" />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Email"
                                name="email"
                                rules={[
                                    { required: true },
                                    { type: "email" }
                                ]}
                            >
                                <Input placeholder="Email address" />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Phone"
                                name="phone"
                                rules={[{ required: true }]}
                            >
                                <Input placeholder="Phone number" />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Date of Birth"
                                name="dateOfBirth"
                            >
                                <Input type="date" />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Address"
                                name="address"
                            >
                                <Input placeholder="Full address" />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="License Number"
                                name="licenseNumber"
                                rules={[{ required: true }]}
                            >
                                <Input placeholder="Driving license number" />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="License Class"
                                name="licenseClass"
                            >
                                <Select
                                    placeholder="Select license class"
                                    options={[
                                        { label: "Class A", value: "Class A" },
                                        { label: "Class B", value: "Class B" },
                                        { label: "Class C", value: "Class C" }
                                    ]}
                                />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Driving Experience (Years)"
                                name="experience"
                            >
                                <InputNumber
                                    min={0}
                                    style={{ width: "100%" }}
                                />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Candidate Status"
                                name="status"
                            >
                                <Select
                                    options={[
                                        { label: "Pending", value: "Pending" },
                                        { label: "Active", value: "Active" },
                                        { label: "Rejected", value: "Rejected" }
                                    ]}
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        </div>
    );
};

export default Candidates;
