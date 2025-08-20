import React, { useEffect, useState } from "react";
import { InputNumber, Spin, Typography } from "antd";
import dayjs from "dayjs";
import "../components/css/slots.css";
import { customSlotList, updateSlotLimitAPI } from "../api/common";
import useStore from "../store/useStore";
import { toast } from "react-toastify";

const { Title } = Typography;

const CustomSlots = () => {
  const [slotsData, setSlotsData] = useState({});
  const [inputValues, setInputValues] = useState({});
  const [loadingDays, setLoadingDays] = useState({});
  const authToken = useStore((state) => state.authToken);

  const getAvailableHandler = async () => {
    try {
      const res = await customSlotList(authToken);
      const slotData = res?.data || [];

      const formattedData = {};
      const inputState = {};
      slotData.forEach((item) => {
        const day = parseInt(dayjs(item?.date).format("D"));
        formattedData[day] = item?.count;
        inputState[day] = item?.count;
      });
      setSlotsData(formattedData);
      setInputValues(inputState);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    getAvailableHandler();
  }, []);

  const handleLimitChange = async (day, value) => {
    if (value === null || value === undefined) {
      toast.error("Enter a valid slot value.");
      return;
    }

    setLoadingDays((prev) => ({ ...prev, [day]: true }));
    try {
      const payload = { day, limit: value };
      const res = await updateSlotLimitAPI(payload, authToken);
      if (res?.statusCode === 200) {
        toast.success(res?.message);
        getAvailableHandler();
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      toast.error(error?.message);
    } finally {
      setLoadingDays((prev) => ({ ...prev, [day]: false }));
      getAvailableHandler();
    }
  };

  const handleKeyDown = (e, day, value) => {
    if (e.key === "Enter") {
      handleLimitChange(day, value);
    }
  };

  return (
    <div className="slot-list-container">
      <Title level={3}>Update Slot Limits</Title>
      <p>
        Edit the slots directly and press <strong>Enter</strong> to save.
      </p>
      <div className="slots-grid">
        {Array.from({ length: 31 }, (_, i) => {
          const day = i + 1;
          const value = inputValues[day] ?? 0;
          const isLoading = loadingDays[day] === true;
          return (
            <div key={day} className="slot-item">
              <div className="date-label">Day {day}</div>
              {isLoading ? (
                <Spin size="small" />
              ) : (
                <InputNumber
                  min={0}
                  max={99}
                  value={value}
                  onKeyDown={(e) => handleKeyDown(e, day, e.target.value)}
                  onChange={(val) => (slotsData[day] = val)}
                  className="slot-input-width"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CustomSlots;
