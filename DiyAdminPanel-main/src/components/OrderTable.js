import React, {
  useState,
  useEffect,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  Table,
  Tag,
  Button,
  Select,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Row,
  Col,
  DatePicker,
  Spin,
} from "antd";
import "./css/order.css";
import { getAllUserAPI, updateOrderAPI, getOrderListAPI } from "../api/common";
import useStore from "../store/useStore";
import { toast } from "react-toastify";
import OrderDetails from "./OrderDetails";
import debounce from "lodash/debounce";

const OrderTable = forwardRef((ref) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [editForm] = Form.useForm();
  const authToken = useStore((state) => state.authToken);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [loadingUpdate, setLoadingUpdate] = useState(false);

  // Create a debounced search function
  const debouncedSearch = useCallback(
    debounce((value) => {
      setSearchText(value);
    }, 500),
    []
  );

  // Update useEffect to reset pagination when search or date filters change
  useEffect(() => {
    // Reset to page 1 when search or date filters change
    setPagination((prev) => ({
      ...prev,
      current: 1,
    }));
  }, [searchText, dateRange]);

  // Separate useEffect for fetching data
  useEffect(() => {
    fetchOrders(pagination.current, pagination.pageSize);
  }, [pagination.current, pagination.pageSize, searchText, dateRange]);

  const handleSearch = (value) => {
    // Update the input value immediately for UI feedback
    const searchValue = value?.target?.value || value;
    debouncedSearch(searchValue);
  };

  const fetchOrders = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: pageSize.toString(),
      });

      // Only add search parameter if there's actual search text
      if (searchText.length > 0 && searchText.trim()) {
        queryParams.append("search", searchText.trim());
      }

      // Add date range if selected
      if (dateRange && dateRange[0] && dateRange[1]) {
        queryParams.append("start_date", dateRange[0].format("YYYY-MM-DD"));
        queryParams.append("end_date", dateRange[1].format("YYYY-MM-DD"));
      }

      const queryString = queryParams.toString();
      const response = await getOrderListAPI(authToken, queryString);

      if (response?.statusCode === 200) {
        // Handle both possible response structures
        const ordersData = Array.isArray(response.data)
          ? response.data
          : response.data?.orders || [];

        setOrders(ordersData);
        setPagination({
          current: response.data?.pagination?.page || page,
          pageSize: response.data?.pagination?.limit || pageSize,
          total: response.data?.pagination?.total || ordersData.length,
        });
      } else {
        console.error("API Error:", response);
        toast.error(response?.message || "Failed to fetch orders");
        setOrders([]);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      // toast.error("An error occurred while fetching orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (pagination, filters, sorter) => {
    fetchOrders(pagination.current, pagination.pageSize);
  };

  const handleDateRangeChange = (dates) => {
    setDateRange(dates);
  };

  const handleViewDetails = (record) => {
    const orderId = record?.order?.id || record?.order_id;
    if (!orderId) {
      toast.error("Invalid order data");
      return;
    }
    setSelectedOrder(record);
    setIsDetailVisible(true);
  };

  const handleEdit = (record) => {
    setSelectedOrder(record);
    const userId = record?.user_id;
    const fetchUserList = async () => {
      try {
        const response = await getAllUserAPI(authToken);
        // Find the user with matching userId
        const matchedUser = response?.data?.find((user) => user.id === userId);

        if (matchedUser) {
          editForm.setFieldsValue({
            order_id: record.order_id,
            email: matchedUser.email,
            mobile: matchedUser.mobile,
            product_type: record.order_items?.[0]?.product_type,
            product_id: record.order_items?.[0]?.product_id,
            amount: record.calculated_amount,
            discount_amount: 0, // Since there's no discount amount in the current data structure
            order_date: record.order_date || null,
          });
        } else {
          // If no user found, set form with existing values
          editForm.setFieldsValue({
            order_id: record.order_id,
            email: record.email,
            mobile: record.mobile,
            product_type: record.order_items?.[0]?.product_type,
            product_id: record.order_items?.[0]?.product_id,
            amount: record.calculated_amount,
            discount_amount: 0,
            order_date: record.order_date || null,
          });
        }
      } catch (e) {
        console.log(e);
        // If API call fails, set form with existing values
        editForm.setFieldsValue({
          order_id: record.order_id,
          email: record.email,
          mobile: record.mobile,
          product_type: record.order_items?.[0]?.product_type,
          product_id: record.order_items?.[0]?.product_id,
          amount: record.calculated_amount,
          discount_amount: 0,
          order_date: record.order_date || null,
        });
      }
    };
    fetchUserList();
    setIsEditModalVisible(true);
  };

  const handleEditCancel = () => {
    setIsEditModalVisible(false);
    editForm.resetFields();
  };

  const orderUpdateHandler = async () => {
    setLoadingUpdate(true);
    try {
      const values = await editForm.validateFields();
      const updatedOrder = {
        email: values.email,
        mobile: values.mobile,
        order_items: [
          {
            product_id: parseInt(values.product_id),
            product_type: values.product_type,
          },
        ],
      };

      if (
        values.discount_amount !== undefined &&
        values.discount_amount !== null
      ) {
        updatedOrder.discount_amount = values.discount_amount;
      }

      const res = await updateOrderAPI(
        values.order_id,
        updatedOrder,
        authToken
      );
      if (res?.statusCode === 200) {
        toast.success(res?.message);
        setIsEditModalVisible(false);
        editForm.resetFields();
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      toast.error("Failed to update order details");
    } finally {
      fetchOrders();
      setLoadingUpdate(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const columns = [
    {
      title: "Order ID",
      dataIndex: ["order", "id"],
      key: "order_id",
      width: "100px",
      render: (_, record) => {
        const orderId = record?.order?.id || record?.order_id;
        return orderId?.toString() || "-";
      },
    },
    {
      title: "User ID",
      dataIndex: ["order", "user_id"],
      key: "user_id",
      width: "80px",
      render: (_, record) => {
        const userId = record?.order?.user_id || record?.user_id;
        return userId?.toString() || "-";
      },
    },
    {
      title: "Product ID",
      key: "product_id",
      width: "100px",
      render: (_, record) => {
        const productIds =
          record?.order_items?.map((item) => item.product_id) || [];
        return productIds.length > 0 ? productIds.join(", ") : "-";
      },
    },

    // {
    //   title: "Customer Name",
    //   key: "customer_name",
    //   render: (_, record) => {
    //     const firstName =
    //       record?.order?.billing_address?.first_name ||
    //       record?.first_name ||
    //       "";
    //     const lastName =
    //       record?.order?.billing_address?.last_name || record?.last_name || "";
    //     return `${firstName} ${lastName}`.trim() || "-";
    //   },
    // },
    {
      title: "Email",
      key: "email",
      width: "200px",
      render: (_, record) => {
        const email = record?.order?.billing_address?.email || record?.email;
        return email || "-";
      },
    },
    // {
    //   title: "Mobile",
    //   key: "mobile",
    //   render: (_, record) => {
    //     const mobile = record?.order?.billing_address?.mobile || record?.mobile;
    //     return mobile || "-";
    //   },
    // },
    {
      title: "Created At",
      key: "created_at",
      width: "180px",
      render: (_, record) => {
        const date = record?.order?.created_at || record?.created_at;
        return formatDate(date) || "-";
      },
    },
    // {
    //   title: "Product",
    //   key: "product",
    //   render: (_, record) => {
    //     const orderItem = record?.order_item || record?.order_items?.[0];
    //     if (!orderItem) return "-";

    //     if (orderItem.itinary?.title) {
    //       return orderItem.itinary.title;
    //     }
    //     if (orderItem.plan?.title) {
    //       return orderItem.plan.title;
    //     }
    //     return "-";
    //   },
    // },
    // {
    //   title: "Product Type",
    //   key: "product_type",
    //   render: (_, record) => {
    //     const productType =
    //       record?.order_item?.product_type ||
    //       record?.order_items?.[0]?.product_type;
    //     if (!productType) return "-";

    //     return (
    //       <Tag color={productType === "ITINARY" ? "blue" : "green"}>
    //         {productType}
    //       </Tag>
    //     );
    //   },
    // },
    {
      title: "Total Amount",
      key: "total_amount",
      width: "120px",
      render: (_, record) => {
        const amount =
          record?.order_pricing?.calculated_amount || record?.calculated_amount;
        if (amount === undefined || amount === null) return "-";
        return `₹${Number(amount).toFixed(2)}`;
      },
    },
    {
      title: "Status",
      key: "status",
      width: "105px",
      render: (_, record) => {
        const status = record?.order?.status || record?.status;
        if (!status) return "-";

        let color = "default";
        switch (status) {
          case "SUCCESS":
            color = "green";
            break;
          case "PENDING":
            color = "orange";
            break;
          case "PAYMENT_INITIATED":
            color = "blue";
            break;
          case "CANCELLED":
          case "FAILED":
            color = "red";
            break;
          default:
            color = "default";
        }

        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Actions",
      key: "actions",
      width: "180px",
      fixed: "right",
      render: (_, record) => {
        const orderId = record?.order?.id || record?.order_id;
        const status = record?.order?.status || record?.status;

        if (!orderId) return null;

        return (
          <Space>
            <Button type="primary" onClick={() => handleViewDetails(record)}>
              View Details
            </Button>
            {status === "SUCCESS" && (
              <Button
                type="primary"
                style={{
                  backgroundColor: "#52c41a",
                  borderColor: "#52c41a",
                }}
                onClick={() => handleEdit(record)}
              >
                Edit
              </Button>
            )}
          </Space>
        );
      },
    },
  ];

  // Expose refresh method to parent component
  useImperativeHandle(ref, () => ({
    refresh: () => {
      fetchOrders(pagination.current, pagination.pageSize);
    },
  }));

  return (
    <div className="order-table-container">
      <h2>Order List</h2>

      <Space style={{ marginBottom: 16 }} direction="vertical" size="small">
        <Space>
          <Form.Item label="Search" style={{ marginBottom: 0 }}>
            <Input.Search
              placeholder="Search by Customer Name, email"
              style={{ width: 300 }}
              onChange={handleSearch}
              allowClear
              onSearch={(value) => handleSearch(value)}
            />
          </Form.Item>
          <Form.Item
            label="Date Range"
            style={{ marginBottom: 0, marginLeft: "20px" }}
          >
            <DatePicker.RangePicker
              onChange={handleDateRangeChange}
              allowClear
              style={{ width: 300 }}
            />
          </Form.Item>
        </Space>
      </Space>

      <Spin spinning={loading}>
        <Table
          dataSource={orders}
          columns={columns}
          rowKey={(record) => {
            const orderId = record?.order?.id || record?.order_id;
            return orderId?.toString() || Math.random().toString();
          }}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
            pageSizeOptions: ["10", "20", "50", "100"],
            showQuickJumper: true,
          }}
          onChange={handleTableChange}
          bordered
        />
      </Spin>

      <Modal
        title="Order Details"
        open={isDetailVisible}
        onCancel={() => setIsDetailVisible(false)}
        footer={null}
        width={1000}
      >
        {selectedOrder && <OrderDetails orderData={selectedOrder} />}
      </Modal>

      <Modal
        title="Edit Order"
        open={isEditModalVisible}
        onCancel={handleEditCancel}
        footer={null}
        width={800}
      >
        <Form form={editForm} layout="vertical" onFinish={orderUpdateHandler}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="order_id"
                label="Order ID"
                rules={[
                  { required: true, message: "Please enter the order ID" },
                ]}
              >
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ required: true, message: "Please enter the email" }]}
              >
                <Input placeholder="Enter email" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="mobile"
                label="Mobile"
                rules={[
                  { required: true, message: "Please enter the mobile number" },
                ]}
              >
                <Input placeholder="Enter mobile number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="product_type"
                label="Product Type"
                rules={[
                  { required: true, message: "Please select the product type" },
                ]}
              >
                <Select>
                  <Select.Option value="ITINARY">ITINARY</Select.Option>
                  <Select.Option value="PLAN">PLAN</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="product_id"
                label="Product ID"
                rules={[
                  { required: true, message: "Please enter the product ID" },
                ]}
              >
                <Input placeholder="Enter product ID" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="discount_amount" label="Discount Amount">
                <InputNumber
                  min={0}
                  placeholder="Enter discount amount"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="order_date"
                label="Order Date"
                rules={[
                  {
                    required: false,
                    message: "Please select the order date",
                  },
                ]}
              >
                <Input type="date" className="max-w" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loadingUpdate}
              disabled={loadingUpdate}
            >
              Update Order
            </Button>
            <Button onClick={handleEditCancel} style={{ marginLeft: 8 }}>
              Cancel
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
});

export default OrderTable;
