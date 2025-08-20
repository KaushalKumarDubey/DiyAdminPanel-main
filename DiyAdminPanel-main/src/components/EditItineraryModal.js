import React from "react";
import { Modal, Input, Select, Row, Col } from "antd";
import {
  BEST_TIME_OPTIONS,
  BUDGET_OPTIONS,
  CONTINENT_OPTIONS,
  KID_FRIENDLY_OPTIONS,
  MOOD_OPTIONS,
  NO_OF_DAYS,
} from "../data/itineraryData";

const { Option } = Select;

const EditItineraryModal = ({
  isModalVisible,
  handleModalSubmit,
  handleModalCancel,
  formData,
  handleChange,
  handleContinentChange,
  editCountry,
  handleCountryFocus,
  countrySelectEnabled,
  handleImageChange,
  loading,
  handleRemoveItinerary,
  itineraryEditDisable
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
      footer={[
        <button
          key="remove"
          type="button"
          style={{
            marginRight: 8,
            background: "#ff4d4f",
            color: "#fff",
            border: "none",
            padding: "8px 16px",
            borderRadius: 4,
            cursor: loading ? "not-allowed" : "pointer",
          }}
          onClick={handleRemoveItinerary}
          disabled={loading}
        >
          Remove Itinerary
        </button>,
        <button
          key="cancel"
          type="button"
          onClick={handleModalCancel}
          style={{
            marginRight: 8,
            padding: "8px 16px",
            borderRadius: 4,
            border: "1px solid #d9d9d9",
            background: "#fff",
            cursor: loading ? "not-allowed" : "pointer",
          }}
          disabled={loading}
        >
          Cancel
        </button>,
        <button
          key="update"
          type="button"
          onClick={handleModalSubmit}
          style={{
            background: "#1890ff",
            color: "#fff",
            border: "none",
            padding: "8px 16px",
            borderRadius: 4,
            cursor: loading ? "not-allowed" : "pointer",
          }}
          disabled={loading}
        >
          Update
        </button>,
      ]}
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

        <Col span={24}>
          <label>Description</label>
          <Input.TextArea
            rows={6}
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
          />
        </Col>

        <Col xs={24} md={12}>
          <label>Budget</label>
          <Select
            value={formData.budget}
            onChange={(val) => handleChange("budget", val)}
            allowClear
            style={{ width: "100%" }}
          >
            {BUDGET_OPTIONS.map((opt) => (
              <Option key={opt} value={opt}>
                {opt}
              </Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} md={12}>
          <label>Price</label>
          <Input
            type="number"
            value={formData.price}
            min={0}
            onChange={(e) =>
              handleChange("price", parseFloat(e.target.value) || 0)
            }
          />
        </Col>

        <Col span={24}>
          <label>Mood</label>
          <Select
            mode="multiple"
            allowClear
            style={{ width: "100%" }}
            placeholder="Select moods"
            value={formData.mood}
            onChange={(value) => handleChange("mood", value)}
          >
            {MOOD_OPTIONS.map((mood) => (
              <Option key={mood} value={mood}>
                {mood}
              </Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} md={12}>
          <label>Itinerary URL</label>
          <Input
            value={formData.itinary_url}
            onChange={(e) => handleChange("itinary_url", e.target.value)}
            disabled={ itineraryEditDisable}
          />
        </Col>

        <Col xs={24} md={12}>
          <label>Upload Image</label>
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => handleImageChange(e)}
          />
        </Col>

        <Col xs={24} md={12}>
          <label>Tags</label>
          <Input
            value={formData.tags}
            onChange={(e) => handleChange("tags", e.target.value)}
            style={{ width: "100%" }}
          />
        </Col>

        <Col xs={24} md={12}>
          <label>Continents</label>
          <Select
            mode="multiple"
            value={formData.continents}
            onChange={handleContinentChange}
            style={{ width: "100%" }}
            options={CONTINENT_OPTIONS.map((opt) => ({
              label: opt,
              value: opt,
            }))}
          />
        </Col>

        <Col xs={24} md={12}>
          <label>Countries</label>
          <Select
            mode="multiple"
            value={formData.countries}
            onFocus={handleCountryFocus}
            onChange={(vals) => handleChange("countries", vals)}
            style={{ width: "100%" }}
            options={editCountry.map((opt) => ({
              label: opt,
              value: opt,
            }))}
            disabled={!countrySelectEnabled}
            placeholder={
              !countrySelectEnabled
                ? "Select continent(s) first"
                : "Select countries"
            }
          />
        </Col>
        {/* 
        <Col xs={24} md={12}>
          <label>State</label>
          <Input
            value={formData.state}
            placeholder="Enter State"
            onChange={(e) => handleChange("state", e.target.value)}
          />
        </Col> */}

        {/* <Col xs={24} md={12}>
          <label>City</label>
          <Input
            value={formData.city}
            placeholder="Enter City"
            onChange={(e) => handleChange("city", e.target.value)}
          />
        </Col> */}

        <Col xs={24} md={12}>
          <label>Kid Friendly (Age Group)</label>
          <Select
            mode="multiple"
            value={formData.is_kid_friendly}
            onChange={(vals) => handleChange("is_kid_friendly", vals)}
            style={{ width: "100%" }}
            options={KID_FRIENDLY_OPTIONS.map((opt) => ({
              label: opt,
              value: opt,
            }))}
          />
        </Col>

        <Col xs={24} md={12}>
          <label>Best Time to Visit</label>
          <Select
            mode="multiple"
            style={{ width: "100%" }}
            placeholder="Select best time(s) to visit"
            value={formData.best_time_to_visit}
            onChange={(value) => handleChange("best_time_to_visit", value)}
          >
            {BEST_TIME_OPTIONS.map((option) => (
              <Option key={option} value={option}>
                {option}
              </Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} md={12}>
          <label>No. of Days</label>
          <Select
            style={{ width: "100%" }}
            placeholder="Select duration"
            value={formData.no_of_days}
            onChange={(value) => handleChange("no_of_days", value)}
          >
            {NO_OF_DAYS.map((option) => (
              <Option key={option} value={option}>
                {option}
              </Option>
            ))}
          </Select>
        </Col>
      </Row>
    </Modal>
  );
};

export default EditItineraryModal;
