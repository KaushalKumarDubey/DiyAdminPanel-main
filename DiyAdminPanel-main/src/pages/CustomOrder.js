import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  message,
  Form,
  Input,
  Modal,
  InputNumber,
  Spin,
} from "antd";
import { EditOutlined } from "@ant-design/icons";
import {
  addCustomItinerary,
  editCustomItinerary,
  getCustomList,
  getCustomListById,
  getSlotLimitsAPI,
  updateSlotLimitAPI,
} from "../api/common"; // Import addPlanAPI
import useStore from "../store/useStore";
import { toast } from "react-toastify";

const CustomOrder = () => {
  const [filteredData, setFilteredData] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form] = Form.useForm();

  const authToken = useStore((state) => state.authToken);

  const fetchCustomSlot = async () => {
    setLoading(true);
    try {
      const res = await getSlotLimitsAPI(authToken);
      const availableSlots = res?.data.map((slot) => ({
        key: slot.id,
        // id: slot.id,
        days: slot.day,
        limit: slot?.limit,
      }));
      setFilteredData(availableSlots);
    } catch (error) {
      console.error("Failed to fetch custom slot limits:", error);
    } finally {
      setLoading(false);
    }
  };

  const showModal = (record) => {
    setSelectedRow(record);
    setIsModalVisible(true);
    form.setFieldsValue({
      days: record.days,
      limit: record.limit,
    });
  };
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const limitPayload = {
        day: selectedRow.days,
        limit: values?.limit,
      };

      const res = await updateSlotLimitAPI(limitPayload, authToken);

      if (res?.statusCode === 200) {
        toast.success("Slot limit updated successfully");
        setFilteredData((prev) =>
          prev.map((item) =>
            item.id === selectedRow.id ? { ...item, limit: values.limit } : item
          )
        );
        form.resetFields();
        fetchCustomSlot();
      }
    } catch (error) {
      toast.error("An error occurred while updating the custom slot");
    } finally {
      setIsModalVisible(false);
    }
  };

  useEffect(() => {
    fetchCustomSlot();
  }, [authToken]);

  const columns = [
    // { title: "ID", dataIndex: "id", key: "id", width: 100 },
    { title: "Days", dataIndex: "days", key: "days" },
    { title: "Slots Limit", dataIndex: "limit", key: "limit" },

    {
      title: "ACTION",
      key: "action",
      render: (text, record) => (
        <>
          <Button
            type="primary"
            onClick={() => showModal(record)}
            icon={<EditOutlined />}
            style={{ marginRight: "8px" }}
          >
            Update Limit
          </Button>
          {/* <Button
            type="danger"
            onClick={() => handleDelete(record)}
            icon={<DeleteOutlined />}
          >
            Delete
          </Button> */}
        </>
      ),
    },
  ];

  return (
    <div>
      <>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h2>CUSTOMIZE SLOTS</h2>
          {/* <Button onClick={()=>addCustomItem()} >Add Custom Itinerary</Button>
          <Button onClick={()=>editCustomItem()} >EDIT Custom Itinerary</Button>
          <Button onClick={()=>getCustomItinerary()} >GET Custom Itinerary</Button>
          <Button onClick={()=>getCustomItineraryById()} >GET Custom id 63</Button> */}
        </div>
        <Spin spinning={loading}>
          <Table dataSource={filteredData} columns={columns} />
        </Spin>
        <Modal
          title="Update Custom Slot Limit"
          visible={isModalVisible}
          onOk={handleOk}
          onCancel={handleCancel}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="days"
              label="Day"
              rules={[{ required: true, message: "Enter the day" }]}
            >
              <Input placeholder="Enter the day" />
            </Form.Item>
            <Form.Item
              name="limit"
              label="Limit"
              rules={[{ required: true, message: "Enter the new Limit" }]}
            >
              <InputNumber
                min={0}
                placeholder="Enter the new Limit"
                className="w-100"
              />
            </Form.Item>
          </Form>
        </Modal>
      </>
    </div>
  );
};

export default CustomOrder;
