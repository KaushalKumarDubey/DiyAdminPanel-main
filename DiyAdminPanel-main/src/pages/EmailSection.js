import React, { useState } from "react";
import { Form, Input, Button, Select, Spin, message, Modal } from "antd";
import useStore from "../store/useStore";
import { emailListAPI, sendBulkEmail } from "../api/common";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import '../components/css/email.css';

const { Option } = Select;

const EmailSection = () => {
  const [form] = Form.useForm();
  const [check, setCheck] = useState("1");
  const [emailList, setEmailList] = useState([]);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [sending, setSending] = useState(false);
  const [showEmails, setShowEmails] = useState(false);
  const [manualEmailsEnabled, setManualEmailsEnabled] = useState(false);
  const [getEmailBtn, setGetEmailBtn] = useState(false);
  const [manualEmails, setManualEmails] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const authToken = useStore((state) => state.authToken);

  // Fetch emails by order type
  const fetchEmails = async () => {
    setLoadingEmails(true);
    try {
      const res = await emailListAPI(authToken, check);
      if (res?.data) {
        setEmailList(res.data);
        setShowEmails(true);
       toast.success("Emails fetched successfully");
      } else {
        setEmailList([]);
        setShowEmails(false);
        toast.error("No emails found");
      }
    } catch (err) {
      setEmailList([]);
      setShowEmails(false);
      toast.error("Failed to fetch emails");
    } finally {
      setLoadingEmails(false);
    }
  };

  // Send bulk email
  const sendEmailHandler = async (values) => {
    setSending(true);
    try {
      let emailsToSend = emailList;
      if (manualEmailsEnabled && manualEmails.trim()) {
        emailsToSend = manualEmails
          .split(/[\s,;]+/)
          .map((e) => e.trim())
          .filter((e) => e);
      }
      const payload = {
        emailList: emailsToSend,
        subject: values.subject,
        html: htmlContent,
        // text: values.text,
      };
      const res = await sendBulkEmail(authToken, payload);
      if (res?.statusCode === 200) {
        toast.success("Bulk email sent successfully");
        form.resetFields();
        setManualEmails("");
        setHtmlContent("");
      } else {
        toast.error(res?.message || "Failed to send bulk email");
      }
    } catch (err) {
      toast.error("Error sending bulk email");
    } finally {
      setSending(false);
    }
  };

  const manualEmailEnabledHandler=(e)=>{
    setManualEmailsEnabled(e.target.checked)
    setGetEmailBtn(!getEmailBtn)
  }

  return (
    <div style={{ margin: "0 auto", padding:"16px 20px" }}>
      <h2>Bulk Email Sender</h2>
      <div style={{ width: "100%" }}>
        <Form layout="inline" style={{ marginBottom: 24 }}>
          <Form.Item label="Get the Email List">
            <Select value={check} onChange={setCheck} style={{ width: "45vh" }}>
              <Option value="1">Person with 1 order</Option>
              <Option value="2">Person with more than 1 order</Option>
              <Option value="3">Person with Custom Itinerary Order</Option>
              <Option value="4">All orders</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              onClick={fetchEmails}
              loading={loadingEmails}
              disabled={getEmailBtn}
            >
              Get Emails
            </Button>
          </Form.Item>
        </Form>
      </div>
      {showEmails && !manualEmailsEnabled && (
        <div style={{ marginBottom: 24 }}>
          <h4>Email List ({emailList.length}):</h4>
          <div
            style={{
              maxHeight: 120,
              overflowY: "auto",
              background: "#fafafa",
              padding: 8,
              border: "1px solid #eee",
            }}
          >
            {emailList.length > 0 ? (
              emailList.map((email, idx) => <div key={idx}>{email}</div>)
            ) : (
              <span>No emails found.</span>
            )}
          </div>
        </div>
      )}
      <Form
        form={form}
        layout="vertical"
        onFinish={sendEmailHandler}
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 8,
          boxShadow: "0 2px 8px #f0f1f2",
        }}
      >
        <Form.Item>
            <div className="flex-center">
          <label className="f-20 label">
            <input
              type="checkbox"
              checked={manualEmailsEnabled}
              onChange={(e) => manualEmailEnabledHandler(e)}
              className="check"
            />
            Enter Emails manually
          </label>
          </div>
        </Form.Item>
        {manualEmailsEnabled && (
          <Form.Item
            label="Manually enter the email IDs(comma, space, or semicolon separated)"
            required
          >
            <Input.TextArea
              rows={2}
              value={manualEmails}
              onChange={(e) => setManualEmails(e.target.value)}
              placeholder="Enter one or more email addresses"
            />
          </Form.Item>
        )}
        <Form.Item
          label="Subject"
          name="subject"
          rules={[{ required: true, message: "Please enter subject" }]}
        >
          <Input placeholder="Enter email subject" />
        </Form.Item>
        <Form.Item
          label="Body Content"
          name="html"
          rules={[{ required: true, message: "Please enter Body content" }]}
        >
          <ReactQuill
            value={htmlContent}
            onChange={setHtmlContent}
            theme="snow"
            placeholder="Enter body content"
            style={{ background: "#fff" }}
          />
        </Form.Item>
        {/* <Form.Item
          label="Text Content"
          name="text"
          rules={[{ required: true, message: "Please enter text content" }]}
        >
          <Input.TextArea rows={2} placeholder="Enter plain text content" />
        </Form.Item> */}
        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={sending}
            disabled={
              manualEmailsEnabled
                ? manualEmails.trim().length === 0
                : emailList.length === 0
            }
          >
            Send Bulk Email
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default EmailSection;
