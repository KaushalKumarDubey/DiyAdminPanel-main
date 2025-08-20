import React, { useState } from "react";
import { Button,  Form, Input, InputNumber, Spin } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { paymentRefundAPI } from "../api/common";
import useStore from "../store/useStore";
import { toast } from "react-toastify";

const Refunds = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const authToken = useStore((state) => state.authToken);

  const handleReset = () => {
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      const refundPayload = {
        order_id: values.order_id,
        amount: values.amount,
        reason: values.reason,
      };

      const res = await paymentRefundAPI(authToken, refundPayload);
      if (res?.statusCode === 200) {
        toast.success(res?.message);
        form.resetFields();
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      toast.error("An error occurred while refund process");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <h2>REFUND</h2>
      </div>
      <Spin spinning={loading}>
        <Form form={form} layout="horizontal">
          <Form.Item
            className="label-size"
            name="order_id"
            label="Order ID"
            rules={[{ required: true, message: "Enter the order ID" }]}
          >
            <Input placeholder="Enter the order ID" />
          </Form.Item>
          <Form.Item
            name="amount"
            label="Amount"
            rules={[
              {
                required: true,
                message: "Enter the refund amount",
              },
            ]}
          >
            <InputNumber
              min={0}
              placeholder="Enter the refund amount"
              className="w-100"
            />
          </Form.Item>
          <Form.Item
            name="reason"
            label="Reason"
            rules={[
              {
                required: true,
                message: "Enter the reason",
              },
            ]}
          >
            <Input placeholder="Enter the reason" className="w-100" />
          </Form.Item>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              marginTop: "20px",
              gap: "20px",
            }}
          >
            <Button onClick={handleReset}>
              Reset
              <DeleteOutlined />
            </Button>
            <Button type="primary" onClick={handleSubmit}>
              Submit
            </Button>
          </div>
        </Form>
      </Spin>
    </>
  );
};

export default Refunds;
