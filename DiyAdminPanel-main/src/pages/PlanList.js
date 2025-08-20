import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Form,
  Input,
  Modal,
  InputNumber,
  Checkbox,
  Spin,
} from "antd";
import {
  DeleteOutlined,
  FileAddFilled,
  FolderOpenOutlined,
} from "@ant-design/icons";
import { deletePlanAPI, getPlansAPI, addPlanAPI } from "../api/common"; // Import addPlanAPI
import useStore from "../store/useStore";
import PlanDetails from "../components/PlanDetails";
import { toast } from "react-toastify";

const PlanList = () => {
  const [planListData, setPlanListData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingAdd, setLoadingAdd] = useState(false);
  const [form] = Form.useForm();
  // const [searchQuery, setSearchQuery] = useState("");

  const authToken = useStore((state) => state.authToken);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const res = await getPlansAPI(authToken);
      const planData = res?.map((plan) => ({
        key: plan.id,
        id: plan.id,
        sku: plan.sku,
        title: plan?.title,
        num_of_views: plan.num_of_views,
        discount: plan.discount,
        description: plan.description,
        num_of_downloads: plan.num_of_downloads,
        num_of_emails: plan.num_of_emails,
        is_unlimited: plan.is_unlimited ? "Yes" : "No",
        price: plan.price ? `₹${plan.price}` : "",
        expiry: plan.expiry > 0 ? `${plan.expiry} days` : "No expiry",
        createdAt: plan.createdAt,
        updatedAt: plan.updatedAt,
      }));
      setPlanListData(planData);
      setFilteredData(planData); // Initialize filtered data
    } catch (error) {
      console.error("Failed to fetch plans:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, [authToken]);

  // const handleSearch = (e) => {
  //   const query = e.target.value.toLowerCase();
  //   setSearchQuery(query);
  //   const filtered = planListData.filter((plan) =>
  //     plan.title.toLowerCase().includes(query)
  //   );
  //   setFilteredData(filtered);
  // };

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    setIsDetailVisible(true);
  };

  const handleBack = () => {
    setIsDetailVisible(false);
    setSelectedPlan(null);
    fetchPlans();
  };

  const showModal = () => setIsModalVisible(true);

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleOk = async () => {
    setLoadingAdd(true);
    try {
      const values = await form.validateFields();
      const newPlan = {
        description: values.description,
        discount: values.discount,
        expiry: values.expiry,
        is_unlimited: values.is_unlimited,
        num_of_downloads: values.num_of_downloads,
        num_of_emails: values.num_of_emails,
        num_of_views: values.num_of_views,
        title: values.title,
      };

      const res = await addPlanAPI(values?.sku, newPlan, authToken);

      if (res?.success) {
        toast.success("New plan added successfully");
        setPlanListData([
          ...planListData,
          { ...newPlan, key: res.data.id, id: res.data.id },
        ]);
        setFilteredData([
          ...filteredData,
          { ...newPlan, key: res.data.id, id: res.data.id },
        ]);
        form.resetFields();
      }
      setIsModalVisible(false);
      fetchPlans();
    } catch (error) {
      console.error("Failed to add new plan:", error);
      toast.error("An error occurred while adding the plan");
    } finally {
      setLoadingAdd(false);
    }
  };

  const handleDelete = (plan) => {
    Modal.confirm({
      title: "Are you sure you want to delete this plan?",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        const sku = plan?.sku;
        if (!authToken) {
          console.error("Authorization token is missing.");
          return;
        }

        try {
          await deletePlanAPI(authToken, sku);
          toast.success("Plan deleted successfully");

          // Refresh the plan list after deletion
          fetchPlans();
        } catch (error) {
          console.error("Failed to delete plan", error);
          toast.error("An error occurred while deleting the plan");
        }
      },
    });
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 100 },
    { title: "Title", dataIndex: "title", key: "title" },
    { title: "SKU", dataIndex: "sku", key: "sku" },
    { title: "Price", dataIndex: "price", key: "price" },
    {
      title: "Action",
      key: "action",
      render: (text, record) => (
        <>
          <Button
            type="primary"
            onClick={() => handlePlanSelect(record)}
            icon={<FolderOpenOutlined />}
            className="mr-8"
          >
            View Details
          </Button>
          <Button
            type="danger"
            onClick={() => handleDelete(record)}
            icon={<DeleteOutlined />}
          >
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <div>
      {!isDetailVisible ? (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h2>PLAN LIST</h2>
            <div style={{ display: "flex", gap: "10px" }}>
              {/* <Input
                placeholder="Search by title"
                prefix={<SearchOutlined />}
                value={searchQuery}
                onChange={handleSearch}
                style={{ width: "300px" }}
              /> */}
              <Button type="primary" onClick={showModal}>
                <FileAddFilled /> Add New Plan
              </Button>
            </div>
          </div>
          <Spin spinning={loading}>
            <Table dataSource={filteredData} columns={columns} />
          </Spin>
          <Modal
            title="Add New Plan"
            visible={isModalVisible}
            onOk={handleOk}
            onCancel={handleCancel}
            okText="Submit"
            confirmLoading={loadingAdd}
          >
            <Form form={form} layout="vertical">
              <Form.Item
                name="sku"
                label="SKU"
                rules={[
                  { required: true, message: "Please enter the SKU name!" },
                ]}
              >
                <Input placeholder="Enter SKU" />
              </Form.Item>
              <Form.Item
                name="title"
                label="Title"
                rules={[{ required: true, message: "Please enter the title!" }]}
              >
                <Input placeholder="Enter title" />
              </Form.Item>
              <Form.Item
                name="num_of_views"
                label="Number of Views"
                rules={[
                  {
                    required: true,
                    message: "Please enter the number of views",
                  },
                ]}
              >
                <InputNumber
                  min={0}
                  placeholder="Enter number of views "
                  className="w-100"
                />
              </Form.Item>
              <Form.Item
                name="num_of_downloads"
                label="Number of Downloads"
                rules={[
                  {
                    required: true,
                    message: "Please enter the number of downloads",
                  },
                ]}
              >
                <InputNumber
                  min={0}
                  placeholder="Enter number of downloads "
                  className="w-100"
                />
              </Form.Item>
              <Form.Item
                name="num_of_emails"
                label="Number of Emails"
                rules={[
                  {
                    required: true,
                    message: "Please enter the number of Emails",
                  },
                ]}
              >
                <InputNumber
                  min={0}
                  placeholder="Enter number of Emails "
                  className="w-100"
                />
              </Form.Item>
              <Form.Item name="is_unlimited" valuePropName="checked">
                <Checkbox>Is Unlimited ( Mark ✓ )</Checkbox>
              </Form.Item>
              <Form.Item
                name="expiry"
                label="Expiry (days)"
                rules={[{ required: true, message: "Please enter the expiry" }]}
              >
                <InputNumber
                  min={0}
                  placeholder="Enter expiry in days "
                  className="w-100"
                />
              </Form.Item>
              <Form.Item
                name="description"
                label="Description"
                rules={[
                  { required: true, message: "Please enter the description!" },
                ]}
              >
                <Input placeholder="Enter description" />
              </Form.Item>
              <Form.Item
                name="discount"
                label="Discount (%)"
                rules={[
                  { required: true, message: "Please enter the discount" },
                ]}
              >
                <InputNumber
                  min={0}
                  max={100}
                  placeholder="Enter discount percentage 0"
                  className="w-100"
                />
              </Form.Item>
            </Form>
          </Modal>
        </>
      ) : (
        <>
          <Spin spinning={loading}>
            <h2>PLAN DETAILS</h2>
            <PlanDetails
              planId={selectedPlan.id}
              onBack={handleBack}
              planListData={planListData}
              plan={selectedPlan}
              fetchPlans={fetchPlans}
            />
          </Spin>
        </>
      )}
    </div>
  );
};

export default PlanList;
