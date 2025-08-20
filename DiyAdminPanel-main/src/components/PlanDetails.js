import React, { useEffect, useState } from "react";
import {
  Button,
  Table,
  Modal,
  Input,
  message,
  Checkbox,
  Spin,
  InputNumber,
} from "antd";
import { ArrowLeftOutlined, EditOutlined } from "@ant-design/icons";
import { updatePlanAPI } from "../api/common";
import useStore from "../store/useStore";
import { toast } from "react-toastify";

const PlanDetails = ({ plan, onBack, fetchPlans }) => {
  const [planData, setPlanData] = useState({});
  const [formData, setFormData] = useState({});
  const [isPlanModalVisible, setIsPlanModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const authToken = useStore((state) => state.authToken);

  useEffect(() => {
    if (plan) {
      setPlanData(plan);
      setFormData({
        title: plan.title,
        description: plan.description,
        num_of_views: plan.num_of_views,
        num_of_downloads: plan.num_of_downloads,
        num_of_emails: plan.num_of_emails,
        is_unlimited: plan.is_unlimited,
        expiry: plan.expiry,
        discount: plan.discount,
        price: plan.price,
      });
    }
  }, [plan]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updatePlanDetails = async () => {
    const payload = Object.keys(formData).reduce((acc, key) => {
      if (formData[key] !== planData[key]) {
        acc[key] = formData[key];
      }
      return acc;
    }, {});

    if (Object.keys(payload).length === 0) {
      message.info("No changes made to update.");
      return;
    }

    setLoading(true);
    try {
      await updatePlanAPI(planData.sku, payload, authToken);
      toast.success("Plan details updated successfully!");
      setPlanData((prev) => ({ ...prev, ...payload }));
      fetchPlans();
      setIsPlanModalVisible(false);
    } catch (error) {
      toast.error("Error updating plan details.");
      console.error("API update error: ", error);
    } finally {
      setLoading(false);
    }
  };

  const fieldConfig = [
    { label: "Title", field: "title", type: "text" },
    { label: "Description", field: "description", type: "text" },
    { label: "Number of Views", field: "num_of_views", type: "number" },
    { label: "Number of Downloads", field: "num_of_downloads", type: "number" },
    { label: "Number of Emails", field: "num_of_emails", type: "number" },
    { label: "Expiry (in days)", field: "expiry", type: "number" },
    { label: "Discount (%)", field: "discount", type: "number" },
    { label: "Price", field: "price", type: "number" },
  ];
  const tableData = [
    { key: "1", label: "ID", value: planData.id },
    { key: "2", label: "SKU", value: planData.sku },
    { key: "3", label: "Title", value: planData.title },
    { key: "4", label: "No. of Views", value: planData.num_of_views },
    { key: "5", label: "No. of Downloads", value: planData.num_of_downloads },
    { key: "6", label: "No. of Emails", value: planData.num_of_emails },
    { key: "7", label: "Price", value: planData.price },
    { key: "8", label: "Expiry", value: planData?.expiry },
    { key: "9", label: "Discount", value: planData.discount || "N/A" },
    { key: "10", label: "Description", value: planData.description },
  ];

  const columns = [
    { title: "Label", dataIndex: "label", key: "label", width: "30%" },
    { title: "Plan Details", dataIndex: "value", key: "value", width: "70%" },
  ];

  return (
    <div>
      <Spin spinning={loading}>
        <Table dataSource={tableData} columns={columns} pagination={false} />
      </Spin>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-start",
          margin: "20px 0",
        }}
      >
        <Button
          type="primary"
          onClick={() => setIsPlanModalVisible(true)}
          icon={<EditOutlined />}
          style={{ marginRight: "8px" }}
        >
          Edit Details
        </Button>
        <Button type="default" onClick={onBack}>
          <ArrowLeftOutlined /> Go Back
        </Button>
      </div>
      <Modal
        title="UPDATE PLAN DETAILS"
        visible={isPlanModalVisible}
        onOk={updatePlanDetails}
        onCancel={() => setIsPlanModalVisible(false)}
        okText="Update"
        cancelText="Cancel"
        confirmLoading={loading}
      >
        {fieldConfig.map(({ label, field, type }) => (
          <div key={field} style={{ marginBottom: "16px" }}>
            <p>{label}:</p>
            {type === "number" ? (
              <InputNumber
                style={{ width: "100%" }}
                value={formData[field]}
                onChange={(value) => handleInputChange(field, value)}
                placeholder={`Enter ${label.toLowerCase()}`}
              />
            ) : (
              <Input
                value={formData[field]}
                onChange={(e) => handleInputChange(field, e.target.value)}
                placeholder={`Enter ${label.toLowerCase()}`}
              />
            )}
          </div>
        ))}
        <p>Unlimited Access:</p>
        <Checkbox
          checked={formData.is_unlimited}
          onChange={(e) => handleInputChange("is_unlimited", e.target.checked)}
        >
          Is Unlimited ( Mark ✓ )
        </Checkbox>
      </Modal>
    </div>
  );
};

export default PlanDetails;
