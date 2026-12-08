
import { useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Modal,
  message
} from "antd";
import {
  CopyOutlined,
  DownloadOutlined
} from "@ant-design/icons";
import api from "../../Services/api";

function RecoveryPage() {
  const [form] = Form.useForm();
  const [showModal, setShowModal] = useState(false);
  const [codes, setCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleRegenerate = async (values: {
    password: string;
    Otp: string;
  }) => {
    if (!values.password && !values.Otp) {
      message.error("Enter your password or OTP");
      return;
    }

    if (values.password && values.Otp) {
      message.error("Enter only one verification method");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post(
        "/Auth/RegenerateRecoveryCodes",
        {
          password: values.password || "",
          Otp: values.Otp || ""
        }
      );

      setCodes(response.data.recoveryCodes);
      form.resetFields();

      message.success("Recovery codes generated successfully");
    } catch (error: any) {
      message.error(
        error.response?.data?.message ||
        "Unable to generate recovery codes"
      );
    } finally {
      setLoading(false);
    }
  };

  const copyCodes = async () => {
    try {
      await navigator.clipboard.writeText(codes.join("\n"));
      message.success("Recovery codes copied successfully");
    } catch {
      message.error("Unable to copy recovery codes");
    }
  };

  const downloadCodes = () => {
    const fileContent = codes.join("\n");
    const file = new Blob([fileContent], {
      type: "text/plain"
    });

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Recovery-Codes.txt";
    link.click();

    URL.revokeObjectURL(url);
    message.success("Recovery codes downloaded");
  };

  const closeModal = () => {
    setShowModal(false);
    setCodes([]);
    form.resetFields();
  };

  return (
    <>
      <Card title="Recovery Codes">
        <p>
          Generate a new set of recovery codes for your account.
        </p>

        <Button
          type="primary"
          onClick={() => setShowModal(true)}
        >
          Regenerate Codes
        </Button>
      </Card>

      <Modal
        title={
          codes.length === 0
            ? "Regenerate Recovery Codes"
            : "Your New Recovery Codes"
        }
        open={showModal}
        onCancel={closeModal}
        footer={null}
        width={650}
      >
        {codes.length === 0 ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleRegenerate}
          >
            <p>
              Verify your account using either option below.
            </p>

            <Form.Item
              label="Password"
              name="password"
            >
              <Input.Password placeholder="Enter your password" />
            </Form.Item>

            <p>OR</p>

            <Form.Item
              label="Otp"
              name="Otp"
            >
              <Input placeholder="Enter your OTP" />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
            >
              Generate New Codes
            </Button>
          </Form>
        ) : (
          <>
            <p>
              Save these codes somewhere safe. Your old recovery
              codes will no longer work.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                gap: 12,
                margin: "20px 0"
              }}
            >
              {codes.map((code, index) => (
                <div
                  key={index}
                  style={{
                    padding: "12px 5px",
                    textAlign: "center",
                    background: "#f0f5ff",
                    border: "1px solid #d6e4ff",
                    borderRadius: 8,
                    fontWeight: 600,
                    wordBreak: "break-word"
                  }}
                >
                  {code}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                gap: 10,
                marginTop: 20
              }}
            >
              <Button
                icon={<CopyOutlined />}
                onClick={copyCodes}
                block
              >
                Copy All
              </Button>

              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={downloadCodes}
                block
              >
                Download
              </Button>
            </div>

            <Button
              block
              style={{ marginTop: 12 }}
              onClick={closeModal}
            >
              Close
            </Button>
          </>
        )}
      </Modal>
    </>
  );
}

export default RecoveryPage;
