import React, { useState, useEffect } from "react";
import {
  Button,
  Table,
  Modal,
  Form,
  Input,
  Spin,
  InputNumber,
  Row,
  Typography,
  Upload,
} from "antd";
import {
  EditOutlined,
  FileAddFilled,
  SearchOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import "../components/css/table.css";
import {
  createItineraryAPI,
  getItinerariesAdmin,
  updateItineraryAdmin,
} from "../api/common";
import useStore from "../store/useStore";
import "../components/css/itineraryList.css";
import { toast } from "react-toastify";
import EditCustomModal from "../components/EditCustomModal";

const CustomItineraryList = () => {
  const [dataSource, setDataSource] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(1);
  const [isEditMode, setIsEditMode] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imageUpdateFile, setImageUpdateFile] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    image_src: "",
    itinary_type: "CUSTOM",
    handle: "",
  });

  const [form] = Form.useForm();
  const authToken = useStore((state) => state.authToken);

  const stripHtmlTags = (html) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const fetchItineraries = async (
    page = 1,
    limit = pageSize,
    searchKey = ""
  ) => {
    setLoading(true);
    const offset = +((page - 1) * limit);
    const itinary_type = "CUSTOM";
    try {
      const getPayload = {
        offset,
        limit,
        itinary_type,
        ...(searchKey && { searchkey: searchKey }),
      };
      const res = await getItinerariesAdmin(authToken, getPayload);
      setDataSource(res?.data?.items || []);
      setCurrentPage(page);
      setPageSize(limit);
      setTotalItems(Math.ceil(res?.data?.total) || 0);
    } catch (e) {
      console.error("Error fetching itineraries:", e);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchItineraries(currentPage, pageSize);
  }, []);

  useEffect(() => {
    if (searchText === "") {
      fetchItineraries(1, pageSize);
    }
  }, [searchText]);

  const handleImageChange = (info) => {
    if (info?.fileList && info?.fileList.length > 0) {
      setImageFile(info?.fileList[0].originFileObj); // stores the actual File object
    } else {
      setImageFile(null);
    }
  };

  // Handle Add/Edit/Delete
  const handleAddItinerary = async (values) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("price", Number(values.price));
    formData.append("itinary_type", "CUSTOM");
    formData.append(
      "itinary_url",
      "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
    );
    const stringFields = ["title", "description", "handle"];
    stringFields.forEach((field) => {
      const value = values[field];
      if (value !== undefined && value !== null && value !== "") {
        formData.append(field, value);
      }
    });
    if (imageFile) {
      formData.append("image_src", imageFile);
    }

    try {
      const res = await createItineraryAPI(formData, authToken);
      if (res?.statusCode === 200) {
        toast.success(res?.message);
        setIsModalVisible(false);
      } else {
        toast.error(res?.message);
      }
    } catch (e) {
      console.log(e);
      toast.error("Error while creating the Custom Itinerary");
    } finally {
      fetchItineraries();
      form.resetFields();
      setLoading(false);
    }
  };

  const showAddModal = () => {
    setIsModalVisible(true);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSelectItinerary = (plan) => {
    setSelectedPlan(plan);
    setIsEditMode(true);
    setFormData({
      title: plan.title || "",
      description: plan.description || "",
      price: plan.price || "",
      image_src: plan.image_src || "",
      itinary_type: "CUSTOM",
      handle: plan.handle || "",
    });
    setIsModalVisible(true);
  };

  useEffect(() => {
    if (selectedPlan) {
      setFormData({
        title: selectedPlan.title || "",
        description: selectedPlan.description || "",
        price: selectedPlan.price || "",
        image_src: selectedPlan.image_src || "",
        itinary_type: "CUSTOM",
        handle: selectedPlan.handle || "",
      });
    }
  }, [selectedPlan]);
  const handleImageUpdate = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageUpdateFile(file); // just store the actual file
    } else {
      setImageUpdateFile(null);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleModalSubmit = async () => {
    setLoading(true);

    const formPayload = new FormData();

    for (const key in formData) {
      if (
        formData[key] !== selectedPlan[key] &&
        formData[key] !== "" &&
        formData[key] !== null &&
        formData[key] !== undefined
      ) {
        if (key === "price") {
          formPayload.append(key, Number(formData[key]));
        } else {
          formPayload.append(key, formData[key]);
        }
      }
    }
    if (imageUpdateFile) {
      formPayload.append("image_src", imageUpdateFile);
    }

    try {
      const res = await updateItineraryAdmin(
        authToken,
        formPayload,
        selectedPlan.id
      );
      if (res?.statusCode === 200) {
        toast.success("Itinerary updated successfully.");
        setIsModalVisible(false);
        fetchItineraries();
      } else {
        toast.error(res?.message);
      }
    } catch (err) {
      console.log("Failed to update itinerary.");
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (pagination) => {
    const { current, pageSize } = pagination;
    setCurrentPage(current);
    setPageSize(pageSize);
    fetchItineraries(current, pageSize, searchText);
  };

  useEffect(() => {
    if (searchText === "") {
      setCurrentPage(1);
      fetchItineraries(1, pageSize);
    }
  }, [searchText]);

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 70 },
    { title: "Title", dataIndex: "title", key: "title", width: 140 },
    { title: "Price", dataIndex: "price", key: "price", width: 70 },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      width: 350,
      render: (html) => (
        <Typography.Text>{stripHtmlTags(html)}</Typography.Text>
      ),
    },
    {
      title: "Action",
      key: "action",
      width: 110,
      render: (_, record) => (
        <Button
          type="primary"
          icon={<EditOutlined />}
          onClick={() => handleSelectItinerary(record)}
          className="mr-8"
        >
          Edit Details
        </Button>
      ),
    },
  ];

  return (
    <div className="p-16">
      <>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h2>Custom Itinerary Management </h2>
          <div style={{ display: "flex" }}>
            <Button type="primary" onClick={showAddModal}>
              <FileAddFilled /> Add Custom Itinerary
            </Button>
          </div>
        </div>

        <Row gutter={16} className="mb-4 filter-box">
          <div>
            <Form.Item>
              <Input
                placeholder="title"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    fetchItineraries(1, pageSize, searchText);
                  }
                }}
                className="blog-i-w"
                style={{ width: 200 }}
              />
              <Button
                type="primary"
                style={{ marginLeft: 8 }}
                onClick={() => fetchItineraries(1, pageSize, searchText)}
              >
                <SearchOutlined /> Search by Title
              </Button>
            </Form.Item>
          </div>
        </Row>
        <Spin spinning={loading}>
          <div style={{ width: "100%" }}>
            <Table
              scroll={{ y: "max-content" }}
              dataSource={dataSource}
              columns={columns}
              rowKey="id"
              className="responsive-table"
              pagination={
                filteredData.length > 0
                  ? false
                  : {
                      current: currentPage,
                      pageSize: pageSize,
                      total: totalItems,
                      showSizeChanger: true,
                    }
              }
              onChange={handleTableChange}
            />
          </div>
        </Spin>

        {!isEditMode ? (
          <Modal
            title="Add Custom Itinerary"
            open={isModalVisible}
            onOk={() => {
              form
                .validateFields()
                .then((values) => handleAddItinerary(values))
                .catch(console.error);
            }}
            onCancel={handleModalCancel}
            okText="Submit"
            confirmLoading={loading}
          >
            <Form form={form} layout="vertical">
              <Form.Item
                name="title"
                label="Title"
                className="iti-add-title"
                rules={[{ required: true, message: "Please enter the title!" }]}
              >
                <Input placeholder="Enter title" />
              </Form.Item>

              <Form.Item
                name="description"
                label="Description"
                className="iti-add-description"
                rules={[
                  { required: true, message: "Please enter the description!" },
                ]}
              >
                <Input.TextArea rows={4} placeholder="Enter description" />
              </Form.Item>

              <Form.Item
                name="price"
                label="Price"
                className="iti-add-price"
                rules={[
                  {
                    required: true,
                    type: "number",
                    message: "Enter a valid amount",
                  },
                ]}
              >
                <InputNumber
                  placeholder="Enter price"
                  style={{ width: "100%" }}
                />
              </Form.Item>

              <Form.Item
                name="image_src"
                label="Upload Image"
                className="iti-add-image-src"
                rules={[
                  {
                    required: true,
                    message:
                      "Acceptable image formats -.jpg,.jpeg,.png,.gif,.webp",
                  },
                ]}
              >
                <Upload
                  beforeUpload={() => false}
                  onChange={handleImageChange}
                  maxCount={1}
                  accept=".jpg,.jpeg,.png,.gif,.webp"
                >
                  <Button icon={<UploadOutlined />}>Select Image</Button>
                </Upload>
              </Form.Item>

              <Form.Item
                name="handle"
                label="Handle"
                className="iti-add-handle"
              >
                <Input
                  placeholder="Enter handle"
                  onChange={(e) => {
                    const value = e.target.value
                      .replace(/\s+/g, "-")
                      .toLowerCase();
                    form.setFieldsValue({ handle: value });
                  }}
                />
              </Form.Item>
            </Form>
          </Modal>
        ) : (
          <EditCustomModal
            isModalVisible={isModalVisible}
            handleModalSubmit={handleModalSubmit}
            handleModalCancel={() => {
              setIsModalVisible(false);
              setIsEditMode(false);
            }}
            formData={formData}
            handleChange={handleChange}
            handleImageUpdate={handleImageUpdate}
            loading={loading}
          />
        )}
      </>
    </div>
  );
};

export default CustomItineraryList;
