import React, { useEffect, useState } from "react";
import { getUserDetailAPI } from "../api/common";
import { message, Spin, Table } from "antd";
import useStore from "../store/useStore";
import { toast } from "react-toastify";

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const authToken = useStore((state) => state.authToken);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const res = await getUserDetailAPI(authToken);
      if (res?.statusCode === 200) {
        setUserData(res?.data);
        useStore
          .getState()
          .setUserName(
            `${res?.data?.first_name ?? ""} ${res?.data?.last_name ?? ""}`
          );
      }else{
        toast.error(res?.message)
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  // Define columns for the Ant Design Table
  const columns = [
    {
      title: "Field",
      dataIndex: "field",
      key: "field",
      width: "30%",
    },
    {
      title: "Details",
      dataIndex: "details",
      key: "details",
    },
  ];

  // Prepare data for the table
  const data = userData
    ? [
        {
          key: "1",
          field: "Name",
          details: `${userData.first_name ?? ""} ${userData.last_name ?? ""}`,
        },
        {
          key: "2",
          field: "Email",
          details: userData.email ?? "N/A",
        },
        {
          key: "3",
          field: "Phone",
          details: userData.mobile ?? "N/A",
        },
        {
          key: "4",
          field: "Address",
          details: `${userData?.address?.address1 ?? ""} ${
            userData?.address?.address2 ?? ""
          } ${userData?.address?.city ?? ""} ${
            userData?.address?.state || ""
          } ${userData?.address?.country ?? ""}`,
        },
        {
          key: "5",
          field: "Pincode",
          details: userData?.pincode ?? "",
        },
      ]
    : [];

  return (
    <Spin spinning={loading}>
      <h2>ADMIN PROFILE</h2>
      <Table
        columns={columns}
        dataSource={data}
        pagination={false}
        bordered
        style={{ marginTop: 20 }}
      />
    </Spin>
  );
};

export default Profile;
