import React, { useEffect, useState } from "react";
import {
    Card,
    Row,
    Col,
    Statistic,
    Table,
    Tag,
    Button,
    Input,
    Select,
    Modal,
    Form,
    message,
    Space,
    Popconfirm
} from "antd";

import {
    SearchOutlined,
    EditOutlined,
    ReloadOutlined
} from "@ant-design/icons";

import api from "../services/api";

const Onboarding = () => {
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedDriver, setSelectedDriver] = useState(null);

    const [form] = Form.useForm();

    const loadDrivers = async () => {
        setLoading(true);

        try {
            const response = await api.get("/onboarding");
            setDrivers(response.data);
        } catch (error) {
            message.error(
                error.response?.data?.message ||
                "Unable to load onboarding records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDrivers();
    }, []);

    const openEditModal = (driver) => {
        setSelectedDriver(driver);

        form.setFieldsValue({
            onboardingStatus:
                driver.onboardingStatus || "Not Started",
            onboardingNotes:
                driver.onboardingNotes || ""
        });

        setModalOpen(true);
    };

    const handleUpdate = async (values) => {
        try {
            await api.put(
                `/onboarding/${selectedDriver._id}`,
                values
            );

            message.success("Onboarding updated successfully.");

            setModalOpen(false);
            form.resetFields();
            setSelectedDriver(null);

            loadDrivers();
        } catch (error) {
            message.error(
                error.response?.data?.message ||
                "Unable to update onboarding."
            );
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Completed":
                return "success";
            case "In Progress":
                return "processing";
            case "Not Started":
                return "default";
            default:
                return "default";
        }
    };

    const filteredDrivers = drivers.filter((driver) => {
        const fullName =
            `${driver.firstName} ${driver.lastName}`.toLowerCase();

        const search = searchText.toLowerCase();

        const matchesSearch =
            fullName.includes(search) ||
            driver.email?.toLowerCase().includes(search) ||
            driver.phone?.includes(search) ||
            driver.licenseNumber?.toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === "All" ||
            (driver.onboardingStatus || "Not Started") === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const columns = [
        {
            title: "Driver Name",
            key: "name",
            render: (_, record) =>
                `${record.firstName} ${record.lastName}`
        },
        {
            title: "Email",
            dataIndex: "email",
            key: "email"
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
            title: "Driver Status",
            dataIndex: "status",
            key: "status",
            render: (status) => (
                <Tag color={
                    status === "Active"
                        ? "success"
                        : status === "Rejected"
                            ? "error"
                            : "warning"
                }>
                    {status}
                </Tag>
            )
        },
        {
            title: "Onboarding Status",
            dataIndex: "onboardingStatus",
            key: "onboardingStatus",
            render: (status) => {
                const value = status || "Not Started";

                return (
                    <Tag color={getStatusColor(value)}>
                        {value}
                    </Tag>
                );
            }
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Button
                    type="primary"
                    ghost
                    icon={<EditOutlined />}
                    onClick={() => openEditModal(record)}
                >
                    Update
                </Button>
            )
        }
    ];

    const notStarted = drivers.filter(
        driver =>
            !driver.onboardingStatus ||
            driver.onboardingStatus === "Not Started"
    ).length;

    const inProgress = drivers.filter(
        driver =>
            driver.onboardingStatus === "In Progress"
    ).length;

    const completed = drivers.filter(
        driver =>
            driver.onboardingStatus === "Completed"
    ).length;

    return (
        <div>
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Total Drivers"
                            value={drivers.length}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Not Started"
                            value={notStarted}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="In Progress"
                            value={inProgress}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Completed"
                            value={completed}
                        />
                    </Card>
                </Col>
            </Row>

            <Card
                title="Driver Onboarding Management"
                extra={
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={loadDrivers}
                    >
                        Refresh
                    </Button>
                }
            >
                <Space
                    wrap
                    style={{ marginBottom: 16 }}
                >
                    <Input
                        placeholder="Search drivers..."
                        prefix={<SearchOutlined />}
                        value={searchText}
                        onChange={(e) =>
                            setSearchText(e.target.value)
                        }
                        allowClear
                        style={{ width: 280 }}
                    />

                    <Select
                        value={statusFilter}
                        onChange={setStatusFilter}
                        style={{ width: 180 }}
                        options={[
                            { value: "All", label: "All Statuses" },
                            {
                                value: "Not Started",
                                label: "Not Started"
                            },
                            {
                                value: "In Progress",
                                label: "In Progress"
                            },
                            {
                                value: "Completed",
                                label: "Completed"
                            }
                        ]}
                    />
                </Space>

                <Table
                    rowKey="_id"
                    columns={columns}
                    dataSource={filteredDrivers}
                    loading={loading}
                    pagination={{ pageSize: 8 }}
                    scroll={{ x: 1100 }}
                />
            </Card>

            <Modal
                title={
                    selectedDriver
                        ? `Update Onboarding - ${selectedDriver.firstName} ${selectedDriver.lastName}`
                        : "Update Onboarding"
                }
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                    setSelectedDriver(null);
                }}
                onOk={() => form.submit()}
                okText="Save Changes"
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleUpdate}
                >
                    <Form.Item
                        name="onboardingStatus"
                        label="Onboarding Status"
                        rules={[
                            {
                                required: true,
                                message: "Please select onboarding status."
                            }
                        ]}
                    >
                        <Select
                            options={[
                                {
                                    value: "Not Started",
                                    label: "Not Started"
                                },
                                {
                                    value: "In Progress",
                                    label: "In Progress"
                                },
                                {
                                    value: "Completed",
                                    label: "Completed"
                                }
                            ]}
                        />
                    </Form.Item>

                    <Form.Item
                        name="onboardingNotes"
                        label="Onboarding Notes"
                    >
                        <Input.TextArea
                            rows={4}
                            placeholder="Enter onboarding notes..."
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Onboarding;
