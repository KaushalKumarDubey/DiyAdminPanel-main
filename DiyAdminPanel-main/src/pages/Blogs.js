import React, { useState } from "react";
import { Form, Input, Button, Switch, Row, Col, message, Upload } from "antd";
import "../components/css/blogs.css";
import { createBlogAPI } from "../api/common";
import useStore from "../store/useStore";
import {
  CaretDownOutlined,
  CaretUpOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import BlogList from "../components/BlogList";
import { toast } from "react-toastify";

const { TextArea } = Input;

const Blogs = () => {
  const [form] = Form.useForm();
  const [imageData, setImageData] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const authToken = useStore((state) => state.authToken);
  const [showEditContainer, setShowEditContainer] = useState(true);
  const [refreshBlogs, setRefreshBlogs] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);

  const onFinish = async (values) => {
    setLoadingCreate(true);
    try {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("body_html", values.body_html);
      formData.append("summary_html", values.summary_html);
      formData.append("author", values.author);
      formData.append("handle", values.handle);
      formData.append("tags", values.tags);
      formData.append("is_published", values.is_published ? "true" : "false");

      if (imageFile) {
        formData.append("image", imageFile, imageFile.name);
      }

      const response = await createBlogAPI(authToken, formData);
      form.resetFields();
      setImageFile(null);
      setImageData(null);

      setRefreshBlogs((prev) => !prev);

      if (response.status === "success") {
        toast.success("Blog created successfully");
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      toast.error("Error creating blog:", error);
    } finally {
      setLoadingCreate(false);
    }
  };

  const imageUploadHandler = (file) => {
    const acceptedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!acceptedTypes.includes(file.type)) {
      toast.error(
        "Only JPEG, PNG, GIF, WebP, MP4, and WebM files are allowed."
      );
      return Upload.LIST_IGNORE;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageData(e.target.result);
    };
    reader.readAsDataURL(file);
    return false; //prevent default upload behavior
  };

  const showEditBlog = () => {
    setShowEditContainer(!showEditContainer);
  };

  const handleHandleChange = (e) => {
    const { value } = e.target;
    const formattedHandle = value.toLowerCase().replace(/\s+/g, "-");
    form.setFieldsValue({ handle: formattedHandle });
  };

  return (
    <div className="blog-form-container">
      <h2 onClick={() => showEditBlog()} className=" blog-heading">
        Create New Blog{" "}
        {showEditContainer ? <CaretUpOutlined /> : <CaretDownOutlined />}{" "}
      </h2>
      {showEditContainer && (
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          className="blog-form"
        >
          <Form.Item label="Title" name="title" rules={[{ required: true }]}>
            <Input placeholder="Enter blog title" />
          </Form.Item>

          <Form.Item
            label="Body HTML"
            name="body_html"
            rules={[{ required: true }]}
          >
            <TextArea rows={4} placeholder="<h2>Title</h2><p>Content</p>" />
          </Form.Item>

          <Form.Item
            label="Summary HTML"
            name="summary_html"
            rules={[{ required: true }]}
          >
            <Input placeholder="Enter summary" />
          </Form.Item>

          {/* Inline fields */}
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Form.Item
                label="Author"
                name="author"
                rules={[{ required: true }]}
              >
                <Input placeholder="Author name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={8}>
              <Form.Item
                label="Handle"
                name="handle"
                rules={[{ required: true }]}
              >
                <Input
                  placeholder="how-to-plan-a-trip"
                  onChange={handleHandleChange}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={8}>
              <Form.Item label="Tags" name="tags" rules={[{ required: true }]}>
                <Input placeholder="e.g., travel, planning" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Image Upload">
            <Upload
              beforeUpload={imageUploadHandler}
              showUploadList={false}
              accept="image/jpeg,image/png,image/gif,image/webp,"
            >
              <Button icon={<UploadOutlined />}>Select Image</Button>
            </Upload>
            {imageData && (
              <div style={{ marginTop: 10 }}>
                <img
                  src={imageData}
                  alt="preview"
                  style={{ maxHeight: "150px", borderRadius: "4px" }}
                />
              </div>
            )}
          </Form.Item>

          <Form.Item
            label="Is Published "
            name="is_published"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item className="blog-submit">
            <Button
              type="primary"
              htmlType="submit"
              block
              className="btn"
              loading={loadingCreate}
              disabled={loadingCreate}
            >
              Create Blog
            </Button>
          </Form.Item>
        </Form>
      )}
      <BlogList refresh={refreshBlogs} />
    </div>
  );
};

export default Blogs;
