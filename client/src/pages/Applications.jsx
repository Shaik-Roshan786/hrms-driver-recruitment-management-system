import React, { useEffect, useState } from "react";
import {
    Button,
    Card,
    Col,
    Form,
    Input,
    message,
    Modal,
    Popconfirm,
    Row,
    Select,
    Space,
    Statistic,
    Table,
    Tag
} from "antd";
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined
} from "@ant-design/icons";
import api from "../services/api";

const Applications = () => {
    const [applications, setApplications] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingApplication, setEditingApplication] = useState(null);
    const [searchText, setSearchText] = useState("");
    const [form] = Form.useForm();

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const canDelete = ["Admin", "HR Manager"].includes(user.role);

    const loadData = async () => {
        setLoading(true);
        try {
            const [applicationResponse, driverResponse, jobResponse] =
                await Promise.all([
                    api.get("/applications"),
                    api.get("/drivers"),
                    api.get("/jobs")
                ]);

            setApplications(applicationResponse.data);
            setDrivers(driverResponse.data);
            setJobs(jobResponse.data);
        } catch (error) {
            message.error(
                error.response?.data?.message || "Failed to load applications."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const openCreateModal = () => {
        setEditingApplication(null);
        form.resetFields();
        setModalOpen(true);
    };

    const openEditModal = (application) => {
        setEditingApplication(application);
        form.setFieldsValue({
            status: application.status,
            notes: application.notes
        });
        setModalOpen(true);
    };

    const handleSubmit = async (values) => {
        try {
            if (editingApplication) {
                await api.put(
                    `/applications/${editingApplication._id}`,
                    {
                        status: values.status,
                        notes: values.notes
                    }
                );
                message.success("Application updated successfully.");
            } else {
                await api.post("/applications", values);
                message.success("Application created successfully.");
            }

            setModalOpen(false);
            form.resetFields();
            loadData();
        } catch (error) {
            message.error(
                error.response?.data?.message || "Something went wrong."
            );
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/applications/${id}`);
            message.success("Application deleted successfully.");
            loadData();
        } catch (error) {
            message.error(
                error.response?.data?.message || "Failed to delete application."
            );
        }
    };

    const statusColors = {
        Applied: "blue",
        Screening: "processing",
        Shortlisted: "purple",
        Interview: "cyan",
        Selected: "success",
        Rejected: "error"
    };

    const filteredApplications = applications.filter((application) => {
        const driverName = application.driver
            ? `${application.driver.firstName} ${application.driver.lastName}`
            : "";

        const jobTitle = application.job?.title || "";

        const search = searchText.toLowerCase();

        return (
            driverName.toLowerCase().includes(search) ||
            jobTitle.toLowerCase().includes(search) ||
            application.status.toLowerCase().includes(search)
        );
    });

    const columns = [
        {
            title: "Candidate",
            key: "candidate",
            render: (_, record) =>
                record.driver
                    ? `${record.driver.firstName} ${record.driver.lastName}`
                    : "Candidate unavailable"
        },
        {
            title: "Email",
            dataIndex: ["driver", "email"],
            key: "email",
            render: (email) => email || "-"
        },
        {
            title: "Job Position",
            key: "job",
            render: (_, record) => record.job?.title || "-"
        },
        {
            title: "Recruiter",
            key: "recruiter",
            render: (_, record) => record.recruiter?.name || "-"
        },
        {
            title: "Application Status",
            dataIndex: "status",
            key: "status",
            render: (status) => (
                <Tag color={statusColors[status] || "default"}>
                    {status}
                </Tag>
            )
        },
        {
            title: "Applied Date",
            dataIndex: "createdAt",
            key: "createdAt",
            render: (date) =>
                date ? new Date(date).toLocaleDateString() : "-"
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <Button
                        type="primary"
                        ghost
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />
                    {canDelete && (
                        <Popconfirm
                            title="Delete this application?"
                            onConfirm={() => handleDelete(record._id)}
                        >
                            <Button danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                    )}
                </Space>
            )
        }
    ];

    return (
        <div>
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Total Applications"
                            value={applications.length}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Screening"
                            value={applications.filter(a => a.status === "Screening").length}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Shortlisted"
                            value={applications.filter(a => a.status === "Shortlisted").length}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Selected"
                            value={applications.filter(a => a.status === "Selected").length}
                        />
                    </Card>
                </Col>
            </Row>

            <Card
                title="Application Management"
                extra={
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openCreateModal}
                    >
                        Add Application
                    </Button>
                }
            >
                <Input
                    placeholder="Search candidate, job or status"
                    prefix={<SearchOutlined />}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    style={{ maxWidth: 350, marginBottom: 16 }}
                    allowClear
                />

                <Table
                    rowKey="_id"
                    columns={columns}
                    dataSource={filteredApplications}
                    loading={loading}
                    pagination={{ pageSize: 8 }}
                    scroll={{ x: 900 }}
                />
            </Card>

            <Modal
                title={
                    editingApplication
                        ? "Update Application"
                        : "Create Application"
                }
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={() => form.submit()}
                okText={editingApplication ? "Update" : "Create"}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    {!editingApplication && (
                        <>
                            <Form.Item
                                name="driver"
                                label="Select Candidate"
                                rules={[
                                    {
                                        required: true,
                                        message: "Please select a candidate."
                                    }
                                ]}
                            >
                                <Select
                                    showSearch
                                    optionFilterProp="label"
                                    placeholder="Select candidate"
                                    options={drivers.map(driver => ({
                                        value: driver._id,
                                        label: `${driver.firstName} ${driver.lastName} - ${driver.email}`
                                    }))}
                                />
                            </Form.Item>

                            <Form.Item
                                name="job"
                                label="Select Job"
                                rules={[
                                    {
                                        required: true,
                                        message: "Please select a job."
                                    }
                                ]}
                            >
                                <Select
                                    showSearch
                                    optionFilterProp="label"
                                    placeholder="Select open job"
                                    options={jobs
                                        .filter(job => job.status === "Open")
                                        .map(job => ({
                                            value: job._id,
                                            label: `${job.title} - ${job.location}`
                                        }))}
                                />
                            </Form.Item>
                        </>
                    )}

                    {editingApplication && (
                        <Form.Item
                            name="status"
                            label="Application Status"
                            rules={[
                                {
                                    required: true,
                                    message: "Please select a status."
                                }
                            ]}
                        >
                            <Select
                                options={[
                                    { value: "Applied", label: "Applied" },
                                    { value: "Screening", label: "Screening" },
                                    { value: "Shortlisted", label: "Shortlisted" },
                                    { value: "Interview", label: "Interview" },
                                    { value: "Selected", label: "Selected" },
                                    { value: "Rejected", label: "Rejected" }
                                ]}
                            />
                        </Form.Item>
                    )}

                    <Form.Item
                        name="notes"
                        label="Recruitment Notes"
                    >
                        <Input.TextArea
                            rows={4}
                            placeholder="Enter screening or interview notes"
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Applications;
