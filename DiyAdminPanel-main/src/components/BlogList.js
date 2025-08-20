import React, { useEffect, useState } from "react";
import {
  Table,
  Input,
  Select,
  Button,
  Row,
  Pagination,
  message,
  Form,
  Modal,
  Checkbox,
} from "antd";
import useStore from "../store/useStore";
import { getAllBlogsAPI, updateBlogAPI } from "../api/common";
import "./css/blogs.css";
import { FolderOpenOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";

const { Option } = Select;

const BlogList = ({ refresh }) => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });

  const [filters, setFilters] = useState({
    search: "",
    author: "",
    tag: "",
    sort_by: "created_at",
    sort_order: "DESC",
    is_published: "",
  });
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [form] = Form.useForm();
  const authToken = useStore((state) => state.authToken);
  const [loadingUpdate, setLoadingUpdate] = useState(false);

  const fetchBlogs = async () => {
    setLoading(true);
    const queryParams = {
      page: pagination.page,
      limit: pagination.limit,
      ...filters,
    };

    // Remove keys with null, undefined, or empty string values
    const cleanedParams = Object.fromEntries(
      Object.entries(queryParams).filter(
        ([_, value]) => value !== null && value !== undefined && value !== ""
      )
    );

    try {
      const response = await getAllBlogsAPI(authToken, cleanedParams);
      if (response?.status === "success") {
        setBlogs(response?.data || []);
        setPagination((prev) => ({
          ...prev,
          total: response?.pagination?.total || 0,
        }));
      } else {
        toast.error("Error while fetching the blogs");
      }
    } catch (error) {
      toast.error("Failed to fetch blogs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [pagination.page, pagination.limit, filters, refresh]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleTableChange = (page, pageSize) => {
    setPagination({ ...pagination, page, limit: pageSize });
  };

  const formatDate = (isoDate) => {
    const date = new Date(isoDate);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Month is 0-indexed
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const selectedBlogHandler = (blog) => {
    setSelectedBlog(blog);

    form.setFieldsValue({
      id: blog?.id,
      title: blog?.title,
      body_html: blog?.body_html,
      summary_html: blog?.summary_html,
      author: blog?.author,
      handle: blog?.handle,
      tags: blog?.tags,
      image: blog?.image?.src,
      is_published: blog?.is_published,
    });
    setIsModalVisible(true);
  };

  const handleHandleChange = (e) => {
    const { value } = e.target;
    const formattedHandle = value.toLowerCase().replace(/\s+/g, "-");
    form.setFieldsValue({ handle: formattedHandle });
  };

  const onFinish = async (values) => {
    setLoadingUpdate(true);
    const id = selectedBlog?.id;
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      const original = selectedBlog?.[key];
      const isChanged =
        key === "tags"
          ? value !== original
          : key === "is_published"
          ? !!value !== !!original
          : value !== original;
      if (isChanged && value !== undefined && value !== null && value !== "") {
        formData.append(key, value);
      }
    });
    if (imageFile) {
      formData.append("image", imageFile, imageFile.name);
    }
    if (Array.from(formData.entries()).length === 0) {
      toast.info("No changes detected.");
      setIsModalVisible(false);
      setLoadingUpdate(false);
      return;
    }
    try {
      const res = await updateBlogAPI(authToken, formData, id);
      if (res?.status === "success") {
        toast.success("Blog updated successfully.");
      } else {
        toast.error(res?.message);
      }
    } catch (e) {
      toast.error("Something went wrong during update.");
      console.error(e);
    }
    setIsModalVisible(false);
    setImageFile(null);
    fetchBlogs();
    setLoadingUpdate(false);
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id" },
    { title: "Title", dataIndex: "title", key: "title" },
    { title: "Author", dataIndex: "author", key: "author" },
    { title: "Tag", dataIndex: "tags", key: "tags" },
    {
      title: "Published",
      dataIndex: "is_published",
      key: "is_published",
      render: (val) => (val ? "Yes" : "No"),
    },
    {
      title:
        filters.sort_by === "created_at"
          ? "Created At"
          : filters.sort_by === "updated_at"
          ? "Updated At"
          : filters.sort_by === "published_at"
          ? "Published At"
          : "Created At",
      dataIndex: filters.sort_by, // dynamically bind to selected sort field
      key: filters.sort_by,
      render: (val) => formatDate(val),
    },

    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <>
          <Button
            type="primary"
            icon={<FolderOpenOutlined />}
            onClick={() => selectedBlogHandler(record)}
            className="mr-8"
          >
            Edit Details
          </Button>
        </>
      ),
    },
  ];

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">LIST OF BLOGS</h2>

      <Form form={form} layout="horizontal" className="filter-content">
        <Row gutter={16} className="mb-4 filter-box">
          <div>
            <Form.Item label="Search">
              <Input
                placeholder="title or content"
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="blog-i-w"
              />
            </Form.Item>
          </div>
          <div>
            <Form.Item label="Author">
              <Input
                placeholder="Author"
                value={filters.author}
                onChange={(e) => handleFilterChange("author", e.target.value)}
                className="blog-i-w"
              />
            </Form.Item>
          </div>
          <div>
            <Form.Item label="Tag">
              <Input
                placeholder="Tag"
                value={filters.tag}
                onChange={(e) => handleFilterChange("tag", e.target.value)}
                className="blog-i-w"
              />
            </Form.Item>
          </div>
        </Row>
        <div className="mb-4 filter-box">
          <div>
            <Select
              style={{ width: "100%" }}
              value={filters.sort_by}
              onChange={(value) => handleFilterChange("sort_by", value)}
              className="blog-i-w"
            >
              <Option value="created_at">Created At</Option>
              <Option value="updated_at">Updated At</Option>
              <Option value="published_at">Published At</Option>
              <Option value="title">Title</Option>
            </Select>
          </div>
          <div>
            <Select
              style={{ width: "100%" }}
              value={filters.sort_order}
              onChange={(value) => handleFilterChange("sort_order", value)}
              className="blog-i-w"
            >
              <Option value="DESC">Descending</Option>
              <Option value="ASC">Ascending</Option>
            </Select>
          </div>
          <div>
            <Select
              style={{ width: "100%" }}
              value={filters.is_published}
              onChange={(value) => handleFilterChange("is_published", value)}
              placeholder="Published"
              className="blog-i-w"
            >
              <Option value="">All</Option>
              <Option value={true}>Published</Option>
              <Option value={false}>Unpublished</Option>
            </Select>
          </div>
        </div>
      </Form>
      <Table
        columns={columns}
        dataSource={blogs}
        loading={loading}
        rowKey={(record) => record.id}
        pagination={false}
      />

      <Modal
        title="EDIT BLOG DETAILS"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          style={{ width: "100%" }}
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: "Title is required" }]}
            style={{ width: "100%" }}
            className="full-width-form-item"
          >
            <Input className="full-width-form-item" />
          </Form.Item>

          <Form.Item
            label="Body HTML"
            name="body_html"
            rules={[{ required: true, message: "Body content is required" }]}
            style={{ width: "100%" }}
            className="full-width-form-item"
          >
            <Input.TextArea rows={10} />
          </Form.Item>

          <Form.Item
            label="Summary HTML"
            name="summary_html"
            style={{ width: "100%" }}
            className="full-width-form-item"
          >
            <Input className="full-width-form-item" />
          </Form.Item>
          <Form.Item
            label="Author"
            name="author"
            style={{ width: "100%" }}
            className="full-width-form-item"
          >
            <Input className="full-width-form-item" />
          </Form.Item>
          <Form.Item
            label="Handle"
            name="handle"
            style={{ width: "100%" }}
            className="full-width-form-item"
          >
            <Input
              className="full-width-form-item"
              onChange={handleHandleChange}
            />
          </Form.Item>
          <Form.Item
            label="Tags"
            name="tags"
            style={{ width: "100%" }}
            className="full-width-form-item"
          >
            <Input className="full-width-form-item" />
          </Form.Item>

          <Form.Item label="Upload New Image">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setImageFile(file);

                  // Preview the new image
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setSelectedBlog((prev) => ({
                      ...prev,
                      previewImage: reader.result, // temp preview image
                    }));
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
            <div style={{ marginTop: 10 }}>
              {selectedBlog?.previewImage ? (
                <img
                  src={selectedBlog.previewImage}
                  alt="new preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "150px",
                    borderRadius: "4px",
                  }}
                />
              ) : selectedBlog?.image?.src ? (
                <img
                  src={selectedBlog.image.src}
                  alt="existing"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "150px",
                    borderRadius: "4px",
                  }}
                />
              ) : null}
            </div>
          </Form.Item>

          <Form.Item
            name="is_published"
            valuePropName="checked"
            getValueFromEvent={(e) => e.target.checked}
          >
            <Checkbox>Is Published ( Mark ✓ )</Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loadingUpdate}
              disabled={loadingUpdate}
            >
              Save Changes
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <div className="flex justify-between items-center mt-4 pagination-box">
        <Pagination
          current={pagination.page}
          pageSize={pagination.limit}
          total={pagination.total}
          onChange={handleTableChange}
          showSizeChanger={false}
        />
        <div className="flex items-center gap-2">
          <span className="font-medium">Show:</span>
          <Select
            value={pagination.limit}
            onChange={(value) =>
              setPagination((prev) => ({ ...prev, page: 1, limit: value }))
            }
            style={{ width: 80, margin: "0 5px" }}
          >
            <Option value={10}>10</Option>
            <Option value={25}>25</Option>
            <Option value={50}>50</Option>
            <Option value={100}>100</Option>
          </Select>
          <span className="font-medium">per page</span>
        </div>
      </div>
    </div>
  );
};

export default BlogList;
{
  /* <Modal
        title="Edit Itinerary Details"
        open={isModalVisible}
        onOk={handleModalSubmit}
        onCancel={handleModalCancel}
        okText="Update"
        width={700}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label>Title</label>
            <Input
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
            />
          </div>

          <div>
            <label>Handle</label>
            <Input
              value={formData.handle}
              onChange={(e) => handleChange("handle", e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <label>Description</label>
            <Input.TextArea
              rows={2}
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>

          <div>
            <label>Budget</label>
            <Select
              value={formData.budget}
              onChange={(val) => handleChange("budget", val)}
              allowClear
            >
              {BUDGET_OPTIONS.map((opt) => (
                <Option key={opt} value={opt}>
                  {opt}
                </Option>
              ))}
            </Select>
          </div>

          <div>
            <label>Price</label>
            <Input
              type="number"
              value={formData.price}
              onChange={(e) => handleChange("price", e.target.value)}
            />
          </div>

          <div>
            <label>Mood</label>
            <Select
              mode="tags"
              value={formData.mood?.split(",") || []}
              onChange={(vals) => handleChange("mood", vals.join(","))}
            ></Select>
          </div>

          <div>
            <label>Kid Friendly</label>
            <Select
              value={formData.is_kid_friendly}
              onChange={(val) => handleChange("is_kid_friendly", val)}
              allowClear
            >
              {KID_FRIENDLY_OPTIONS.map((opt) => (
                <Option key={opt} value={opt}>
                  {opt}
                </Option>
              ))}
            </Select>
          </div>

          <div>
            <label>Itinerary URL</label>
            <Input
              value={formData.itinary_url}
              onChange={(e) => handleChange("itinary_url", e.target.value)}
            />
          </div>

          <div>
            <label>Image URL</label>
            <Input
              value={formData.image_src}
              onChange={(e) => handleChange("image_src", e.target.value)}
            />
          </div>

          <div>
            <label>Tags</label>
            <Select
              mode="tags"
              value={formData.tags?.split(",") || []}
              onChange={(vals) => handleChange("tags", vals.join(","))}
            />
          </div>

          <div>
            <label>Continents</label>
            <Input
              value={formData.continents}
              onChange={(e) => handleChange("continents", e.target.value)}
            />
          </div>

          <div>
            <label>Countries</label>
            <Select
              mode="tags"
              value={formData.countries || []}
              onChange={(vals) => handleChange("countries", vals.join(","))}
            />
          </div>

          <div>
            <label>State</label>
            <Input
              value={formData.state}
              onChange={(e) => handleChange("state", e.target.value)}
            />
          </div>

          <div>
            <label>City</label>
            <Input
              value={formData.city}
              onChange={(e) => handleChange("city", e.target.value)}
            />
          </div>

          <div>
            <label>Best Time to Visit</label>
            <Input
              value={formData.best_time_to_visit}
              onChange={(e) =>
                handleChange("best_time_to_visit", e.target.value)
              }
            />
          </div>

          <div>
            <label>No. of Days</label>
            <Input
              value={formData.no_of_days}
              onChange={(e) => handleChange("no_of_days", e.target.value)}
            />
          </div>

          <div>
            <label>Itinerary Type</label>
            <Select
              value={formData.itinary_type}
              onChange={(val) => handleChange("itinary_type", val)}
              allowClear
            >
              {ITINERARY_TYPES.map((opt) => (
                <Option key={opt} value={opt}>
                  {opt}
                </Option>
              ))}
            </Select>
          </div>
        </div>
      </Modal> */
}
