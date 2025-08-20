import React, { useEffect, useState, useRef } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  InputNumber,
  Row,
  Col,
  Select,
  DatePicker,
} from "antd";
import {
  createOrderAPI,
  updateOrderAPI,
  getAllUserAPI,
  getAllCouponAPI,
  AvailableOrderDate,
  getItinerariesAdmin,
} from "../api/common";
import useStore from "../store/useStore";
import OrderDetails from "../components/OrderDetails";
import {
  CountrySelect,
  StateSelect,
  CitySelect,
} from "react-country-state-city";
import "react-country-state-city/dist/react-country-state-city.css";
import "../components/css/order.css";
import OrderTable from "../components/OrderTable";
import { toast } from "react-toastify";
import dayjs from "dayjs";

const Orders = () => {
  const [orderData, setOrderData] = useState([]);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isOrderIdModalVisible, setIsOrderIdModalVisible] = useState(false);
  const [showEditBox, setShowEditBox] = useState(false);
  const [showCreateBox, setShowCreateBox] = useState(false);
  const [activeButton, setActiveButton] = useState("list");
  const [userListData, setUserListData] = useState([]);
  const [couponList, setCouponList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [currentCountry, setCurrentCountry] = useState(null);
  const [currentState, setCurrentState] = useState(null);
  const [currentCity, setCurrentCity] = useState(null);
  const [stateDisable, setStateDisable] = useState(true);
  const [cityDisable, setCityDisable] = useState(true);
  const [availableDates, setAvailableDates] = useState([]);

  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();

  const authToken = useStore((state) => state.authToken);

  const today = new Date().toISOString().split("T")[0];

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // months are 0-based
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const fetchUserList = async () => {
    setLoading(true);
    try {
      const response = await getAllUserAPI(authToken);
      if (response?.statusCode === 200 && response?.data) {
        setUserListData(response?.data);
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to fetch users. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableDates = async () => {
    const response = await AvailableOrderDate(authToken);
    if (response?.statusCode === 200) {
      setAvailableDates(response?.data.map((item) => item?.date));
    }
  };

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await getAllCouponAPI(authToken);
      if (res.statusCode === 200) {
        const coupons = res?.data || [];
        setCouponList(coupons);
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      toast.error("Failed to fetch code:", error);
    } finally {
      setLoading(false);
    }
  };

  const orderTableRef = useRef();

  useEffect(() => {
    fetchUserList();
    fetchAvailableDates();
    fetchCoupons();
  }, [authToken]);

  const disableUnavailableDates = (current) => {
    const formatted = dayjs(current).format("YYYY-MM-DD");
    return !availableDates.includes(formatted); // disable if not in list
  };

  const handleUserChange = (selectedUserId) => {
    const selectedUser = userListData.find(
      (user) => user?.id === selectedUserId
    );
    if (selectedUser) {
      createForm.setFieldsValue({
        first_name: selectedUser.first_name || "",
        last_name: selectedUser.last_name || "",
        email: selectedUser.email || "",
        mobile: selectedUser.mobile || "",
        pincode: selectedUser?.address?.zip || "",
        addressLine:
          ((selectedUser?.address?.address1 ??
            selectedUser?.address?.address1) +
            ", " +
            selectedUser?.address?.address2 ??
            "") ||
          "",
      });
    }
  };

  const showEditHandler = () => {
    setShowEditBox(!showEditBox);
    setShowCreateBox(false);
    setActiveButton(showEditBox ? "list" : "edit");
  };

  const showCreateHandler = () => {
    setShowCreateBox(!showCreateBox);
    setShowEditBox(false);
    setActiveButton(showCreateBox ? "list" : "create");
  };

  const handleEditCancel = () => {
    editForm.resetFields();
  };

  const handleCreateCancel = () => {
    createForm.resetFields();
  };

  const orderUpdateHandler = async () => {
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

      if (values.order_date) {
        updatedOrder.order_date = values.order_date;
      }

      const res = await updateOrderAPI(
        values.order_id,
        updatedOrder,
        authToken
      );
      if (res?.statusCode === 200) {
        toast.success(res?.message);
        setShowEditBox(false);
        editForm.resetFields();
        orderTableRef.current?.refresh();
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      toast.error("Failed to update order details");
    }
  };

  const handleOrderSubmit = async () => {
    setLoading(true);
    try {
      const values = await createForm.validateFields();
      const newOrder = {
        user_id: values.user_id,
        order_items: [
          {
            product_id: values.product_id,
            product_type: values.product_type,
          },
        ],
        billing_details: {
          first_name: values.first_name,
          last_name: values.last_name,
          email: values.email,
          mobile: values.mobile,
          address: {
            country: values.country,
            state: values.state,
            pincode: values.pincode,
            addressLine: values.addressLine,
            city: values.city,
          },
        },
        coupon_code: values.coupon_code,
        tip: values.tip,
        order_payment: {
          amount: values.amount,
          payment_gateway_id: values.payment_gateway_id,
          payment_id: values.payment_id,
        },
      };
      if (values?.order_date) {
        newOrder.order_date = formatDate(values.order_date);
      }

      const res = await createOrderAPI(authToken, newOrder);

      if (res?.statusCode === 200) {
        toast.success("New order created successfully");
        const order_id = res?.data?.order_id;
        setOrderId(order_id);
        setIsOrderIdModalVisible(true);
        createForm.resetFields();
        setShowCreateBox(false); // Hide the create form
        // Ensure the table refreshes after a short delay to allow the modal to close
        setTimeout(() => {
          if (orderTableRef.current) {
            orderTableRef.current.refresh();
          }
        }, 500);
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      console.error("Create order error:", error);
      // toast.error("An error occurred while creating the order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={{ width: "98%" }}>
        <div className="heading-container">
          <h2>ORDER MANAGEMENT</h2>
          <div className="button-group">
            <Button
              type={activeButton === "create" ? "primary" : "default"}
              onClick={showCreateHandler}
              className={activeButton === "create" ? "active-button" : ""}
            >
              {showCreateBox ? "Hide Create Form" : "Create New Order"}
            </Button>
            <Button
              type={activeButton === "edit" ? "primary" : "default"}
              onClick={showEditHandler}
              className={activeButton === "edit" ? "active-button" : ""}
            >
              {showEditBox ? "Hide Edit Form" : "Edit Order"}
            </Button>
          </div>
        </div>

        {/* Edit Order Form */}
        <div
          className="edit-box"
          style={{
            display: showEditBox ? "block" : "none",
            marginBottom: "20px",
            padding: "20px",
            backgroundColor: "#fff",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <h2>Edit Order</h2>
          <Form
            form={editForm}
            layout="vertical"
            onFinish={orderUpdateHandler}
            initialValues={{ product_type: "ITINARY", order_date: today }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="order_id"
                  label="Order ID"
                  rules={[
                    { required: true, message: "Please enter the order ID" },
                  ]}
                >
                  <Input placeholder="Enter order ID" className="max-w" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: "Please enter the email" },
                  ]}
                >
                  <Input placeholder="Enter email" className="max-w" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="mobile"
                  label="Mobile"
                  rules={[
                    {
                      required: true,
                      message: "Please enter the mobile number",
                    },
                  ]}
                >
                  <Input placeholder="Enter mobile number" className="max-w" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="product_type"
                  label="Product Type"
                  rules={[
                    {
                      required: true,
                      message: "Please select the product type",
                    },
                  ]}
                >
                  <Select placeholder="Select product type" className="max-w">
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
                  <Input placeholder="Enter product ID" className="max-w" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="discount_amount"
                  label="Discount Amount"
                  rules={[{ required: false }]}
                  className="max-w"
                  style={{ maxWidth: "380px" }}
                >
                  <InputNumber
                    min={0}
                    placeholder="Enter discount amount"
                    className="w-100 pay-w"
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
              <Button type="primary" htmlType="submit">
                Update Order
              </Button>
              <Button onClick={handleEditCancel} style={{ marginLeft: 8 }}>
                Cancel
              </Button>
            </Form.Item>
          </Form>
        </div>

        {/* Create Order Form */}
        <div
          className="create-box"
          style={{
            display: showCreateBox ? "block" : "none",
            marginBottom: "20px",
            padding: "20px",
            backgroundColor: "#fff",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <h2>Create New Order</h2>
          <Form
            form={createForm}
            layout="vertical"
            onFinish={handleOrderSubmit}
            initialValues={{ product_type: "ITINARY" }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="user_id"
                  label="User ID"
                  rules={[
                    { required: true, message: "Please enter the user ID" },
                  ]}
                >
                  <Select
                    placeholder="Enter user ID"
                    className="max-w"
                    showSearch
                    optionFilterProp="label"
                    onChange={handleUserChange}
                    filterOption={(input, option) =>
                      option?.label?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {userListData.map((user, index) => {
                      const label = `${user?.first_name} ${user?.last_name} - (ID: ${user?.id})`;

                      return (
                        <Select.Option
                          key={user?.id}
                          value={user?.id}
                          label={label}
                        >
                          {label}
                        </Select.Option>
                      );
                    })}
                  </Select>
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: "Please enter the email" },
                  ]}
                >
                  <Input placeholder="Enter email" className="max-w" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="first_name"
                  label="First Name"
                  rules={[
                    { required: true, message: "Please enter the first name" },
                  ]}
                >
                  <Input placeholder="Enter first name" className="max-w" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="last_name"
                  label="Last Name"
                  rules={[
                    { required: true, message: "Please enter the last name" },
                  ]}
                >
                  <Input placeholder="Enter last name" className="max-w" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="product_type"
                  label="Product Type"
                  rules={[
                    {
                      required: true,
                      message: "Please select the product type",
                    },
                  ]}
                >
                  <Select placeholder="Select product type" className="max-w">
                    <Select.Option value="ITINARY">ITINARY</Select.Option>
                    <Select.Option value="PLAN">PLAN</Select.Option>
                  </Select>
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item
                  name="product_id"
                  label="Product ID"
                  rules={[
                    { required: true, message: "Please enter the product ID" },
                  ]}
                >
                  <Input placeholder="Enter product ID" className="max-w" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="mobile"
                  label="Mobile"
                  rules={[
                    {
                      required: true,
                      message: "Please enter the mobile number",
                    },
                  ]}
                >
                  <Input placeholder="Enter mobile number" className="max-w" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="addressLine"
                  label="Address Line"
                  rules={[
                    {
                      required: true,
                      message: "Please enter the address line",
                    },
                  ]}
                >
                  <Input placeholder="Enter address line" className="max-w" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="country"
                  label="Country"
                  rules={[
                    { required: true, message: "Please enter the country" },
                    {
                      validator: (_, value) => {
                        if (value && !currentCountry) {
                          return Promise.reject(
                            "Please select a country from the dropdown"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <div style={{ maxWidth: "380px" }}>
                    <CountrySelect
                      containerClassName="form-group"
                      onChange={(country) => {
                        setCurrentCountry(country);
                        createForm.setFieldsValue({ country: country?.name });
                        setStateDisable(
                          country.hasStates === false ? true : false
                        );
                        setCityDisable(
                          country.hasStates === false ? true : false
                        );
                        setCurrentState("");
                        setCurrentCity("");
                        createForm.setFieldsValue({
                          state: country?.name || "NA",
                          city: country?.name || "NA",
                        });
                      }}
                      value={currentCountry}
                      placeHolder="Select Country"
                    />
                    <div
                      style={{
                        color: "#666",
                        fontSize: "12px",
                        marginTop: "4px",
                      }}
                    >
                      {/* Please select from dropdown */}
                    </div>
                  </div>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="state"
                  label="State"
                  rules={[
                    { required: true, message: "Please enter the state" },
                    // {
                    //   validator: (_, value) => {
                    //     if (value && !currentState) {
                    //       return Promise.reject(
                    //         "Please select a state from the dropdown"
                    //       );
                    //     }
                    //     return Promise.resolve();
                    //   },
                    // },
                  ]}
                >
                  <div style={{ maxWidth: "380px" }}>
                    <StateSelect
                      key={currentCountry?.id}
                      countryid={currentCountry?.id}
                      onChange={(state) => {
                        setCurrentState(state);
                        setCityDisable(
                          state.hasCities === false ? true : false
                        );
                        setCurrentCity("");
                        createForm.setFieldsValue({
                          state: state?.name || "NA",
                          city: state?.name || "NA",
                        });
                      }}
                      placeHolder="Select State"
                      disabled={stateDisable}
                    />
                    <div
                      style={{
                        color: "#666",
                        fontSize: "12px",
                        marginTop: "4px",
                      }}
                    >
                      {/* Please select from dropdown */}
                    </div>
                  </div>
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="city"
                  label="City"
                  rules={[
                    { required: true, message: "Please enter the city" },
                    // {
                    //   validator: (_, value) => {
                    //     if (value && !currentCity) {
                    //       return Promise.reject(
                    //         "Please select a city from the dropdown"
                    //       );
                    //     }
                    //     return Promise.resolve();
                    //   },
                    // },
                  ]}
                >
                  <div style={{ maxWidth: "380px" }}>
                    <CitySelect
                      key={`${currentState?.id}`}
                      countryid={currentCountry?.id}
                      stateid={currentState?.id}
                      onChange={(city) => {
                        setCurrentCity(city?.name?.length > 0 ? city : "NA");
                        createForm.setFieldsValue({ city: city?.name || "NA" });
                      }}
                      value={createForm.getFieldValue("city")}
                      placeHolder="Select City"
                      disabled={cityDisable}
                    />
                    <div
                      style={{
                        color: "#666",
                        fontSize: "12px",
                        marginTop: "4px",
                      }}
                    ></div>
                  </div>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="pincode"
                  label="Pincode"
                  rules={[
                    { required: true, message: "Please enter the pincode" },
                  ]}
                >
                  <Input placeholder="Enter pincode" className="max-w" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="coupon_code"
                  label="Coupon Code"
                  rules={[{ required: false }]}
                >
                  <Select
                    placeholder="Select coupon code"
                    className="max-w"
                    showSearch
                    optionFilterProp="label"
                    onChange={handleUserChange}
                    filterOption={(input, option) =>
                      option?.label?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {couponList.map((coupon, index) => {
                      const label = `${coupon?.code} - ₹${coupon?.discount_amount}`;

                      return (
                        <Select.Option
                          key={coupon?.id}
                          value={coupon?.code}
                          label={label}
                        >
                          {label}
                        </Select.Option>
                      );
                    })}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12} style={{ maxWidth: "380px" }}>
                <Form.Item
                  name="tip"
                  label="Tip"
                  rules={[{ required: false }]}
                  className="pay-w"
                >
                  <InputNumber
                    min={0}
                    placeholder="Enter tip"
                    className="pay-w"
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="amount"
                  label="Amount"
                  className="pay-w"
                  style={{ maxWidth: "380px" }}
                  rules={[
                    { required: true, message: "Please enter the amount" },
                  ]}
                >
                  <InputNumber
                    min={0}
                    placeholder="Enter amount"
                    className="w-100 pay-w"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="payment_gateway_id"
                  label="Payment Gateway ID"
                  rules={[
                    {
                      required: true,
                      message: "Please enter the payment gateway ID",
                    },
                  ]}
                >
                  <Input
                    placeholder="Enter payment gateway ID"
                    className="max-w"
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
            <Col span={12}>
                <Form.Item
                  name="payment_id"
                  label="Payment ID"
                  rules={[
                    {
                      required: true,
                      message: "Please enter the Payment ID",
                    },
                  ]}
                >
                  <Input
                    placeholder="Enter payment gateway ID"
                    className="max-w"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="order_date"
                  label="For Custom Order, provide Slot Date"
                  rules={[
                    {
                      required: false,
                      message: "Please select the order date",
                    },
                  ]}
                >
                  <DatePicker
                    className="max-w"
                    disabledDate={disableUnavailableDates}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Create Order
              </Button>
              <Button onClick={handleCreateCancel} style={{ marginLeft: 8 }}>
                Cancel
              </Button>
            </Form.Item>
          </Form>
        </div>

        {/* Order Details Modal */}
        {isDetailVisible && (
          <OrderDetails
            order={selectedOrder}
            onBack={() => setIsDetailVisible(false)}
          />
        )}

        {/* Order ID Modal */}
        <Modal
          title="Order Created Successfully"
          visible={isOrderIdModalVisible}
          onCancel={() => setIsOrderIdModalVisible(false)}
          footer={null}
        >
          <p>
            Order ID: <span className="id-size">{orderId}</span>
          </p>
        </Modal>

        {/* Order Table - Always visible */}
        <div style={{ marginTop: "20px" }}>
          <OrderTable ref={orderTableRef} />
        </div>
      </div>
    </>
  );
};

export default Orders;
