import React, { useEffect, useState } from "react";
import {
    Table,
    Button,
    Modal,
    Form,
    Input,
    InputNumber,
    Select,
    Space,
    Tag,
    Popconfirm,
    message,
    Typography
} from "antd";

import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined
} from "@ant-design/icons";

import api from "../services/api";

const { TextArea } = Input;

const Jobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingJob, setEditingJob] = useState(null);
    const [form] = Form.useForm();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const canManage = ["Admin", "HR Manager"].includes(user.role);

    // Fetch jobs
    const fetchJobs = async () => {
        try {
            setLoading(true);

            const response = await api.get("/jobs");
            setJobs(response.data);

        } catch (error) {
            message.error("Failed to load jobs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    // Open create modal
    const openCreateModal = () => {
        setEditingJob(null);
        form.resetFields();
        form.setFieldsValue({
            vacancies: 1,
            status: "Open",
            requirements: []
        });
        setModalOpen(true);
    };

    // Open edit modal
    const openEditModal = (job) => {
        setEditingJob(job);

        form.setFieldsValue({
            ...job,
            requirements: job.requirements || []
        });

        setModalOpen(true);
    };

    // Save job
    const handleSubmit = async (values) => {
        try {
            const payload = {
                ...values,
                requirements: values.requirements || []
            };

            if (editingJob) {
                await api.put(`/jobs/${editingJob._id}`, payload);
                message.success("Job updated successfully");
            } else {
                await api.post("/jobs", payload);
                message.success("Job created successfully");
            }

            setModalOpen(false);
            form.resetFields();
            fetchJobs();

        } catch (error) {
            message.error(
                error.response?.data?.message || "Unable to save job"
            );
        }
    };

    // Delete job
    const handleDelete = async (id) => {
        try {
            await api.delete(`/jobs/${id}`);

            message.success("Job deleted successfully");
            fetchJobs();

        } catch (error) {
            message.error(
                error.response?.data?.message || "Unable to delete job"
            );
        }
    };

    const columns = [
        {
            title: "Job Title",
            dataIndex: "title",
            key: "title"
        },
        {
            title: "Location",
            dataIndex: "location",
            key: "location"
        },
        {
            title: "Salary",
            dataIndex: "salary",
            key: "salary",
            render: (salary) =>
                salary ? `₹${salary.toLocaleString("en-IN")}` : "-"
        },
        {
            title: "Vacancies",
            dataIndex: "vacancies",
            key: "vacancies"
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (status) => (
                <Tag color={status === "Open" ? "success" : "default"}>
                    {status}
                </Tag>
            )
        },
        ...(canManage ? [{
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />

                    <Popconfirm
                        title="Delete this job?"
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
        }] : [])
    ];

    return (
        <div>
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24
            }}>
                <div>
                    <Typography.Title level={3}>
                        Job Management
                    </Typography.Title>

                    <Typography.Text type="secondary">
                        Manage driver recruitment vacancies.
                    </Typography.Text>
                </div>

                {canManage && (
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openCreateModal}
                    >
                        Add New Job
                    </Button>
                )}
            </div>

            <Table
                columns={columns}
                dataSource={jobs}
                rowKey="_id"
                loading={loading}
                pagination={{ pageSize: 8 }}
                scroll={{ x: 800 }}
            />

            <Modal
                title={editingJob ? "Edit Job" : "Create New Job"}
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                }}
                onOk={() => form.submit()}
                okText={editingJob ? "Update Job" : "Create Job"}
                width={650}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        label="Job Title"
                        name="title"
                        rules={[{ required: true }]}
                    >
                        <Input placeholder="Heavy Vehicle Driver" />
                    </Form.Item>

                    <Form.Item
                        label="Location"
                        name="location"
                        rules={[{ required: true }]}
                    >
                        <Input placeholder="Hyderabad" />
                    </Form.Item>

                    <Form.Item
                        label="Job Description"
                        name="description"
                        rules={[{ required: true }]}
                    >
                        <TextArea rows={3} />
                    </Form.Item>

                    <Form.Item
                        label="Requirements"
                        name="requirements"
                    >
                        <Select
                            mode="tags"
                            placeholder="Add job requirements"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Monthly Salary (₹)"
                        name="salary"
                        rules={[{ required: true }]}
                    >
                        <InputNumber
                            min={0}
                            style={{ width: "100%" }}
                        />
                    </Form.Item>

                    <Form.Item
                        label="Number of Vacancies"
                        name="vacancies"
                        rules={[{ required: true }]}
                    >
                        <InputNumber
                            min={1}
                            style={{ width: "100%" }}
                        />
                    </Form.Item>

                    <Form.Item
                        label="Status"
                        name="status"
                    >
                        <Select
                            options={[
                                { label: "Open", value: "Open" },
                                { label: "Closed", value: "Closed" }
                            ]}
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Jobs;
