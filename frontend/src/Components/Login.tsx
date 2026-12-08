import { useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Radio,
  Typography,
  message
} from "antd";
import { MailOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import api from "../Services/api";
import { loginSuccess } from "../Redux/authSlice";

const { Title, Text } = Typography;

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState("OTP");

  const handleMethodChange = (value: string) => {
    setMethod(value);
    form.resetFields(["Code"]);
  };

  const handleLogin = async (values: any) => {
    setLoading(true);

    try {
      const response = await api.post("/Auth/Login", {
        Email: values.Email,
        Password: values.Password,
        ...(method === "OTP"
          ? { OTP: values.Code }
          : { Code: values.Code })
      });

      const token = response.data.token || response.data.Token;

      if (!token) {
        message.error("Token was not received from server.");
        return;
      }

      dispatch(
        loginSuccess({
          token,
          name: response.data.name || response.data.Name || "Unavailable",
          email: response.data.email || response.data.Email || values.Email
        })
      );

      message.success("Login successful!");
      navigate("/dashboard");
    } catch (error: any) {
      message.error(
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.response?.data ||
        "Login failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#f0f5ff",
        justifyContent: "center",
        alignItems: "center",
        padding: 20
      }}
    >
      <Card style={{ width: 400, maxWidth: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <Title level={2} style={{ color: "#1677ff" }}>
            Secure Login
          </Title>

          <Text type="secondary">
            Sign in securely to your account
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleLogin}
        >
          <Form.Item
            label="Email"
            name="Email"
            rules={[
              {
                required: true,
                message: "Please enter your email"
              },
              {
                type: "email",
                message: "Enter a valid email"
              }
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="Enter your email"
              size="large"
            />
          </Form.Item>

          <Form.Item label="Choose verification method">
            <Radio.Group
              value={method}
              onChange={(e) => handleMethodChange(e.target.value)}
            >
              <Radio value="OTP">OTP</Radio>
              <Radio value="RecoveryCode">Recovery Code</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            label="Password"
            name="Password"
            rules={[
              {
                required: true,
                message: "Please enter your password !"
              }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter your password"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label={method === "OTP" ? "Authenticator OTP" : "Recovery Code"}
            name="Code"
            rules={[
              {
                required: true,
                message: "Please enter your verification code"
              },
              ...(method === "OTP"
                ? [{ len: 6, message: "OTP must contain 6 digits" }]
                : [])
            ]}
          >
            <Input
              placeholder={
                method === "OTP"
                  ? "Enter your 6-digit OTP"
                  : "Enter your recovery code"
              }
              maxLength={method === "OTP" ? 6 : undefined}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            size="large"
          >
            Login
          </Button>
        </Form>

        <div style={{ textAlign: "center", marginTop: 20 }}>
          <Text>Don't have an account? </Text>

          <Button
            type="link"
            onClick={() => navigate("/register")}
          >
            Register
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default Login;