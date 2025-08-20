import React, { useEffect, useState } from "react";
import { Button, Table, Spin, message } from "antd";
import { ArrowLeftOutlined, EditOutlined } from "@ant-design/icons";
import useStore from "../store/useStore";
import { updateItineraryAdmin } from "../api/common";
import { toast } from "react-toastify";
import EditItineraryModal from "./EditItineraryModal";
import "../components/css/itineraryList.css";
import { useNavigate } from "react-router-dom";
import { getCountriesByContinent } from "./utils/CountryList";
import { CONTINENT_API_MAP } from "../data/itineraryData";

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const ItineraryDetails = ({ plan, onBack, itineraryId }) => {
  const authToken = useStore((state) => state.authToken);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editCountry, setEditCountry] = useState([]);
  const [countrySelectEnabled, setCountrySelectEnabled] = useState(false);
  const [countryTouched, setCountryTouched] = useState(false);
  const [originalData, setOriginalData] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [itineraryEditDisable, setItineraryEditDisable] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    budget: "",
    price: "",
    mood: [],
    is_kid_friendly: "",
    itinary_url: "",
    image_src: "",
    tags: "",
    continents: "",
    countries: "",
    // state: "",
    // city: "",
    best_time_to_visit: "",
    no_of_days: "",
    itinary_type: "PREMADE",
    handle: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (plan) {
      const initialForm = {
        title: plan.title || "",
        description: plan.description || "",
        budget: plan.budget || "",
        price: plan.price || "",
        mood:
          plan.mood?.split(",").map((item) => item.trim()) || plan.mood || [],
        is_kid_friendly: plan.is_kid_friendly || [],
        itinary_url: plan.itinary_url || "",
        image_src: plan.image_src || "",
        tags: plan.tags || "",
        continents: plan.continents || [],
        countries: plan.countries || [],
        best_time_to_visit: plan?.best_time_to_visit
          ? plan?.best_time_to_visit.split(",").map((item) => item.trim())
          : [],
        no_of_days: plan.no_of_days || "",
        itinary_type: "PREMADE",
        handle: plan.handle || "",
      };
      setFormData(initialForm);
      setOriginalData(initialForm);
    }
  }, [plan]);

  const handleEditClick = () => {
    setIsModalVisible(true);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    onBack();
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file); // just store the actual file
    } else {
      setImageFile(null);
    }
  };

  const handleModalSubmit = async () => {
    setLoading(true);

    const updatedFields = {};
    const keys = Object.keys(formData);

    for (const key of keys) {
      const original = originalData[key];
      const current = formData[key];

      const isArray = Array.isArray(original) || Array.isArray(current);
      const originalVal = isArray ? (original || []).join(", ") : original;
      const currentVal = isArray ? (current || []).join(", ") : current;

      if (originalVal !== currentVal) {
        updatedFields[key] = formData[key];
      }
    }

    try {
      const dataToSend = new FormData();
      // Only append image if it has changed
      if (imageFile) {
        dataToSend.append("image_src", imageFile);
      }
      // If there are updated fields, send only those; otherwise, send all fields
      const fieldsToSend =
        Object.keys(updatedFields).length > 0 ? updatedFields : formData;
      for (const key in fieldsToSend) {
        // Don't send image_src unless changed
        if (key === "image_src") continue;
        const value = fieldsToSend[key];
        if (
          ["is_kid_friendly", "countries", "continent"].includes(key) &&
          Array.isArray(value)
        ) {
          value.forEach((val) => {
            dataToSend.append(`${key}`, val);
          });
        } else if (key === "price") {
          dataToSend.append(key, Number(value));
        } else if (
          ["mood", "best_time_to_visit"].includes(key) &&
          Array.isArray(value)
        ) {
          dataToSend.append(key, value.join(", "));
        } else if (typeof value === "string") {
          dataToSend.append(key, value);
        }
      }

      // Always send the payload, even if nothing changed (except image)
      const res = await updateItineraryAdmin(
        authToken,
        dataToSend,
        itineraryId,
        true
      );

      if (res?.statusCode === 200) {
        toast.success("Itinerary updated successfully.");
      } else {
        toast.error(res?.message || "Failed to update.");
      }
    } catch (err) {
      console.error("Failed to update itinerary:", err);
      toast.error("An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItinerary = async () => {
    setLoading(true);
    try {
      const dataToSend = new FormData();
      dataToSend.append("itinary_url", "");
      setFormData((prev) => ({ ...prev, itinary_url: "" }));
      const res = await updateItineraryAdmin(
        authToken,
        dataToSend,
        itineraryId,
        true
      );
      if (res?.statusCode === 200) {
        toast.success("Itinerary URL removed successfully.");
        setItineraryEditDisable(false);
      } else {
        toast.error(res?.message || "Failed to remove itinerary URL.");
      }
    } catch (err) {
      console.error("Failed to remove itinerary URL:", err);
      toast.error("An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleContinentChange = async (selectedContinents) => {
    if (!selectedContinents || selectedContinents.length === 0) {
      setEditCountry([]);
      setCountrySelectEnabled(false);
      handleChange("continents", []);

      return;
    }

    handleChange("continents", selectedContinents);
    setCountrySelectEnabled(true);
    try {
      let allCountries = [];

      for (const continent of selectedContinents) {
        const apiContinent = CONTINENT_API_MAP[continent];
        if (!apiContinent) continue;
        const countries = await getCountriesByContinent(apiContinent);
        allCountries.push(...countries);
      }

      const unique = [
        ...new Set([...formData.countries, ...allCountries]),
      ].sort();
      setEditCountry(unique);
    } catch (error) {
      console.error("Error in handleContinentChange:", error);
    }
  };

  const handleCountryFocus = () => {
    if (!countrySelectEnabled) {
      setCountryTouched(true);
      message.warning("Please select continent(s) first.");
    }
  };
  const tableData = [
    { key: "1", label: "ID", value: plan?.id },
    { key: "2", label: "Title", value: plan.title },
    {
      key: "3",
      label: "Description",
      value: plan.description || "-",
      render: (text, record) => (
        <div className="whitespace-pre-wrap break-words max-w-md">
          {text || "-"}
        </div>
      ),
    },
    { key: "4", label: "Budget", value: plan.budget || "-" },
    {
      key: "5",
      label: "Price",
      value: `${plan.price ? "₹" + plan.price : ""}`,
    },
    { key: "6", label: "Mood", value: formData?.mood || "-" },
    {
      key: "7",
      label: "Kid Friendly",
      value: plan?.is_kid_friendly?.join(", ") || plan.is_kid_friendly,
    },
    { key: "9", label: "Image URL", value: plan.image_src || "-" },
    { key: "10", label: "Tags", value: plan.tags || "-" },
    {
      key: "11",
      label: "Continents",
      value: plan.continents?.join?.(", ") || plan.continents,
    },
    {
      key: "12",
      label: "Countries",
      value: plan.countries?.join?.(", ") || plan.countries,
    },
    // { key: "13", label: "State", value: plan.state || "-" },
    // { key: "14", label: "City", value: plan.city || "-" },
    {
      key: "15",
      label: "Best Time to Visit",
      value: formData?.best_time_to_visit
        ? formData?.best_time_to_visit.join(", ")
        : "-",
    },
    { key: "16", label: "No of Days", value: plan.no_of_days || "-" },
    { key: "17", label: "Itinerary Type", value: plan.itinary_type || "-" },
    { key: "18", label: "Handle", value: plan.handle || "-" },
    { key: "19", label: "Itinerary URL", value: plan.itinary_url || "-" },
    { key: "20", label: "Created At", value: formatDate(plan?.createdAt) },
    { key: "21", label: "Updated At", value: formatDate(plan?.updatedAt) },
  ];

  const columns = [
    { title: "Label", dataIndex: "label", key: "label", width: 200 },
    { title: "Value", dataIndex: "value", key: "value", ellipsis: true },
  ];

  useEffect(() => {
    if (!!plan.itinary_url === false) {
      setItineraryEditDisable(false);
    }
  }, []);
  return (
    <>
      <div className=" top-back ">
        <h2>ITINERARY DETAILS</h2>
        <Button onClick={onBack}>
          <ArrowLeftOutlined /> Go Back
        </Button>
      </div>

      <Spin spinning={loading}>
        <div className="iti-details">
          <Table dataSource={tableData} columns={columns} pagination={false} />
        </div>
      </Spin>

      <div style={{ margin: "15px 0 30px 0" }}>
        <Button
          type="primary"
          icon={<EditOutlined />}
          onClick={handleEditClick}
          style={{ marginRight: "15px" }}
        >
          Edit Itinerary
        </Button>
        <Button onClick={onBack}>
          <ArrowLeftOutlined /> Go Back
        </Button>
      </div>

      <EditItineraryModal
        isModalVisible={isModalVisible}
        handleModalSubmit={handleModalSubmit}
        handleModalCancel={handleModalCancel}
        formData={formData}
        handleChange={handleChange}
        handleContinentChange={handleContinentChange}
        editCountry={editCountry}
        handleCountryFocus={handleCountryFocus}
        countrySelectEnabled={countrySelectEnabled}
        handleImageChange={handleImageChange}
        loading={loading}
        handleRemoveItinerary={handleRemoveItinerary}
        itineraryEditDisable={itineraryEditDisable}
      />
    </>
  );
};

export default ItineraryDetails;
