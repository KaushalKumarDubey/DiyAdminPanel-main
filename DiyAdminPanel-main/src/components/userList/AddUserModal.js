// AddUserModal.js
import React, { useState } from "react";
import {
  Modal,
  Form,
  Input,
  Button,
  DatePicker,
  Checkbox,
  message,
  Select,
} from "antd";
import { createUserAPI } from "../../api/common";
import useStore from "../../store/useStore";
import { toast } from "react-toastify";
import { FileAddFilled } from "@ant-design/icons";

const AddUserModal = ({ onUserAdded, fetchUserList }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const authToken = useStore((state) => state.authToken);
  const [loading, setLoading] = useState(false);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleOk = async () => {
    setLoading(true);
    try {
      const values = await form.validateFields();
      const newUser = {
        first_name: values.first_name,
        last_name: values.last_name,
        mobile: values.mobile,
        email: values.email,
        password: values.password,
        above18_fair_use: values.above18_fair_use,
        dob: values.dob.format("YYYY-MM-DD"),
        address: values.address,
        pincode: values.pincode,
        role: values.role || "USER",
      };

      const res = await createUserAPI(newUser, authToken);
      if (res?.statusCode === 200 || res?.statusCode === 201) {
        toast.success("New user added successfully");
        onUserAdded({ ...newUser, key: res.data.id, id: res.data.id });
        setIsModalVisible(false);
        form.resetFields();
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      console.error("Failed to add new user:", error);
      toast.error("An error occurred while adding the user");
    } finally {
      setLoading(false);
      fetchUserList();
    }
  };

  return (
    <>
      <Button type="primary" onClick={showModal}>
        <FileAddFilled /> Add New User
      </Button>
      <Modal
        title="Add New User"
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        okText="Submit"
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="first_name"
            label="First Name"
            rules={[{ required: true, message: "Please enter first name" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="last_name"
            label="Last Name"
            rules={[{ required: true, message: "Please enter last name" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="mobile"
            label="Mobile"
            rules={[
              { required: true, message: "Please enter mobile number" },
              {
                pattern: /^\d{10}$/,
                message: "Mobile number must be 10 digits",
              },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Please enter password" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="above18_fair_use"
            valuePropName="checked"
            rules={[{ required: true, message: "Age above 18 is required" }]}
          >
            <Checkbox>Above 18 ( Age is required )</Checkbox>
          </Form.Item>
          <Form.Item
            name="dob"
            label="Date of Birth"
            rules={[{ required: true, message: "Please select date of birth" }]}
          >
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            name="role"
            label="Role"
            initialValue="USER"
            rules={[{ required: true, message: "Please select a role" }]}
          >
            <Select>
              <Select.Option value="USER">USER</Select.Option>
              <Select.Option value="ADMIN">ADMIN</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input />
          </Form.Item>
          <Form.Item
            name="pincode"
            label="Pincode"
            rules={[
              // { required: true, message: "Please enter pincode" },
              { pattern: /^\d{6}$/, message: "Pincode must be 6 digits" },
            ]}
          >
            <Input type="number" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default AddUserModal;
