import React, { useEffect, useState } from "react";
import { Form, Input, Button, message, Checkbox, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import "../components/css/signIn.css";

import useStore from "../store/useStore";
import { loginAPI } from "../api/common";
import { toast } from "react-toastify";

const SignIn = () => {
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const navigate = useNavigate();
  const setAuthToken = useStore((state) => state.setAuthToken);
  const clearAuthToken = useStore((state) => state.clearAuthToken);
  const [form] = Form.useForm();

  useEffect(() => {
    clearAuthToken();

    // Retrieve saved credentials from local storage
    const savedEmail = localStorage.getItem("emailId");
    const savedPassword = localStorage.getItem("password");
    if (savedEmail && savedPassword) {
      form.setFieldsValue({
        email: savedEmail,
        password: savedPassword,
      });
      setRememberMe(true);
    }
  }, [clearAuthToken, form]);

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const responseData = await loginAPI({
        email: values.email,
        password: values.password,
      });

      if (responseData?.statusCode === 200) {
        const { access_token } = responseData?.data;
        setAuthToken(`Bearer ${access_token}`);

        // Save credentials if Remember Me is checked
        if (rememberMe) {
          localStorage.setItem("emailId", values.email);
          localStorage.setItem("password", values.password);
        } else {
          localStorage.removeItem("emailId");
          localStorage.removeItem("password");
        }

        // Redirect user after successful login
        const redirectTo = localStorage.getItem("redirectAfterLogin");
        if (redirectTo) {
          localStorage.removeItem("redirectAfterLogin");
          navigate(redirectTo);
        } else {
          navigate("/");
        }
      } else {
        toast.error(responseData?.message || "Invalid email or password");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Spin spinning={loading}>
        <div
          className="container"
          style={{ backgroundImage: "url('/images/bg.jpg')" }}
        ></div>

        <div className="signin-container">
          <img src="images/logo.png" alt="Logo" className="logo" />
          <span className="heading-label">Hello! Let's Get Started</span>
          <span className="desc-label f-16">Sign In to Continue.</span>
          <Form
            form={form}
            name="signin-form"
            className="centered-form"
            onFinish={handleLogin}
            initialValues={{
              remember: rememberMe,
            }}
          >
            <Form.Item
              name="email"
              rules={[
                {
                  required: true,
                  type: "email",
                  message: "Please enter your Email!",
                },
              ]}
            >
              <Input placeholder="Email ID" className="login-input h-2" />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: "Please enter your password!" },
              ]}
            >
              <Input.Password
                placeholder="Password"
                className="login-input h-2"
              />
            </Form.Item>

            <Form.Item>
              <Checkbox
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              >
                Remember me
              </Checkbox>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                className="signin-button custom-btn-label f-16"
              >
                Sign In
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Spin>
    </div>
  );
};

export default SignIn;
