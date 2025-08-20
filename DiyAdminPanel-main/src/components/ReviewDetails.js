import React, { useEffect, useState } from "react";
import { Button, Table, Modal, Input, message, Checkbox, Spin } from "antd";
import { ArrowLeftOutlined, EditOutlined } from "@ant-design/icons";
import { updatePlanAPI } from "../api/common";
import useStore from "../store/useStore";
import { toast } from "react-toastify";

const ReviewDetails = ({ plan, onBack, fetchPlans }) => {
  const [planData, setPlanData] = useState({});
  const [formData, setFormData] = useState({});
  const [isPlanModalVisible, setIsPlanModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const authToken = useStore((state) => state.authToken);

  useEffect(() => {
    if (plan) {
      setPlanData(plan);
      setFormData({
        title: plan?.title,
        description: plan?.description,
        num_of_views: plan?.num_of_views,
        num_of_downloads: plan?.num_of_downloads,
        is_unlimited: plan?.is_unlimited,
        expiry: plan?.expiry,
        discount: plan?.discount,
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
    { label: "Expiry (in days)", field: "expiry", type: "number" },
    { label: "Discount (%)", field: "discount", type: "number" },
  ];

  const tableData = [
    { key: "1", label: "ID", value: planData.id },
    { key: "2", label: "Name", value: planData.sku },
    { key: "4", label: "User Image", value: planData.num_of_views },
    { key: "3", label: "Location", value: planData.title },
    { key: "5", label: "Images", value: planData.num_of_downloads },
    { key: "6", label: "Title", value: planData.title },
    // { key: "7", label: "Expiry", value: planData.expiry },
    // { key: "8", label: "Discount", value: planData.discount || "N/A" },
    { key: "9", label: "Description", value: planData.description },
  ];

  const columns = [
    { title: "Label", dataIndex: "label", key: "label", width: "30%" },
    { title: "Review Details", dataIndex: "value", key: "value", width: "70%" },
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
          marginTop: "20px",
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
        <ArrowLeftOutlined />  Go Back
        </Button>
      </div>
      <Modal
        title="UPDATE REVIEWS"
        visible={isPlanModalVisible}
        onOk={updatePlanDetails}
        onCancel={() => setIsPlanModalVisible(false)}
        okText="Update"
        cancelText="Cancel"
      >
        {fieldConfig.map(({ label, field, type }) => (
          <div key={field} style={{ marginBottom: "16px" }}>
            <p>{label}:</p>
            <Input
              type={type}
              value={formData[field]}
              onChange={(e) =>
                handleInputChange(
                  field,
                  type === "checkbox" ? e.target.checked : e.target.value
                )
              }
              placeholder={`Enter ${label.toLowerCase()}`}
            />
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

export default ReviewDetails;
