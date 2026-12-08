
import { useState } from "react";
import { Layout, Menu, Button, Modal, message } from "antd";
import {
  DashboardOutlined,
  UserOutlined,
  KeyOutlined
} from "@ant-design/icons";
import { Outlet, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../Redux/authSlice";
import { logoutUser } from "../Services/authService";

const { Header, Sider, Content } = Layout;

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [showLogout, setShowLogout] = useState(false);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // Continue logging out if the token has expired.
    }

    dispatch(logout());
    setShowLogout(false);

    message.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        style={{
          boxShadow: "2px 0 10px rgba(0, 0, 0, 0.12)"
        }}
      >
        <h2
          style={{
            color: "white",
            textAlign: "center",
            padding: "20px 0"
          }}
        >
          Secure Login
        </h2>

        <Menu
          theme="dark"
          onClick={({ key }) => navigate(key)}
          items={[
            {
              key: "/dashboard",
              icon: <DashboardOutlined />,
              label: "Dashboard"
            },
            {
              key: "/dashboard/profile",
              icon: <UserOutlined />,
              label: "My Profile"
            },
            {
              key: "/dashboard/recovery-codes",
              icon: <KeyOutlined />,
              label: "Recovery Codes"
            }
          ]}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "white",
            textAlign: "right",
            boxShadow: "0 2px 10px rgba(0, 0, 0, 0.08)",
            padding: "0 24px"
          }}
        >
          <Button danger onClick={() => setShowLogout(true)}>
            Logout
          </Button>
        </Header>

        <Content
          style={{
            margin: 24,
            padding: 24,
            background: "#f5f7fa",
            borderRadius: 10
          }}
        >
          <Outlet />
        </Content>
      </Layout>

      <Modal
        title="Logout"
        open={showLogout}
        onOk={handleLogout}
        onCancel={() => setShowLogout(false)}
      >
        Are you sure you want to logout?
      </Modal>
    </Layout>
  );
}

export default Dashboard;
