import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  message,
  Form,
  Input,
  Modal,
  InputNumber,
  Checkbox,
  Spin,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  FileAddFilled,
  SearchOutlined,
} from "@ant-design/icons";
import {
  deleteCouponAPI,
  createCouponAPI,
  searchCouponAPI,
  updateCouponAPI,
  getAllCouponAPI,
} from "../api/common";
import useStore from "../store/useStore";
import { toast } from "react-toastify";

const Coupons = () => {
  const [planListData, setPlanListData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();
  const [query, setQuery] = useState("");
  const [loadingAdd, setLoadingAdd] = useState(false);

  const authToken = useStore((state) => state.authToken);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await getAllCouponAPI(authToken);

      if (res.statusCode === 200) {
        const coupons = res?.data || [];
        const couponData = coupons.map((coupon) => ({
          key: coupon.id,
          id: coupon.id,
          code: coupon.code,
          expiry: new Date(coupon.expiry).toLocaleDateString(),
          is_active: coupon.is_active,
          discount_amount: coupon.discount_amount,
          discount_type: coupon.discount_type,
        }));
        // message.destroy();
        setPlanListData(couponData);
        setFilteredData(couponData);
      }
    } catch (error) {
      toast.error("Failed to fetch code:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [authToken]);

  const handleSearch = async (e) => {
    const code = query.toUpperCase();
    try {
      const response = await searchCouponAPI(code, authToken);

      if (response.statusCode === 200) {
        const coupon = response?.data;
        const couponData = [
          {
            key: coupon.id,
            id: coupon.id,
            code: coupon.code,
            expiry: new Date(coupon.expiry).toLocaleDateString(),
            is_active: coupon.is_active,
            discount_amount: coupon.discount_amount,
            discount_type: coupon.discount_type,
          },
        ];
        message.destroy(); // Clear previous messages
        message.info(response.message);
        setPlanListData(couponData);
        setFilteredData(couponData);
      }
    } catch (error) {
      message.destroy();
      toast.error({
        content: "No such code exists",
        duration: 3,
      });
    }
  };

  const handleAddModalOpen = () => {
    setIsAddModalVisible(true);
    form.resetFields();
  };

  const handleEditModalOpen = (record) => {
    setSelectedCoupon(record);
    setIsEditModalVisible(true);
    form.setFieldsValue({
      id: record.id,
      code: record.code,
      expiry: record.expiry,
      discount_amount: record.discount_amount,
      discount_type: record.discount_type,
      is_active: record.is_active,
    });
  };

  const handleAddModalCancel = () => {
    setIsAddModalVisible(false);
    form.resetFields();
  };

  const handleEditModalCancel = () => {
    setIsEditModalVisible(false);
    form.resetFields();
  };

  const handleAddCoupon = async () => {
    setLoadingAdd(true);
    try {
      const values = await form.validateFields();
      const couponPayload = {
        code: values.code.toUpperCase(),
        discount_amount: values.discount_amount,
        expiry: values.expiry,
        is_active: values.is_active,
        discount_type: values?.discount_type,
      };

      const res = await createCouponAPI(authToken, couponPayload);

      if (res?.statusCode === 200) {
        toast.success("New Coupon code added successfully");
        setPlanListData([
          ...planListData,
          { ...couponPayload, key: res.data.id, id: res.data.id },
        ]);
        setFilteredData([
          ...filteredData,
          { ...couponPayload, key: res.data.id, id: res.data.id },
        ]);
        setIsAddModalVisible(false);
      } else {
        toast.error(res?.message);
      }
      form.resetFields();
      fetchCoupons();
    } catch (error) {
      toast.error("An error occurred while adding the coupon code");
    } finally {
      setLoadingAdd(false);
    }
  };

  const handleDelete = (plan) => {
    Modal.confirm({
      title: "Are you sure you want to delete this coupon?",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deleteCouponAPI(plan.id, authToken);
          toast.success("Code deleted successfully");

          fetchCoupons();
        } catch (error) {
          toast.error("An error occurred while deleting the Coupon");
        }
      },
    });
    fetchCoupons();
  };

  const handleEditCoupon = async () => {
    setLoading(true);
    try {
      const values = await form.validateFields();

      const couponPayload = {
        code: values.code,
        discount_amount: values.discount_amount,
        expiry: values.expiry,
        is_active: values.is_active,
        discount_type: values?.discount_type,
      };

      const res = await updateCouponAPI(values.id, couponPayload, authToken);
      if (res?.statusCode === 200) {
        message?.success(res?.message);
        setIsEditModalVisible(false);
        fetchCoupons();
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      toast.error("An error occurred while editing the coupon");
    } finally {
      setLoading(false);
    }
  };
  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 100 },
    { title: "Coupon Code", dataIndex: "code", key: "code" },
    {
      title: "Discount Amount",
      dataIndex: "discount_amount",
      key: "discount_amount",
    },
    { title: "Expiry Date", dataIndex: "expiry", key: "expiry" },
    {
      title: "Is Active",
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive) => (isActive ? "Yes" : "No"),
    },
    {
      title: "Discount Type",
      dataIndex: "discount_type",
      key: "discount_type",
    },
    {
      title: "Action",
      key: "action",
      render: (text, record) => (
        <>
          <Button
            type="primary"
            onClick={() => handleEditModalOpen(record)}
            icon={<EditOutlined />}
            style={{ marginRight: "8px" }}
          >
            Edit Coupon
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
  const today = new Date().toISOString().split("T")[0];

  return (
    <div>
      <>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h2>COUPON LIST</h2>

          <div style={{ display: "flex", gap: "10px" }}>
            <Button type="primary" onClick={handleAddModalOpen}>
              <FileAddFilled />
              Add New Coupon
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 " style={{ margin: "20px 0" }}>
          <Input
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: 250, marginRight: "10px" }}
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={handleSearch}
          >
            Search
          </Button>
        </div>
        <Spin spinning={loading}>
          <Table dataSource={filteredData} columns={columns} />
        </Spin>
        <Modal
          title="Add New Coupon Code"
          visible={isAddModalVisible}
          onOk={handleAddCoupon}
          onCancel={handleAddModalCancel}
          okText="Submit"
          confirmLoading={loadingAdd}
        >
          <Form
            form={form}
            layout="horizontal"
            initialValues={{ is_active: false }}
          >
            <Form.Item
              name="code"
              label="Coupon Code"
              rules={[{ required: true, message: "Enter the Coupon Code" }]}
            >
              <Input placeholder="Enter Coupon code" />
            </Form.Item>
            <Form.Item
              name="expiry"
              label="Expiry Date"
              rules={[
                { required: true, message: "Please enter the expiry date!" },
              ]}
            >
              <Input
                type="date"
                placeholder="Enter expiry date"
                defaultValue={today}
              />
            </Form.Item>
            <Form.Item
              name="discount_amount"
              label="Discount Amount"
              rules={[
                {
                  required: true,
                  message: "Enter the discount amount",
                },
              ]}
            >
              <InputNumber
                min={0}
                placeholder="Enter the discount amount "
                className="w-100"
              />
            </Form.Item>

            <Form.Item
              name="is_active"
              valuePropName="checked"
              getValueFromEvent={(e) => e.target.checked}
            >
              <Checkbox>Is Active ( Mark ✓ )</Checkbox>
            </Form.Item>
            <Form.Item
              name="discount_type"
              label="Discount Type"
              rules={[{ required: true, message: "Enter the Discount type!" }]}
            >
              <Input placeholder="PERCENTAGE or FIXED" />
            </Form.Item>
          </Form>
        </Modal>

        {/* Edit Coupon Modal */}
        <Modal
          title="Edit Coupon Code"
          visible={isEditModalVisible}
          onOk={handleEditCoupon}
          onCancel={handleEditModalCancel}
          okText="Submit"
          confirmLoading={loading}
        >
          <Form
            form={form}
            layout="horizontal"
            initialValues={{ is_active: false, id: "id" }}
          >
            <Form.Item name="id" label="ID">
              <Input placeholder="Enter Coupon code" />
            </Form.Item>
            <Form.Item
              name="code"
              label="Coupon Code"
              rules={[{ required: true, message: "Enter the Coupon Code" }]}
            >
              <Input placeholder="Enter Coupon code" />
            </Form.Item>

            <Form.Item
              name="expiry"
              label="Expiry Date"
              rules={[
                { required: true, message: "Please enter the expiry date!" },
              ]}
            >
              <Input type="date" placeholder="Enter expiry date" />
            </Form.Item>
            <Form.Item
              name="discount_amount"
              label="Discount Amount"
              className="pay-w"
              rules={[
                {
                  required: true,
                  message: "Enter the discount amount",
                },
              ]}
            >
              <InputNumber
                min={0}
                placeholder="Enter the discount amount "
                className="w-100 pay-w"
              />
            </Form.Item>

            <Form.Item
              name="is_active"
              valuePropName="checked"
              getValueFromEvent={(e) => e.target.checked}
            >
              <Checkbox>Is Active ( Mark ✓ )</Checkbox>
            </Form.Item>
            <Form.Item name="discount_type" label="Discount Type">
              <Input placeholder="PERCENTAGE or FIXED" />
            </Form.Item>
          </Form>
        </Modal>
      </>
    </div>
  );
};

export default Coupons;
