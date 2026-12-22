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
    Upload,
    Space,
    message,
    Popconfirm
} from "antd";

import {
    UploadOutlined,
    EyeOutlined,
    DeleteOutlined,
    SearchOutlined
} from "@ant-design/icons";

import api from "../services/api";

const Documents = () => {
    const [documents, setDocuments] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [verifyOpen, setVerifyOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [uploadForm] = Form.useForm();
    const [verifyForm] = Form.useForm();

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const canDelete = ["Admin", "HR Manager"].includes(user.role);

    const loadData = async () => {
        setLoading(true);

        try {
            const [documentResponse, driverResponse] =
                await Promise.all([
                    api.get("/documents"),
                    api.get("/drivers")
                ]);

            setDocuments(documentResponse.data);
            setDrivers(driverResponse.data);
        } catch (error) {
            message.error(
                error.response?.data?.message ||
                "Failed to load documents."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleUpload = async (values) => {
        const file = values.file?.[0]?.originFileObj;

        if (!file) {
            message.error("Please select a document.");
            return;
        }

        const formData = new FormData();

        formData.append("driver", values.driver);
        formData.append("documentType", values.documentType);
        formData.append("file", file);

        try {
            await api.post("/documents", formData);

            message.success("Document uploaded successfully.");

            setUploadOpen(false);
            uploadForm.resetFields();
            loadData();
        } catch (error) {
            message.error(
                error.response?.data?.message ||
                "Document upload failed."
            );
        }
    };

    const openVerification = (document) => {
        setSelectedDocument(document);

        verifyForm.setFieldsValue({
            verificationStatus: document.verificationStatus,
            remarks: document.remarks
        });

        setVerifyOpen(true);
    };

    const handleVerification = async (values) => {
        try {
            await api.put(
                `/documents/${selectedDocument._id}`,
                values
            );

            message.success("Document verification updated.");

            setVerifyOpen(false);
            verifyForm.resetFields();
            setSelectedDocument(null);
            loadData();
        } catch (error) {
            message.error(
                error.response?.data?.message ||
                "Verification update failed."
            );
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/documents/${id}`);

            message.success("Document deleted successfully.");
            loadData();
        } catch (error) {
            message.error(
                error.response?.data?.message ||
                "Unable to delete document."
            );
        }
    };

    const filteredDocuments = documents.filter((document) => {
        const driverName = document.driver
            ? `${document.driver.firstName} ${document.driver.lastName}`
            : "";

        const search = searchText.toLowerCase();

        const matchesSearch =
            driverName.toLowerCase().includes(search) ||
            document.documentType.toLowerCase().includes(search) ||
            document.originalFileName?.toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === "All" ||
            document.verificationStatus === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const columns = [
        {
            title: "Driver",
            key: "driver",
            render: (_, record) =>
                record.driver
                    ? `${record.driver.firstName} ${record.driver.lastName}`
                    : "Driver unavailable"
        },
        {
            title: "Document Type",
            dataIndex: "documentType",
            key: "documentType"
        },
        {
            title: "File Name",
            dataIndex: "originalFileName",
            key: "fileName",
            render: (value) => value || "-"
        },
        {
            title: "Verification Status",
            dataIndex: "verificationStatus",
            key: "status",
            render: (status) => (
                <Tag
                    color={
                        status === "Verified"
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
            title: "Uploaded Date",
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
                        icon={<EyeOutlined />}
                        onClick={() =>
                            window.open(
                                record.fileUrl,
                                "_blank",
                                "noopener,noreferrer"
                            )
                        }
                    >
                        View
                    </Button>

                    <Button
                        type="primary"
                        ghost
                        onClick={() => openVerification(record)}
                    >
                        Verify
                    </Button>

                    {canDelete && (
                        <Popconfirm
                            title="Delete this document?"
                            onConfirm={() =>
                                handleDelete(record._id)
                            }
                        >
                            <Button
                                danger
                                icon={<DeleteOutlined />}
                            />
                        </Popconfirm>
                    )}
                </Space>
            )
        }
    ];

    const pending = documents.filter(
        document => document.verificationStatus === "Pending"
    ).length;

    const verified = documents.filter(
        document => document.verificationStatus === "Verified"
    ).length;

    const rejected = documents.filter(
        document => document.verificationStatus === "Rejected"
    ).length;

    return (
        <div>
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Total Documents"
                            value={documents.length}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Pending"
                            value={pending}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Verified"
                            value={verified}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Rejected"
                            value={rejected}
                        />
                    </Card>
                </Col>
            </Row>

            <Card
                title="Document Management"
                extra={
                    <Button
                        type="primary"
                        icon={<UploadOutlined />}
                        onClick={() => setUploadOpen(true)}
                    >
                        Upload Document
                    </Button>
                }
            >
                <Space wrap style={{ marginBottom: 16 }}>
                    <Input
                        placeholder="Search documents or drivers"
                        prefix={<SearchOutlined />}
                        value={searchText}
                        onChange={e =>
                            setSearchText(e.target.value)
                        }
                        allowClear
                        style={{ width: 280 }}
                    />

                    <Select
                        value={statusFilter}
                        onChange={setStatusFilter}
                        style={{ width: 170 }}
                        options={[
                            { value: "All", label: "All Statuses" },
                            { value: "Pending", label: "Pending" },
                            { value: "Verified", label: "Verified" },
                            { value: "Rejected", label: "Rejected" }
                        ]}
                    />
                </Space>

                <Table
                    rowKey="_id"
                    columns={columns}
                    dataSource={filteredDocuments}
                    loading={loading}
                    pagination={{ pageSize: 8 }}
                    scroll={{ x: 1100 }}
                />
            </Card>

            <Modal
                title="Upload Driver Document"
                open={uploadOpen}
                onCancel={() => {
                    setUploadOpen(false);
                    uploadForm.resetFields();
                }}
                onOk={() => uploadForm.submit()}
                okText="Upload"
                destroyOnHidden
            >
                <Form
                    form={uploadForm}
                    layout="vertical"
                    onFinish={handleUpload}
                >
                    <Form.Item
                        name="driver"
                        label="Select Driver"
                        rules={[
                            {
                                required: true,
                                message: "Please select a driver."
                            }
                        ]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            placeholder="Select driver"
                            options={drivers.map(driver => ({
                                value: driver._id,
                                label: `${driver.firstName} ${driver.lastName}`
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        name="documentType"
                        label="Document Type"
                        rules={[
                            {
                                required: true,
                                message: "Please select document type."
                            }
                        ]}
                    >
                        <Select
                            placeholder="Select document type"
                            options={[
                                "Driving License",
                                "Identity Proof",
                                "Address Proof",
                                "Experience Certificate",
                                "Medical Certificate"
                            ].map(type => ({
                                value: type,
                                label: type
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        name="file"
                        label="Upload File"
                        valuePropName="fileList"
                        getValueFromEvent={event =>
                            event?.fileList || []
                        }
                        rules={[
                            {
                                required: true,
                                message: "Please upload a file."
                            }
                        ]}
                    >
                        <Upload
                            beforeUpload={() => false}
                            maxCount={1}
                            accept=".pdf,.jpg,.jpeg,.png"
                        >
                            <Button icon={<UploadOutlined />}>
                                Select File
                            </Button>
                        </Upload>
                    </Form.Item>

                    <p style={{ color: "#888" }}>
                        Allowed formats: PDF, JPG, PNG. Maximum size: 5 MB.
                    </p>
                </Form>
            </Modal>

            <Modal
                title="Document Verification"
                open={verifyOpen}
                onCancel={() => {
                    setVerifyOpen(false);
                    verifyForm.resetFields();
                    setSelectedDocument(null);
                }}
                onOk={() => verifyForm.submit()}
                okText="Save Verification"
                destroyOnHidden
            >
                <Form
                    form={verifyForm}
                    layout="vertical"
                    onFinish={handleVerification}
                >
                    <Form.Item
                        name="verificationStatus"
                        label="Verification Status"
                        rules={[
                            {
                                required: true,
                                message: "Please select a status."
                            }
                        ]}
                    >
                        <Select
                            options={[
                                { value: "Pending", label: "Pending" },
                                { value: "Verified", label: "Verified" },
                                { value: "Rejected", label: "Rejected" }
                            ]}
                        />
                    </Form.Item>

                    <Form.Item
                        name="remarks"
                        label="Verification Remarks"
                    >
                        <Input.TextArea
                            rows={4}
                            placeholder="Enter verification remarks..."
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Documents;
