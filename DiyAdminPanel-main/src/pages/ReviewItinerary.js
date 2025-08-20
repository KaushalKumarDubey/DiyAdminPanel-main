import React, { useState } from "react";
import {
  Table,
  Button,
  message,
  Form,
  Input,
  Radio,
  Modal,
  InputNumber,
  Checkbox,
  Spin,
} from "antd";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { updateReviewAPI, getReviewsAPI } from "../api/common";
import useStore from "../store/useStore";
import "../components/css/review.css";
import { toast } from "react-toastify";

const ReviewItinerary = () => {
  const [filteredData, setFilteredData] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();

  const authToken = useStore((state) => state.authToken);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const values = await form.validateFields();
      const productId = values.product_id;
      const isPublished = values.is_published;
      const sort = values.sort || "asc"; // Default to "asc"

      const res = await getReviewsAPI(
        "ITINARY",
        productId,
        isPublished,
        sort,
        authToken
      );

      const reviewData = res?.data?.map((review) => ({
        key: review?.id,
        id: review?.id,
        rating: review?.rating,
        product_id: review?.product_id,
        description: review?.description,
        media_url: review?.media_url,
        youtube_url: review?.youtube_url,
        is_published: review?.is_published ? "Yes" : "No",
        name: review?.name,
        email: review?.email,
      }));

      toast.success(res?.message);
      setFilteredData(reviewData);
    } catch (error) {
      toast.error("Failed to fetch reviews");
    } finally {
      setLoading(false);
    }
  };

  const handleEditReview = (record) => {
    setSelectedPlan(record);
    setIsModalVisible(true);
    form.setFieldsValue({
      id: record.id,
      name: record.name,
      email: record.email,
      description: record.description,
      rating: record.rating,
      is_published: record.is_published === "Yes",
    });
  };

  const handleUpdateReview = async () => {
    setLoading(true);
    try {
      const values = await form.validateFields();
      const reviewPayload = {
        // id: values.id,
        name: values.name,
        email: values.email,
        description: values.description,
        rating: values.rating,
        is_published: values.is_published,
      };

      const res = await updateReviewAPI(
        selectedPlan?.id,
        reviewPayload,
        authToken
      );

      if (res?.statusCode === 200 || res?.statusCode === 200) {
        toast.success("Review updated successfully");
        fetchReviews(); // Refresh the review list
        setIsModalVisible(false);
        form.resetFields();
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      toast.error("An error occurred while updating the review");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: "20px" },
    { title: "Product ID", dataIndex: "product_id", key: "product_id" },
    { title: "Rating", dataIndex: "rating", key: "rating", width: "20px" },
    { title: "Description", dataIndex: "description", key: "description" },
    { title: "Image/Video", dataIndex: "media_url", key: "media_url" },
    { title: "Youtube URL", dataIndex: "youtube_url", key: "youtube_url" },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Published", dataIndex: "is_published", key: "is_published" },
    {
      title: "Action",
      key: "action",
      render: (text, record) => (
        <Button
          type="primary"
          onClick={() => handleEditReview(record)}
          icon={<EditOutlined />}
        >
          Edit Review
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h2> PREMADE AND CUSTOM ITINERARY REVIEWS</h2>
      <Form form={form} layout="horizontal">
        <Form.Item label="Product Type">
          <Input value="ITINERARY" disabled />
        </Form.Item>
        <Form.Item
          name="product_id"
          label="Product ID"
          rules={[{ required: true, message: "Enter the product ID" }]}
        >
          <Input placeholder="Enter the product ID" />
        </Form.Item>
        <Form.Item
          name="is_published"
          valuePropName="checked"
          initialValue={false}
        >
          <Checkbox>Is Published ( Mark ✓ )</Checkbox>
        </Form.Item>
        <Form.Item label="Sort Method" name="sort" initialValue="asc">
          <Radio.Group>
            <Radio value="asc">Ascending</Radio>
            <Radio value="desc">Descending</Radio>
          </Radio.Group>
        </Form.Item>
        <div style={{ marginTop: "20px", gap: "20px", display: "flex" }}>
          <Button onClick={() => form.resetFields()} icon={<DeleteOutlined />}>
            Reset
          </Button>
          <Button type="primary" onClick={fetchReviews}>
            Submit
          </Button>
        </div>
      </Form>
      {filteredData?.length > 0 ? (
        <>
          <h2 style={{ marginTop: "30px" }}>Review List</h2>
          <Spin spinning={loading}>
            <Table dataSource={filteredData} columns={columns} />
          </Spin>
          <Modal
            title="Edit Review"
            visible={isModalVisible}
            onOk={handleUpdateReview}
            onCancel={() => setIsModalVisible(false)}
            okText="Submit"
            confirmLoading={loading}
          >
            <Form form={form} layout="vertical">
              <Form.Item
                name="id"
                label="ID"
                rules={[{ required: true, message: "Enter the product ID" }]}
              >
                <Input disabled />
              </Form.Item>
              <Form.Item
                name="name"
                label="Name"
                rules={[{ required: true, message: "Enter the name" }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ required: true, message: "Enter email" }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="description"
                label="Description"
                rules={[{ required: true, message: "Enter description" }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="rating"
                label="Rating"
                rules={[{ required: true, message: "Enter rating" }]}
              >
                <InputNumber min={0} max={5} />
              </Form.Item>
              <Form.Item name="is_published" valuePropName="checked">
                <Checkbox>Is Published ( Mark ✓ )</Checkbox>
              </Form.Item>
            </Form>
          </Modal>
        </>
      ) : (
        <div className="empty-review">
          <p>No review exists</p>
        </div>
      )}
    </div>
  );
};

export default ReviewItinerary;
