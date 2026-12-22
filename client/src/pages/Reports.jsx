import React, { useEffect, useState } from "react";
import {
    Card,
    Row,
    Col,
    Statistic,
    Typography,
    Table,
    Button,
    Spin,
    Alert,
    Space,
    message
} from "antd";
import {
    DownloadOutlined,
    TeamOutlined,
    FileSearchOutlined,
    FileTextOutlined,
    SolutionOutlined,
    ReloadOutlined
} from "@ant-design/icons";
import api from "../services/api";

const { Title, Text } = Typography;

function Reports() {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReport = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/reports");
            setReport(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load recruitment report."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    const exportCSV = () => {
        if (!report) return;

        const summary = report.summary || {};

        const rows = [
            ["HRMS Driver Recruitment Report"],
            ["Generated At", new Date(report.generatedAt).toLocaleString()],
            [],
            ["Recruitment Summary"],
            ["Metric", "Count"],
            ...Object.entries(summary),
            [],
            ["Application Status"],
            ["Status", "Count"],
            ...(report.applicationStatuses || []).map(item => [
                item.status,
                item.count
            ]),
            [],
            ["Driver Status"],
            ["Status", "Count"],
            ...(report.driverStatuses || []).map(item => [
                item.status,
                item.count
            ])
        ];

        const csvContent = rows
            .map(row =>
                row.map(value => {
                    const safeValue = String(value ?? "").replace(/"/g, '""');
                    return `"${safeValue}"`;
                }).join(",")
            )
            .join("\n");

        const blob = new Blob(["\uFEFF" + csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "HRMS-Recruitment-Report.csv";
        link.click();

        URL.revokeObjectURL(url);
        message.success("Report exported successfully");
    };

    if (loading) {
        return <Spin size="large" />;
    }

    if (error) {
        return (
            <Alert
                type="error"
                showIcon
                message={error}
                action={
                    <Button onClick={fetchReport}>Retry</Button>
                }
            />
        );
    }

    const summary = report?.summary || {};

    const cards = [
        {
            title: "Total Drivers",
            value: summary.totalDrivers,
            icon: <TeamOutlined />,
            color: "#1677ff"
        },
        {
            title: "Total Jobs",
            value: summary.totalJobs,
            icon: <SolutionOutlined />,
            color: "#13c2c2"
        },
        {
            title: "Open Jobs",
            value: summary.openJobs,
            icon: <FileSearchOutlined />,
            color: "#722ed1"
        },
        {
            title: "Applications",
            value: summary.totalApplications,
            icon: <TeamOutlined />,
            color: "#52c41a"
        },
        {
            title: "Total Documents",
            value: summary.totalDocuments,
            icon: <FileTextOutlined />,
            color: "#fa8c16"
        },
        {
            title: "Verified Documents",
            value: summary.verifiedDocuments,
            icon: <FileTextOutlined />,
            color: "#389e0d"
        },
        {
            title: "Pending Documents",
            value: summary.pendingDocuments,
            icon: <FileTextOutlined />,
            color: "#d48806"
        },
        {
            title: "Rejected Documents",
            value: summary.rejectedDocuments,
            icon: <FileTextOutlined />,
            color: "#cf1322"
        }
    ];

    const applicationColumns = [
        {
            title: "Application Status",
            dataIndex: "status",
            key: "status"
        },
        {
            title: "Total Candidates",
            dataIndex: "count",
            key: "count"
        }
    ];

    const driverColumns = [
        {
            title: "Driver Status",
            dataIndex: "status",
            key: "status"
        },
        {
            title: "Total Drivers",
            dataIndex: "count",
            key: "count"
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
                    <Title level={2}>Reports & Analytics</Title>
                    <Text type="secondary">
                        Recruitment performance and document verification reports
                    </Text>
                </Col>

                <Col>
                    <Space>
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={fetchReport}
                        >
                            Refresh
                        </Button>

                        <Button
                            type="primary"
                            icon={<DownloadOutlined />}
                            onClick={exportCSV}
                        >
                            Export CSV
                        </Button>
                    </Space>
                </Col>
            </Row>

            <Row gutter={[16, 16]}>
                {cards.map((card, index) => (
                    <Col xs={24} sm={12} lg={6} key={index}>
                        <Card>
                            <Statistic
                                title={card.title}
                                value={card.value || 0}
                                prefix={React.cloneElement(card.icon, {
                                    style: { color: card.color }
                                })}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                <Col xs={24} lg={12}>
                    <Card title="Application Status Report">
                        <Table
                            columns={applicationColumns}
                            dataSource={report?.applicationStatuses || []}
                            rowKey="status"
                            pagination={false}
                        />
                    </Card>
                </Col>

                <Col xs={24} lg={12}>
                    <Card title="Driver Status Report">
                        <Table
                            columns={driverColumns}
                            dataSource={report?.driverStatuses || []}
                            rowKey="status"
                            pagination={false}
                        />
                    </Card>
                </Col>
            </Row>

            <Text
                type="secondary"
                style={{ display: "block", marginTop: 20 }}
            >
                Report generated:{" "}
                {new Date(report.generatedAt).toLocaleString()}
            </Text>
        </div>
    );
}

export default Reports;
