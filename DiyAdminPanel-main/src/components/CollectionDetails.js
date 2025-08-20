import React, { useState } from "react";
import { Button, Card, Modal, Form, Input, Switch, Select, Space } from "antd";
import {
  EditOutlined,
  ArrowLeftOutlined,
  PlusOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { getCollectionsApi, updateCollectionAPI } from "../api/common";
import { toast } from "react-toastify";
import useStore from "../store/useStore";
import collectionOptions from "../data/collectionOptions";

const { Option } = Select;

const CollectionDetails = ({ collection, onBack, onEdit, onUpdate }) => {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [rules, setRules] = useState(
    collection.rules || [{ column: "title", relation: "equals", condition: "" }]
  );
  const authToken = useStore((state) => state.authToken);

  const getRelationOptions = (column) => {
    switch (column) {
      case "title":
        return [
          { value: "equals", label: "Equals" },
          { value: "contains", label: "Contains" },
        ];
      case "country":
        return [{ value: "equals", label: "Equals" }];
      case "continent":
        return [{ value: "equals", label: "Equals" }];
      case "price":
        return [
          { value: "greater_than", label: "Greater Than" },
          { value: "less_than", label: "Less Than" },
        ];
      case "budget":
        return [{ value: "equals", label: "Equals" }];
      case "tags":
        return [{ value: "contains", label: "Contains" }];
      case "is_kid_friendly":
        return [{ value: "contains", label: "Contains" }];
      case "best_time":
        return [{ value: "contains", label: "Contains" }];
      case "no_of_days":
        return [
          { value: "equals", label: "Equals" },
          { value: "contains", label: "Contains" },
        ];
      case "mood":
        return [
          { value: "equals", label: "Equals" },
          { value: "contains", label: "Contains" },
        ];
      default:
        return [];
    }
  };

  const validateCondition = (value, column) => {
    if (!value) return false;
    if (column === "price") {
      return !isNaN(value) && String(value).trim() !== "";
    }
    return String(value).trim() !== "";
  };

  const handleColumnChange = (value, index) => {
    const newRules = [...rules];
    newRules[index] = {
      column: value,
      relation: getRelationOptions(value)[0]?.value || "",
      condition: "",
    };
    setRules(newRules);
  };

  const handleConditionChange = (e, index) => {
    const value = e.target.value;
    const column = rules[index].column;

    if (column === "price" && value !== "" && isNaN(value)) {
      return;
    }

    const newRules = [...rules];
    newRules[index].condition = value;
    setRules(newRules);
  };

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields();

      const hasInvalidRules = rules.some(
        (rule) =>
          !rule.column ||
          !rule.relation ||
          !validateCondition(rule.condition, rule.column)
      );

      if (hasInvalidRules) {
        toast.error(
          "Please fill in all required fields correctly in the rules section"
        );
        return;
      }

      const formData = {
        ...values,
        body_html: values.body_html || "",
        rules: rules,
        published_at: collection.published_at,
      };

      const response = await updateCollectionAPI(
        collection.id,
        formData,
        authToken
      );
      if (response.statusCode === 200) {
        toast.success("Collection updated successfully");
        setIsEditModalVisible(false);

        // Fetch updated collection data
        try {
          const collectionsResponse = await getCollectionsApi(authToken);
          if (collectionsResponse.statusCode === 200) {
            const updatedCollection = collectionsResponse.data.collections.find(
              (c) => c.id === collection.id
            );
            if (updatedCollection) {
              onUpdate(updatedCollection);
            }
          }
        } catch (error) {
          console.error("Error fetching updated collection:", error);
        }
      } else {
        toast.error(response.message || "Failed to update collection");
      }
    } catch (error) {
      toast.error("Please fill all required fields correctly");
    }
  };

  const handleCancel = () => {
    setIsEditModalVisible(false);
    form.resetFields();
    setRules(
      collection.rules || [
        { column: "title", relation: "equals", condition: "" },
      ]
    );
  };

  const addRule = () => {
    setRules([
      ...rules,
      { column: "title", relation: "equals", condition: "" },
    ]);
  };

  const removeRule = (index) => {
    const newRules = rules.filter((_, i) => i !== index);
    setRules(newRules);
  };

  return (
    <div>
      <div style={{ marginBottom: "16px" }}>
        <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
          Back to Collections
        </Button>
      </div>
      <Card title="Collection Details">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "200px 1fr",
            gap: "16px",
          }}
        >
          <div style={{ fontWeight: 500 }}>Title:</div>
          <div>{collection.title}</div>

          <div style={{ fontWeight: 500 }}>Handle:</div>
          <div>{collection.handle}</div>

          <div style={{ fontWeight: 500 }}>Body HTML:</div>
          <div>{collection.body_html || "-"}</div>

          <div style={{ fontWeight: 500 }}>Published At:</div>
          <div>{new Date(collection.published_at).toLocaleDateString()}</div>

          <div style={{ fontWeight: 500 }}>Sort Order:</div>
          <div>{collection.sort_order}</div>

          <div style={{ fontWeight: 500 }}>Template Suffix:</div>
          <div>{collection.template_suffix || "-"}</div>

          <div style={{ fontWeight: 500 }}>Disjunctive:</div>
          <div>{collection.disjunctive ? "Yes" : "No"}</div>

          <div style={{ fontWeight: 500 }}>Published Scope:</div>
          <div>{collection.published_scope}</div>

          <div style={{ fontWeight: 500 }}>Rules:</div>
          <div>
            {collection.rules.map((rule, index) => (
              <div key={index} style={{ marginBottom: "8px" }}>
                {rule.column} {rule.relation} {rule.condition}
              </div>
            ))}
          </div>

          <div style={{ fontWeight: 500 }}>Created At:</div>
          <div>{new Date(collection.createdAt).toLocaleDateString()}</div>

          <div style={{ fontWeight: 500 }}>Updated At:</div>
          <div>{new Date(collection.updatedAt).toLocaleDateString()}</div>
        </div>

        <div style={{ marginTop: "24px", display: "flex", gap: "8px" }}>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => {
              form.setFieldsValue({
                ...collection,
                rules: collection.rules,
              });
              setRules(collection.rules);
              setIsEditModalVisible(true);
            }}
          >
            Edit Collection
          </Button>
          <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
            Back to Collections
          </Button>
        </div>
      </Card>

      <Modal
        title="Edit Collection"
        open={isEditModalVisible}
        onCancel={handleCancel}
        width={800}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            Cancel
          </Button>,
          <Button key="submit" type="primary" onClick={handleEditSubmit}>
            Update
          </Button>,
        ]}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            ...collection,
            rules: collection.rules,
          }}
        >
          <Form.Item
            name="title"
            label="Title"
            rules={[
              { required: true, message: "Please enter collection title" },
            ]}
          >
            <Input placeholder="Enter collection title" />
          </Form.Item>

          <Form.Item
            name="handle"
            label="Handle"
            rules={[
              { required: true, message: "Please enter collection handle" },
            ]}
          >
            <Input placeholder="Enter collection handle" />
          </Form.Item>

          <Form.Item
            name="body_html"
            label="Body HTML"
            initialValue=""
            getValueFromEvent={(e) => e.target.value || ""}
          >
            <Input.TextArea
              rows={4}
              placeholder="Enter collection description"
            />
          </Form.Item>

          <Form.Item
            name="sort_order"
            label="Sort Order"
            rules={[{ required: true, message: "Please select sort order" }]}
          >
            <Select>
              <Option value="alpha-asc">Alphabetically A-Z</Option>
              <Option value="alpha-desc">Alphabetically Z-A</Option>
              <Option value="best-selling">Best Selling</Option>
              <Option value="created">Created (Oldest First)</Option>
              <Option value="created-desc">Created (Newest First)</Option>
              <Option value="manual">Manual</Option>
              <Option value="price-asc">Price Low to High</Option>
              <Option value="price-desc">Price High to Low</Option>
            </Select>
          </Form.Item>

          <Form.Item name="template_suffix" label="Template Suffix">
            <Input placeholder="Enter template suffix" />
          </Form.Item>

          <Form.Item
            name="published_scope"
            label="Published Scope"
            rules={[
              { required: true, message: "Please select published scope" },
            ]}
          >
            <Select>
              <Option value="web">Web</Option>
              <Option value="global">Global</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="disjunctive"
            label="Disjunctive"
            valuePropName="checked"
            tooltip="When true, products matching any rule will be included. When false, products must match all rules."
          >
            <Switch />
          </Form.Item>

          <div style={{ marginBottom: "16px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <div>
                <h4 style={{ margin: 0 }}>Rules</h4>
                <div
                  style={{ color: "#666", fontSize: "12px", marginTop: "4px" }}
                >
                  Define conditions to filter products in this collection
                </div>
              </div>
              <Button type="dashed" onClick={addRule} icon={<PlusOutlined />}>
                Add Rule
              </Button>
            </div>
            {rules.map((rule, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  gap: "8px",
                  marginBottom: "8px",
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    width: "200px",
                  }}
                >
                  <label style={{ marginBottom: "4px", color: "#666" }}>
                    Column Name <span style={{ color: "#ff4d4f" }}>*</span>
                  </label>
                  <Select
                    value={rule.column}
                    onChange={(value) => handleColumnChange(value, index)}
                    placeholder="Select column"
                    status={!rule.column ? "error" : ""}
                  >
                    <Option value="title">Title</Option>
                    <Option value="country">Country</Option>
                    <Option value="continent">Continent</Option>
                    <Option value="price">Price</Option>
                    <Option value="budget">Budget</Option>
                    <Option value="tags">Tags</Option>
                    <Option value="is_kid_friendly">Is Kid Friendly</Option>
                    <Option value="best_time">Best Time</Option>
                    <Option value="no_of_days">No of Days</Option>
                    <Option value="mood">Mood</Option>
                  </Select>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    width: "150px",
                  }}
                >
                  <label style={{ marginBottom: "4px", color: "#666" }}>
                    Relation <span style={{ color: "#ff4d4f" }}>*</span>
                  </label>
                  <Select
                    value={rule.relation}
                    onChange={(value) => {
                      const newRules = [...rules];
                      newRules[index].relation = value;
                      setRules(newRules);
                    }}
                    placeholder="Select relation"
                    status={!rule.relation ? "error" : ""}
                  >
                    {getRelationOptions(rule.column).map((option) => (
                      <Option key={option.value} value={option.value}>
                        {option.label}
                      </Option>
                    ))}
                  </Select>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    width: "200px",
                  }}
                >
                  <label style={{ marginBottom: "4px", color: "#666" }}>
                    Condition <span style={{ color: "#ff4d4f" }}>*</span>
                    {rule.column === "price" && (
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#666",
                          marginLeft: "4px",
                        }}
                      >
                        (Numbers only)
                      </span>
                    )}
                  </label>
                  {rule.column === "price" ||
                  rule.column === "title" ||
                  rule.column === "tags" ? (
                    <Input
                      value={rule.condition}
                      onChange={(e) => handleConditionChange(e, index)}
                      placeholder={
                        rule.column === "price"
                          ? "Enter number"
                          : "Enter condition value"
                      }
                      type={rule.column === "price" ? "number" : "text"}
                      status={
                        !validateCondition(rule.condition, rule.column)
                          ? "error"
                          : ""
                      }
                    />
                  ) : (
                    <Select
                      showSearch
                      value={rule.condition}
                      onChange={(value) =>
                        handleConditionChange({ target: { value } }, index)
                      }
                      placeholder={"Select condition value"}
                      status={
                        !validateCondition(rule.condition, rule.column)
                          ? "error"
                          : ""
                      }
                      filterOption={(input, option) =>
                        option.children
                          .toLowerCase()
                          .indexOf(input.toLowerCase()) >= 0
                      }
                    >
                      {(
                        collectionOptions[
                          rule.column === "best_time"
                            ? "best_time_to_visit"
                            : rule.column === "is_kid_friendly"
                            ? "kid_friendly"
                            : rule.column === "mood"
                            ? "moods"
                            : rule.column
                        ] || []
                      ).map((opt) => (
                        <Select.Option key={opt} value={opt}>
                          {opt}
                        </Select.Option>
                      ))}
                    </Select>
                  )}
                </div>

                {rules.length > 1 && (
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => removeRule(index)}
                    style={{ marginTop: "24px" }}
                  />
                )}
              </div>
            ))}
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default CollectionDetails;
