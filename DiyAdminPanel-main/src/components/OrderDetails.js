import React from "react";
import { Descriptions, Spin, Tag } from "antd";
import "./css/order.css";

const OrderDetails = ({ orderData }) => {
  if (!orderData) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const formatAmount = (amount) => {
    if (amount === undefined || amount === null) return "-";
    return `₹${Number(amount).toFixed(2)}`;
  };

  return (
    <Spin spinning={false}>
      <Descriptions title="Order Information" bordered column={2}>
        <Descriptions.Item label="Order ID">
          {orderData.order_id || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="User ID">
          {orderData.user_id || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="Status">
          <Tag
            color={
              orderData.status === "SUCCESS"
                ? "green"
                : orderData.status === "PENDING"
                ? "orange"
                : orderData.status === "PAYMENT_INITIATED"
                ? "blue"
                : orderData.status === "CANCELLED" ||
                  orderData.status === "FAILED"
                ? "red"
                : "default"
            }
          >
            {orderData.status || "-"}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Created At">
          {formatDate(orderData.created_at)}
        </Descriptions.Item>
        <Descriptions.Item label="Order Date">
          {orderData.order_date || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="Invoice Number">
          {orderData.invoice_number || "-"}
        </Descriptions.Item>
      </Descriptions>

      <Descriptions
        title="Customer Information"
        bordered
        column={2}
        style={{ marginTop: "20px" }}
      >
        <Descriptions.Item label="Name">
          {`${orderData.first_name || ""} ${
            orderData.last_name || ""
          }`.trim() || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="Email">
          {orderData.email || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="Mobile">
          {orderData.mobile || "-"}
        </Descriptions.Item>
      </Descriptions>

      <Descriptions
        title="Billing Address"
        bordered
        column={2}
        style={{ marginTop: "20px" }}
      >
        <Descriptions.Item label="Address Line">
          {orderData.billing_address?.address?.adressLine || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="City">
          {orderData.billing_address?.address?.city || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="State">
          {orderData.billing_address?.address?.state || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="Country">
          {orderData.billing_address?.address?.country || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="Pincode">
          {orderData.billing_address?.address?.pincode || "-"}
        </Descriptions.Item>
      </Descriptions>

      <Descriptions
        title="Order Items"
        bordered
        column={1}
        style={{ marginTop: "20px" }}
      >
        {orderData.order_items?.map((item, index) => (
          <Descriptions.Item key={item.id} label={`Item ${index + 1}`}>
            <div style={{ marginBottom: "10px" }}>
              <strong>Product Type:</strong>{" "}
              <Tag color={item.product_type === "ITINARY" ? "blue" : "green"}>
                {item.product_type || "-"}
              </Tag>
            </div>
            <div style={{ marginBottom: "10px" }}>
              <strong>Product ID:</strong> {item.product_id || "-"}
            </div>
            <div style={{ marginBottom: "10px" }}>
              <strong>Amount:</strong> {formatAmount(item.amount)}
            </div>
            {item.itinary && (
              <div>
                <strong>Itinerary Title:</strong> {item.itinary.title}
                <br />
                <strong>Price:</strong> {formatAmount(item.itinary.price)}
              </div>
            )}
            {item.plan && (
              <div>
                <strong>Plan Title:</strong> {item.plan.title}
                <br />
                <strong>Price:</strong> {formatAmount(item.plan.price)}
              </div>
            )}
          </Descriptions.Item>
        ))}
      </Descriptions>

      <Descriptions
        title="Pricing Details"
        bordered
        column={2}
        style={{ marginTop: "20px" }}
      >
        <Descriptions.Item label="Total Amount">
          {formatAmount(orderData.calculated_amount)}
        </Descriptions.Item>
      </Descriptions>
    </Spin>
  );
};

export default OrderDetails;
