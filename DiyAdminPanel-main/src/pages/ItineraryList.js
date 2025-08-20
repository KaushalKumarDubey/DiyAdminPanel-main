import React, { useState, useEffect, useMemo } from "react";
import {
  Button,
  Table,
  Modal,
  Form,
  Input,
  Spin,
  Select,
  InputNumber,
  Row,
  message,
  Upload,
} from "antd";
import {
  FileAddFilled,
  FolderOpenOutlined,
  SearchOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import "../components/css/table.css";
import {
  createItineraryAPI,
  getItinerariesAdmin,
  getItineraryById,
} from "../api/common";
import useStore from "../store/useStore";
import ItineraryDetails from "../components/ItineraryDetails";
import "../components/css/itineraryList.css";

import {
  BEST_TIME_OPTIONS,
  BUDGET_OPTIONS,
  CONTINENT_API_MAP,
  CONTINENT_OPTIONS,
  KID_FRIENDLY_OPTIONS,
  MOOD_OPTIONS,
  NO_OF_DAYS,
} from "../data/itineraryData";
import { toast } from "react-toastify";
import { getCountriesByContinent } from "../components/utils/CountryList";
import { useNavigate } from "react-router-dom";
const ItineraryList = () => {
  const [dataSource, setDataSource] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [searchText, setSearchText] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(1);
  const [countryList, setCountryList] = useState(null);
  const [selectedContinents, setSelectedContinents] = useState([]);
  const [imageFile, setImageFile] = useState(null);

  const [form] = Form.useForm();
  const authToken = useStore((state) => state.authToken);
  const navigate = useNavigate();

  const fetchItineraries = async (
    page = 1,
    limit = pageSize,
    searchKey = ""
  ) => {
    setLoading(true);
    const offset = +((page - 1) * limit);
    const itinary_type = "PREMADE";
    try {
      const getPayload = {
        offset,
        limit,
        itinary_type,
        ...(searchKey && { searchkey: searchKey }),
      };
      const res = await getItinerariesAdmin(authToken, getPayload);
      setDataSource(res?.data?.items);
      setCurrentPage(page);
      setPageSize(limit);
      setTotalItems(Math.ceil(res?.data?.total / limit) || 0);
    } catch (e) {
      console.error("Error fetching itineraries:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleContinentChange = async (selectedContinents) => {
    setSelectedContinents(selectedContinents);
    if (!selectedContinents || selectedContinents.length === 0) {
      setCountryList([]);
      return;
    }
    try {
      let allCountries = [];

      for (const continent of selectedContinents) {
        const apiContinent = CONTINENT_API_MAP[continent];
        if (!apiContinent) continue;
        const countries = await getCountriesByContinent(apiContinent);
        allCountries.push(...countries);
      }

      const unique = [...new Set(allCountries)].sort();
      setCountryList(unique);
    } catch (error) {
      console.error("Error in handleContinentChange:", error);
    }
  };
  const handleCountryFocus = () => {
    if (selectedContinents.length === 0) {
      message.warning("Please select at least one continent first.");
    }
  };
  useEffect(() => {
    fetchItineraries(currentPage, pageSize);
  }, []);
  const sortedData = useMemo(
    () => [...dataSource].sort((a, b) => b.id - a.id),
    [dataSource]
  );

  const handleSearch = async (e) => {
    const query = e.target.value.trim();
    setSearchId(query);

    if (!query) {
      setFilteredData([]);
      return;
    }

    if (!isNaN(query)) {
      try {
        setLoading(true);
        const res = await getItineraryById(Number(query), authToken);
        const item = res?.data?.item || res?.data;

        if (item) {
          setFilteredData([item]);
        } else {
          setFilteredData([]);
        }
      } catch (e) {
        console.error("Error fetching itinerary by ID:", e);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (searchText === "") {
      fetchItineraries(1, pageSize);
    }
  }, [searchText]);

  const handleImageChange = (info) => {
    if (info.fileList && info.fileList.length > 0) {
      setImageFile(info.fileList[0].originFileObj); // stores the actual File object
    } else {
      setImageFile(null);
    }
  };

  const handleAddItinerary = async (values) => {
    const formData = new FormData();
    formData.append("price", Number(values.price));
    formData.append("itinary_type", "PREMADE");

    if (Array.isArray(values.mood) && values.mood.length > 0) {
      formData.append("mood", values.mood.join(", "));
    }
    if (
      Array.isArray(values.best_time_to_visit) &&
      values.best_time_to_visit.length > 0
    ) {
      formData.append("best_time_to_visit", values.best_time_to_visit);
    }

    const arrayFields = ["is_kid_friendly", "continents", "countries"];
    arrayFields.forEach((field) => {
      const value = values[field];
      if (Array.isArray(value) && value.length > 0) {
        value.forEach((item) => {
          if (item !== "" && item !== null && item !== undefined) {
            formData.append(field, item);
          }
        });
      }
    });
    const stringFields = [
      "title",
      "description",
      "budget",
      "link",
      "itinary_url",
      "kid_friendly",
      "tags",
      "state",
      "city",
      "no_of_days",
      "handle",
    ];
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
        setImageFile(null);
        navigate("/itineraries");
      } else {
        toast.error(res?.message);
      }
    } catch (e) {
      console.log(e);
    } finally {
      fetchItineraries();
      form.resetFields();
    }
  };

  const showAddModal = () => setIsModalVisible(true);

  const handleModalCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSelectItinerary = (plan) => {
    setSelectedPlan(plan);
    setIsDetailVisible(true);
  };

  const handleBackToList = () => {
    setIsDetailVisible(false);
    setSelectedPlan(null);
    fetchItineraries();
  };

  // Table Columns
  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 90 },
    { title: "Title", dataIndex: "title", key: "title" },
    { title: "Handle", dataIndex: "handle", key: "handle" },
    { title: "Price", dataIndex: "price", key: "price" },
    { title: "Budget", dataIndex: "budget", key: "budget" },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <>
          <Button
            type="primary"
            icon={<FolderOpenOutlined />}
            onClick={() => handleSelectItinerary(record)}
            className="mr-8"
          >
            View & Edit
          </Button>
        </>
      ),
    },
  ];

  return (
    <div className="p-16">
      {isDetailVisible ? (
        <ItineraryDetails
          planData={sortedData}
          itineraryId={selectedPlan?.id}
          onBack={handleBackToList}
          plan={selectedPlan}
          fetchPlans={fetchItineraries}
        />
      ) : (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h2>Premade Itinerary Management</h2>
            <div style={{ display: "flex", gap: "10px" }}>
              <Button type="primary" onClick={showAddModal}>
                <FileAddFilled /> Add Premade Itinerary
              </Button>
            </div>
          </div>

          <Row gutter={16} className="mb-4 filter-box">
            <div>
              <Form.Item label="Search by ID">
                <Input
                  placeholder="Premade ID "
                  value={searchId}
                  onChange={handleSearch}
                  className="blog-i-w"
                />
              </Form.Item>
            </div>
            <div>
              <Form.Item label="Search by Title">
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
                  <SearchOutlined /> Search
                </Button>
              </Form.Item>
            </div>
          </Row>
          <Spin spinning={loading}>
            <Table
              dataSource={
                filteredData.length > 0 || searchId ? filteredData : sortedData
              }
              columns={columns}
              rowKey="id"
              className="responsive-table"
              pagination={
                filteredData.length > 0 || searchId
                  ? false
                  : {
                      current: currentPage,
                      pageSize: pageSize,
                      total: totalItems,
                      showSizeChanger: true,
                      onChange: (page, pageSize) => {
                        fetchItineraries(page, pageSize);
                      },
                    }
              }
            />
          </Spin>

          <Modal
            title="Add Itinerary"
            open={isModalVisible}
            onOk={() => {
              form
                .validateFields()
                .then((values) => handleAddItinerary(values))
                .catch(console.error);
            }}
            onCancel={handleModalCancel}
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
                name="handle"
                label="Handle"
                className="iti-add-handle"
                rules={[{ required: true, message: "Enter a valid URL!" }]}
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

              <Form.Item
                name="description"
                label="Description"
                className="iti-add-description"
                rules={[
                  { required: true, message: "Provide the description!" },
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
                    message: "Enter a valid number",
                  },
                ]}
              >
                <InputNumber
                  min={0}
                  placeholder="Enter price"
                  style={{ width: "100%" }}
                />
              </Form.Item>

              <Form.Item
                name="itinary_url"
                label="Itinerary URL"
                className="iti-add-link"
                rules={[
                  {
                    required: true,
                    type: "url",
                    message: "Enter a valid URL!",
                  },
                ]}
              >
                <Input placeholder="Enter Itinerary URL" />
              </Form.Item>

              <Form.Item
                name="budget"
                label="Budget"
                className="iti-add-budget"
              >
                <Select placeholder="Select budget">
                  {BUDGET_OPTIONS.map((item) => (
                    <Select.Option key={item} value={item}>
                      {item}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="is_kid_friendly"
                label="Kid Friendly"
                className="iti-add-kid-friendly"
              >
                <Select mode="multiple" placeholder="Select age range">
                  {KID_FRIENDLY_OPTIONS.map((item) => (
                    <Select.Option key={item} value={item}>
                      {item}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item name="mood" label="Mood" className="iti-add-mood">
                <Select mode="multiple" placeholder="Select mood(s)">
                  {MOOD_OPTIONS.map((m) => (
                    <Select.Option key={m} value={m}>
                      {m}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="image_src"
                label="Upload Image"
                className="iti-add-image-src"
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

              <Form.Item name="tags" label="Tags" className="iti-add-tags">
                <Input placeholder="Enter tag" />
              </Form.Item>

              <Form.Item
                name="continents"
                label="Continents"
                className="iti-add-continents"
              >
                <Select
                  mode="multiple"
                  placeholder="Select continent(s)"
                  onChange={handleContinentChange}
                >
                  {CONTINENT_OPTIONS.map((c) => (
                    <Select.Option key={c} value={c}>
                      {c}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="countries"
                label="Country"
                className="iti-add-continents"
              >
                <Select
                  mode="multiple"
                  placeholder="Select Country"
                  disabled={selectedContinents.length === 0}
                  onFocus={handleCountryFocus}
                >
                  {countryList?.map((c) => (
                    <Select.Option key={c} value={c}>
                      {c}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              {/* <Form.Item name="state" label="State" className="iti-add-state">
                <Input placeholder="Enter state(s)" />
              </Form.Item>

              <Form.Item name="city" label="City" className="iti-add-city">
                <Input placeholder="Enter city(s)" />
              </Form.Item> */}

              <Form.Item
                name="best_time_to_visit"
                label="Best Time to Visit"
                className="iti-add-best-time"
              >
                <Select mode="multiple" placeholder="Select months">
                  {BEST_TIME_OPTIONS.map((month) => (
                    <Select.Option key={month} value={month}>
                      {month}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="no_of_days"
                label="No. of Days"
                className="iti-add-days"
              >
                <Select placeholder="Select duration(s)">
                  {NO_OF_DAYS.map((range) => (
                    <Select.Option key={range} value={range}>
                      {range}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              {/* <Form.Item
                label="Itinerary Type"
                name="itinary_type"
                rules={[{ required: true }]}
              >
                <Select placeholder="Select type">
                  <Option value="PREMADE">PREMADE</Option>
                  <Option value="CUSTOM">CUSTOM</Option>
                </Select>
              </Form.Item> */}
            </Form>
          </Modal>
        </>
      )}
    </div>
  );
};

export default ItineraryList;
