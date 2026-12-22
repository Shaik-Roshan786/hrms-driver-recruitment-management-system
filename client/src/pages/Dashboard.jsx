import React, { useEffect, useState } from "react";
import {
    Row,
    Col,
    Card,
    Statistic,
    Typography,
    Spin,
    Alert
} from "antd";
import {
    TeamOutlined,
    SolutionOutlined,
    FileSearchOutlined,
    CheckCircleOutlined,
    FileTextOutlined,
    CarOutlined,
    ClockCircleOutlined
} from "@ant-design/icons";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";
import api from "../services/api";

const { Title, Text } = Typography;

const COLORS = ["#1677ff", "#13c2c2", "#faad14", "#52c41a", "#ff4d4f", "#722ed1"];

function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const response = await api.get("/dashboard");
            setData(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard statistics."
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <Spin size="large" />;
    }

    if (error) {
        return <Alert type="error" message={error} showIcon />;
    }

    const stats = data?.stats || {};

    const statCards = [
        {
            title: "Total Drivers",
            value: stats.totalDrivers,
            icon: <TeamOutlined />,
            color: "#1677ff"
        },
        {
            title: "Total Job Openings",
            value: stats.openJobs,
            icon: <SolutionOutlined />,
            color: "#13c2c2"
        },
        {
            title: "Total Applications",
            value: stats.totalApplications,
            icon: <FileSearchOutlined />,
            color: "#722ed1"
        },
        {
            title: "Shortlisted Candidates",
            value: stats.shortlistedCandidates,
            icon: <CheckCircleOutlined />,
            color: "#52c41a"
        },
        {
            title: "Selected Candidates",
            value: stats.selectedCandidates,
            icon: <CarOutlined />,
            color: "#fa8c16"
        },
        {
            title: "Pending Documents",
            value: stats.pendingDocuments,
            icon: <FileTextOutlined />,
            color: "#eb2f96"
        },
        {
            title: "All Job Records",
            value: stats.totalJobs,
            icon: <ClockCircleOutlined />,
            color: "#faad14"
        }
    ];

    const applicationData = data?.applicationStatus || [];
    const driverData = data?.driverStatus || [];

    return (
        <div>
            <Title level={2}>Dashboard</Title>
            <Text type="secondary">
                Driver Recruitment Management Overview
            </Text>

            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                {statCards.map((item, index) => (
                    <Col xs={24} sm={12} lg={8} xl={6} key={index}>
                        <Card>
                            <Statistic
                                title={item.title}
                                value={item.value || 0}
                                prefix={React.cloneElement(item.icon, {
                                    style: { color: item.color }
                                })}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                <Col xs={24} lg={12}>
                    <Card title="Application Status Overview">
                        <div style={{ width: "100%", height: 320 }}>
                            <ResponsiveContainer>
                                <BarChart data={applicationData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Bar
                                        dataKey="count"
                                        fill="#1677ff"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} lg={12}>
                    <Card title="Driver Status Overview">
                        <div style={{ width: "100%", height: 320 }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={driverData}
                                        dataKey="count"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label
                                    >
                                        {driverData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={COLORS[index % COLORS.length]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}

export default Dashboard;
