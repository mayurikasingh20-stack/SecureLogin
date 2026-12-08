
import { Card, Typography, Descriptions } from "antd";
import { UserOutlined, MailOutlined } from "@ant-design/icons";
import { useSelector } from "react-redux";

const { Title, Text } = Typography;

function ProfilePage() {
  const name = useSelector((state: any) => state.auth.name) || "Unavailable";
  const email = useSelector((state: any) => state.auth.email) || "Unavailable";

  return (
    <Card
      style={{
        borderRadius: 12,
        boxShadow: "0 5px 18px rgba(0,0,0,0.08)"
      }}
    >
      <div style={{ marginBottom: 25 }}>
        <Title level={3}>My Profile</Title>
        <Text type="secondary">
          View your account information
        </Text>
      </div>

      <Descriptions bordered column={1}>
        <Descriptions.Item
          label={
            <>
              <UserOutlined /> Name
            </>
          }
        >
          {name}
        </Descriptions.Item>

        <Descriptions.Item
          label={
            <>
              <MailOutlined /> Email
            </>
          }
        >
          {email}
        </Descriptions.Item>

        <Descriptions.Item label="Account Security">
          Two-Factor Authentication
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}

export default ProfilePage;
