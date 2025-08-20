import { Modal, Input, Row, Col, InputNumber } from "antd";

const EditCustomModal = ({
  isModalVisible,
  handleModalSubmit,
  handleModalCancel,
  formData,
  handleChange,
  handleImageUpdate,
  loading,
}) => {
  return (
    <Modal
      title="Edit Itinerary Details"
      open={isModalVisible}
      onOk={handleModalSubmit}
      onCancel={handleModalCancel}
      okText="Update"
      width={700}
      okButtonProps={{ disabled: loading }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <label>Title</label>
          <Input
            value={formData.title}
            onChange={(e) => handleChange("title", e.target.value)}
          />
        </Col>
        <Col xs={24} md={12}>
          <label>Price</label>
          <InputNumber
            type="number"
            style={{ width: "100%" }}
            min={0}
            step={0.01}
            precision={2}
            value={formData.price}
            onChange={(value) => handleChange("price", value || 0)}
          />
        </Col>

        <Col span={24}>
          <label>Description</label>
          <Input.TextArea
            rows={8}
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
          />
        </Col>

        <Col xs={24} md={24}>
          <label>Handle</label>
          <Input
            value={formData.handle}
            onChange={(e) => {
              const input = e.target.value;
              const formattedValue = input.replace(/\s+/g, "-").toLowerCase();
              handleChange("handle", formattedValue);
            }}
          />
        </Col>

        <Col xs={24} md={12}>
          <label>Upload Image</label>
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpdate(e)}
          />
        </Col>
      </Row>
    </Modal>
  );
};

export default EditCustomModal;
