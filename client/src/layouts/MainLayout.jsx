import React, { useState } from "react";
import {
    Layout,
    Menu,
    Avatar,
    Dropdown,
    Typography,
    Button,
    Grid
} from "antd";

import {
    DashboardOutlined,
    TeamOutlined,
    UserOutlined,
    FileTextOutlined,
    SolutionOutlined,
    BarChartOutlined,
    SettingOutlined,
    LogoutOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    FileSearchOutlined,
    CarOutlined
} from "@ant-design/icons";

import {
    useNavigate,
    useLocation,
    Outlet
} from "react-router-dom";

import "./MainLayout.css";

const { Header, Sider, Content } = Layout;
const { useBreakpoint } = Grid;

const MainLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const screens = useBreakpoint();

    const [collapsed, setCollapsed] = useState(false);

    let user = {};

    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        user = {};
    }

    const menuItems = [
        {
            key: "/dashboard",
            icon: <DashboardOutlined />,
            label: "Dashboard"
        },
        {
            key: "/jobs",
            icon: <SolutionOutlined />,
            label: "Job Management"
        },
        {
            key: "/candidates",
            icon: <TeamOutlined />,
            label: "Candidates"
        },
        {
            key: "/drivers",
            icon: <UserOutlined />,
            label: "Drivers"
        },
        {
            key: "/applications",
            icon: <FileSearchOutlined />,
            label: "Applications"
        },
        {
            key: "/onboarding",
            icon: <CarOutlined />,
            label: "Driver Onboarding"
        },
        {
            key: "/documents",
            icon: <FileTextOutlined />,
            label: "Documents"
        },
        {
            key: "/reports",
            icon: <BarChartOutlined />,
            label: "Reports & Analytics"
        },
        {
            key: "/users",
            icon: <SettingOutlined />,
            label: "User Management"
        }
    ];

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/", { replace: true });
    };

    const dropdownItems = [
        {
            key: "logout",
            icon: <LogoutOutlined />,
            label: "Logout",
            onClick: handleLogout
        }
    ];

    const handleMenuClick = ({ key }) => {
        navigate(key);

        if (!screens.lg) {
            setCollapsed(true);
        }
    };

    return (
        <Layout className="main-layout">

            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                width={250}
                collapsedWidth={screens.lg ? 80 : 0}
                breakpoint="lg"
                onCollapse={(value) => setCollapsed(value)}
                className="sidebar"
            >
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">HR</div>

                    {!collapsed && (
                        <span className="sidebar-logo-text">
                            HRMS Portal
                        </span>
                    )}
                </div>

                <div className="sidebar-section-label">
                    {!collapsed && "MAIN MENU"}
                </div>

                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={handleMenuClick}
                    className="sidebar-menu"
                />

                {!collapsed && (
                    <div className="sidebar-footer">
                        Driver Recruitment System
                        <span>HRMS Portal</span>
                    </div>
                )}
            </Sider>

            <Layout className="main-content-layout">

                <Header className="dashboard-header">

                    <div className="header-left">
                        <Button
                            type="text"
                            className="sidebar-toggle"
                            icon={
                                collapsed
                                    ? <MenuUnfoldOutlined />
                                    : <MenuFoldOutlined />
                            }
                            onClick={() => setCollapsed(!collapsed)}
                        />

                        <div className="header-title">
                            <Typography.Title level={5}>
                                Driver Recruitment Management
                            </Typography.Title>

                            <span>
                                HRMS Administration Portal
                            </span>
                        </div>
                    </div>

                    <div className="header-user">
                        <Dropdown
                            menu={{ items: dropdownItems }}
                            placement="bottomRight"
                            trigger={["click"]}
                        >
                            <div className="user-profile">
                                <Avatar
                                    size={40}
                                    icon={<UserOutlined />}
                                />

                                <div className="user-details">
                                    <strong>
                                        {user.name || "Roshan Shaik"}
                                    </strong>

                                    <span>
                                        {user.role || "Admin"}
                                    </span>
                                </div>
                            </div>
                        </Dropdown>
                    </div>

                </Header>

                <Content className="dashboard-content">
                    <div className="page-container">
                        <Outlet />
                    </div>
                </Content>

            </Layout>
        </Layout>
    );
};

export default MainLayout;
