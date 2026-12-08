
import { Card, Typography } from "antd";

const { Title, Text } = Typography;

function DashboardHome() {
  return (
    <Card
      title="Dashboard"
      style={{
        borderRadius: 12,
        boxShadow: "0 5px 18px rgba(0, 0, 0, 0.08)"
      }}
    >
      <Title level={3}>
        Welcome!
      </Title>

      <Text type="secondary">
        You have successfully logged in to your account.
      </Text>

      <div style={{ marginTop: 20 }}>
        <Text>
          Your account is protected with two-factor authentication.
        </Text>
      </div>
    </Card>
  );
}

export default DashboardHome;
