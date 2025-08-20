import React, { useState, useEffect, useMemo } from "react";
import { Button, Card, Table, Modal, Input, message, Select, Spin } from "antd";
import {
  getPlansAPI,
  getUserTopupAPI,
  updateUserProfileAPI,
  updateUserTopupAPI,
} from "../api/common";
import useStore from "../store/useStore";
import "../components/css/user.css";
import { toast } from "react-toastify";
import { ArrowLeftOutlined } from "@ant-design/icons";

const { Option } = Select;

const UserDetails = ({ user, onBack }) => {
  const [userData, setUserData] = useState({ ...user });
  const [formData, setFormData] = useState({ ...user });
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isPlanModalVisible, setIsPlanModalVisible] = useState(false);
  const [planData, setPlanData] = useState([]);
  const [skuList, setSkuList] = useState([]);
  const [updatedSku, setUpdatedSku] = useState("");
  const [loading, setLoading] = useState(false);

  const authToken = useStore((state) => state.authToken);

  useEffect(() => {
    setUserData({ ...user });
    setFormData({ ...user });
  }, [user]);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const res = await getUserTopupAPI(authToken, user.id);
      const plans = res?.data?.map((plan) => ({
        key: plan.user_id,
        ...plan,
        is_unlimited: plan.is_unlimited ? "true" : "false",
      }));
      setPlanData(plans);
    } catch (error) {
      toast.error("Failed to fetch plans.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDetails = async () => {
    const payload = Object.keys(formData).reduce((acc, key) => {
      if (formData[key] !== user[key]) acc[key] = formData[key];
      return acc;
    }, {});

    if (!Object.keys(payload).length) {
      message.info("No changes made.");
      return setIsModalVisible(false);
    }

    try {
      setLoading(true);
      const response = await updateUserProfileAPI(user.id, payload, authToken);
      if (response.statusCode === 200) {
        toast.success("User details updated successfully!");
        setUserData({ ...userData, ...payload });
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      toast.error("Error updating user details.");
    } finally {
      setIsModalVisible(false);
      setLoading(false);
    }
  };

  const fetchSkuList = async () => {
    try {
      const response = await getPlansAPI(authToken);
      setSkuList(response?.map((plan) => ({ sku: plan.sku })));
      setIsPlanModalVisible(true);
    } catch (error) {
      toast.error("Failed to fetch SKU list.");
    }
  };

  const handleUpdateTopup = async () => {
    if (!updatedSku) {
      return message.info("Please select a SKU.");
    }
    try {
      setLoading(true);
      const payload = { user_id: user.id, sku: updatedSku };
      const response = await updateUserTopupAPI(authToken, payload);
      if (response?.statusCode === 200) {
        toast.success("Topup updated successfully!");
        fetchPlans();
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      toast.error("Error updating topup.");
    } finally {
      setIsPlanModalVisible(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, [authToken, user.id]);

  const userDetailsColumns = useMemo(
    () => [
      { title: "Label", dataIndex: "label", key: "label", width: "30%" },
      { title: "Details", dataIndex: "value", key: "value", width: "70%" },
    ],
    []
  );

  const planColumns = useMemo(
    () => [
      { title: "Views", dataIndex: "num_of_views", key: "num_of_views" },
      {
        title: "Views Left",
        dataIndex: "num_of_views_left",
        key: "num_of_views_left",
      },
      {
        title: "Downloads",
        dataIndex: "num_of_downloads",
        key: "num_of_downloads",
      },
      {
        title: "Downloads Left",
        dataIndex: "num_of_downloads_left",
        key: "num_of_downloads_left",
      },
      { title: "Unlimited", dataIndex: "is_unlimited", key: "is_unlimited" },
      { title: "Expiry", dataIndex: "expiry", key: "expiry" },
    ],
    []
  );

  const userTableData = [
    { key: "1", label: "ID", value: userData.id },
    { key: "2", label: "First Name", value: `${userData.first_name}` },
    { key: "2", label: "Last Name", value: ` ${userData.last_name}` },
    { key: "3", label: "Email", value: userData.email },
    { key: "4", label: "Mobile", value: userData.mobile || "N/A" },
    { key: "5", label: "DOB", value: userData.dob || "N/A" },
    {
      key: "6",
      label: "Address Line 1",
      value: userData.addressLine1 || "N/A",
    },
    {
      key: "7",
      label: "Address Line 2",
      value: userData.addressLine2 || "N/A",
    },
    { key: "8", label: "Address", value: userData.address || "N/A" },
    { key: "9", label: "Pincode", value: userData.pincode || "N/A" },
    { key: "10", label: "Role", value: userData.role || "USER" },
  ];

  return (
    <div className="userdetail-container">
      <div className="user-box">
        <h2>USER DETAILS</h2>
        <Button onClick={onBack}>
          {" "}
          <ArrowLeftOutlined />
          Go Back
        </Button>
      </div>

      <Card className="user-card">
        <Spin spinning={loading}>
          <Table
            dataSource={userTableData}
            columns={userDetailsColumns}
            pagination={false}
            bordered
          />
        </Spin>
        <Button
          type="primary"
          onClick={() => setIsModalVisible(true)}
          className="my-10 mr-15"
        >
          Update User Information
        </Button>
        <Button onClick={fetchSkuList} style={{}}>
          Update Topup
        </Button>
      </Card>

      <Modal
        title="Update User Details"
        visible={isModalVisible}
        onOk={handleUpdateDetails}
        onCancel={() => setIsModalVisible(false)}
        confirmLoading={loading}
        className="edit-heading"
      >
        <div className="mb-4">
          <label className="block mb-1 font-medium">First Name</label>
          <Input
            placeholder="First Name"
            value={formData.first_name}
            onChange={(e) =>
              setFormData({ ...formData, first_name: e.target.value })
            }
            className="input-t"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1 font-medium">Last Name</label>
          <Input
            placeholder="Last Name"
            value={formData.last_name}
            onChange={(e) =>
              setFormData({ ...formData, last_name: e.target.value })
            }
            className="input-t"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1 font-medium">Mobile</label>
          <Input
            placeholder="Mobile"
            value={formData.mobile}
            onChange={(e) =>
              setFormData({ ...formData, mobile: e.target.value })
            }
            className="input-t"
          />
        </div>

        <div className="mb-2">
          <label className="block mb-1 font-medium">Password</label>
          <Input.Password
            placeholder="Password"
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            className="input-t"
          />
        </div>
        <div className="mb-2">
          <label className="block mb-1 font-medium">Email</label>
          <Input
            placeholder="Email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="input-t"
          />
        </div>
        <div className="mb-2">
          <label className="block mb-1 font-medium">Role</label>
          <Select
            value={formData.role || "USER"}
            onChange={(value) => setFormData({ ...formData, role: value })}
            className="input-t "
            style={{width:"50%", padding:"0 10px"}}
          >
            <Option value="USER">USER</Option>
            <Option value="ADMIN">ADMIN</Option>
          </Select>
        </div>
      </Modal>

      {planData.length > 0 && (
        <Spin spinning={loading}>
          <h3>Plans</h3>
          <Table
            dataSource={planData}
            columns={planColumns}
            pagination={false}
            bordered
          />
        </Spin>
      )}

      <Modal
        title="Update User Topup"
        visible={isPlanModalVisible}
        onOk={handleUpdateTopup}
        onCancel={() => setIsPlanModalVisible(false)}
        confirmLoading={loading}
      >
        <Select
          placeholder="Select SKU"
          value={updatedSku}
          onChange={(value) => setUpdatedSku(value)}
          className="w-100"
        >
          {skuList.map((sku, index) => (
            <Option key={index} value={sku.sku}>
              {sku.sku}
            </Option>
          ))}
        </Select>
      </Modal>
    </div>
  );
};

export default UserDetails;
