
import { useState } from "react";
import {
  Button,
  Form,
  Input,
  Steps,
  Typography,
  QRCode,
  message
} from "antd";
import {
  registerUser,
  verifySetup
} from "../Services/authService";
import { useNavigate, Link } from "react-router-dom";

const { Title, Text } = Typography;

function Register() {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [provisioningUrl, setProvisioningUrl] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);

  const navigate = useNavigate();

  const handleRegister = async (values: any) => {
    try {
      setLoading(true);

      const response = await registerUser({
        Name: values.Name,
        Email: values.Email,
        Password: values.Password
      });

      setEmail(values.Email);
      setSetupKey(response.setupKey || response.SetupKey);
      setProvisioningUrl(
        response.provisioningUrl || response.ProvisioningUrl
      );

      setCurrentStep(1);
      message.success("Registration successful! Scan the QR code.");
    } catch (error: any) {
      const errorMessage =
        typeof error.response?.data === "string"
          ? error.response.data
          : error.response?.data?.message ||
            error.response?.data?.title ||
            "Registration failed.";

      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (values: any) => {
    try {
      setLoading(true);

      const verifyResponse = await verifySetup({
        Email: email,
        Otp: values.Otp
      });

      const codes =
        verifyResponse.recoveryCodes ||
        verifyResponse.RecoveryCodes ||
        [];

      setRecoveryCodes(codes);

      setCurrentStep(2);
      message.success("Authenticator setup completed! Please log in.");
    } catch (error: any) {
      const errorMessage =
        typeof error.response?.data === "string"
          ? error.response.data
          : error.response?.data?.message ||
            "Invalid authenticator code.";

      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const copyRecoveryCodes = () => {
    navigator.clipboard.writeText(recoveryCodes.join("\n"));
    message.success("Recovery codes copied!");
  };

  const downloadRecoveryCodes = () => {
    const content = recoveryCodes.join("\n");

    const blob = new Blob([content], {
      type: "text/plain"
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "recovery-codes.txt";
    link.click();

    window.URL.revokeObjectURL(url);
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden"
      }}
    >
      <div
        style={{
          width: "420px",
          maxWidth: "92vw",
          padding: "16px 22px",
          boxSizing: "border-box",
          borderRadius: "12px",
          background: "#ffffff",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.12)",
          overflow: "hidden"
        }}
      >
        <div
          style={{
            textAlign: "center",
            marginBottom: "12px"
          }}
        >
          <Title level={3}>Secure Login</Title>
          <Text type="secondary">
            Create your account securely
          </Text>
        </div>

        <Steps
          size="small"
          current={currentStep}
          items={[
            { title: "Register" },
            { title: "Verify" },
            { title: "Finish" }
          ]}
        />

        {currentStep === 0 && (
          <Form
            layout="vertical"
            onFinish={handleRegister}
            style={{
              width: "100%",
              marginTop: "18px"
            }}
          >
            <Title level={5}>Create Account</Title>

            <Form.Item
              label="Full Name"
              name="Name"
              rules={[
                {
                  required: true,
                  message: "Please enter your name"
                }
              ]}
            >
              <Input placeholder="Enter your name" />
            </Form.Item>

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
              <Input placeholder="Enter your email" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="Password"
              rules={[
                {
                  required: true,
                  message: "Please enter your password"
                },
                {
                  min: 8,
                  message: "Password must be at least 8 characters"
                }
              ]}
            >
              <Input.Password placeholder="Create a password" />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
            >
              Register
            </Button>

            <div
              style={{
                textAlign: "center",
                marginTop: "12px"
              }}
            >
              Already have an account? <Link to="/login">Login</Link>
            </div>
          </Form>
        )}

        {currentStep === 1 && (
          <div
            style={{
              marginTop: "12px",
              textAlign: "center"
            }}
          >
            <Title level={5}>Set Up Authenticator</Title>

            <Text type="secondary">
              Scan this QR code using Google Authenticator or another
              authenticator app.
            </Text>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                margin: "6px 0"
              }}
            >
              {provisioningUrl && (
                <QRCode value={provisioningUrl} size={130} />
              )}
            </div>

            <Text strong>Manual Setup Key</Text>

            <div
              style={{
                margin: "5px 0 10px",
                wordBreak: "break-all"
              }}
            >
              <Text>{setupKey}</Text>
            </div>

            <Form
              layout="vertical"
              onFinish={handleVerify}
              style={{
                width: "100%",
                marginTop: "8px"
              }}
            >
              <Form.Item
                label="Authenticator OTP"
                name="Otp"
                style={{ marginBottom: "12px" }}
                rules={[
                  {
                    required: true,
                    message: "Please enter the OTP"
                  },
                  {
                    len: 6,
                    message: "OTP must contain 6 digits"
                  }
                ]}
              >
                <Input
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
              >
                Verify OTP
              </Button>
            </Form>
          </div>
        )}

        {currentStep === 2 && (
          <div
            style={{
              marginTop: "12px",
              textAlign: "center"
            }}
          >
            <Title level={5}>Registration Completed!</Title>

            <Text type="secondary">
              Save your recovery codes somewhere safe. Then log in using your
              password and either an authenticator code or a recovery code.
            </Text>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "6px",
                margin: "12px 0",
                padding: "10px",
                background: "#f5f5f5",
                borderRadius: "8px"
              }}
            >
              {recoveryCodes.length > 0 ? (
                recoveryCodes.map((code, index) => (
                  <div key={index}>
                    <Text strong>{code}</Text>
                  </div>
                ))
              ) : (
                <Text>No recovery codes were returned.</Text>
              )}
            </div>

            <Form style={{ width: "100%" }}>
              <Form.Item style={{ marginBottom: "8px" }}>
                <Button block onClick={copyRecoveryCodes}>
                  Copy Recovery Codes
                </Button>
              </Form.Item>

              <Form.Item style={{ marginBottom: "8px" }}>
                <Button block onClick={downloadRecoveryCodes}>
                  Download Recovery Codes
                </Button>
              </Form.Item>

              <Button
                type="primary"
                block
                onClick={() => navigate("/login")}
              >
                Go to Login
              </Button>
            </Form>
          </div>
        )}
      </div>
    </div>
  );
}

export default Register;
