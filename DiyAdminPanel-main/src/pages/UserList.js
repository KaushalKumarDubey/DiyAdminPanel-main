import React, { useEffect, useMemo, useState } from "react";
import { Table, Button, Input, message, Modal, Space, Select } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { getAllUserAPI } from "../api/common";
import useStore from "../store/useStore";
import UserDetails from "../components/UserDetails";
import AddUserModal from "../components/userList/AddUserModal";
import { toast } from "react-toastify";

const UserList = () => {
  const [userListData, setUserListData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleQuery, setRoleQuery] = useState("");

  const authToken = useStore((state) => state.authToken);

  const fetchUserList = async () => {
    setLoading(true);
    try {
      const response = await getAllUserAPI(authToken);
      if (response?.statusCode === 200 && response?.data) {
        const userData = response?.data?.map((user) => ({
          key: user?.id,
          id: user?.id,
          first_name: user?.first_name,
          last_name: user?.last_name,
          name: `${user?.first_name} ${user?.last_name}`,
          email: user?.email,
          mobile: user?.mobile,
          role: user?.role,
          addressLine1: `${user?.address?.address1 || ""}`,
          addressLine2: `${user?.address?.address2 || ""}`,
          address: `${user?.address?.city ? user?.address?.city : ""}, ${
            user?.address?.province ? user?.address?.province : ""
          }, ${user?.address?.country ? user?.address?.country : ""}`,
          password: user?.password,
          pincode: user?.pincode,
          dob: user?.dob ? new Date(user?.dob).toLocaleDateString() : "",
        }));
        setUserListData(userData);
        setFilteredData(userData); // Initialize filtered data
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to fetch users. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchUserList(controller.signal);
    return () => controller.abort();
  }, [authToken]);

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setIsDetailVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: "Are you sure you want to delete this user?",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: () => {
        const updatedData = userListData.filter(
          (user) => user.id !== record.id
        );
        setUserListData(updatedData);
        setFilteredData(updatedData); // Update filtered data as well
        toast.success("User deleted successfully.");
      },
    });
  };

  const handleBack = () => {
    fetchUserList();
    setIsDetailVisible(false);
    setSelectedUser(null);
    setSearchQuery("");
    setRoleQuery("");
  };

  const handleUserAdded = (newUser) => {
    setUserListData((prevData) => [...prevData, newUser]);
    setFilteredData((prevData) => [...prevData, newUser]);
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    // No need to reset roleQuery
    let filtered = userListData.filter(
      (user) =>
        (user.name && user.name.toLowerCase().includes(query)) ||
        (user.email && user.email.toLowerCase().includes(query))
    );
    // If roleQuery is set, filter by role as well
    if (roleQuery && roleQuery !== "--") {
      filtered = filtered.filter(
        (user) =>
          user.role && user.role.toLowerCase() === roleQuery.toLowerCase()
      );
    }
    setFilteredData(filtered);
  };

  const handleRoleSearch = (value) => {
    setRoleQuery(value);
    let filtered = userListData;
    // If searchQuery is set, filter by name/email as well
    if (searchQuery) {
      filtered = filtered.filter(
        (user) =>
          (user.name && user.name.toLowerCase().includes(searchQuery)) ||
          (user.email && user.email.toLowerCase().includes(searchQuery))
      );
    }
    // If roleQuery is set and not '--', filter by role
    if (value && value !== "--") {
      filtered = filtered.filter(
        (user) => user.role && user.role.toLowerCase() === value.toLowerCase()
      );
    }
    setFilteredData(filtered);
  };

  const columns = useMemo(
    () => [
      {
        title: "ID",
        dataIndex: "id",
        key: "id",
        width: 80,
        sorter: (a, b) => a.id - b.id,
      },
      {
        title: "Name",
        dataIndex: "name",
        key: "name",
        width: "220px",
        render: (text, record) => (
          <a onClick={() => handleUserSelect(record)}>{text}</a>
        ),
        sorter: (a, b) => a.name.localeCompare(b.name),
      },
      {
        title: "Email",
        dataIndex: "email",
        key: "email",
        width: 220,
        // sorter: (a, b) => a.email.localeCompare(b.email),
      },
      {
        title: "Mobile",
        dataIndex: "mobile",
        key: "mobile",
        width: "150px",
        // sorter: (a, b) => a.mobile.localeCompare(b.mobile),
      },
      {
        title: "Role",
        dataIndex: "role",
        key: "role",
        width: "150px",
        // sorter: (a, b) => a.mobile.localeCompare(b.mobile),
      },
      {
        title: "Action",
        key: "action",
        width: "100px",
        render: (text, record) => (
          <Space>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => handleUserSelect(record)}
            >
              Edit
            </Button>
            {/* <Button
            type="danger"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            Delete
          </Button> */}
          </Space>
        ),
      },
    ],
    []
  );

  return (
    <div>
      {!isDetailVisible ? (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h2>USER LIST</h2>
            <AddUserModal
              onUserAdded={handleUserAdded}
              fetchUserList={fetchUserList}
            />
          </div>

          {/* Search Inputs Row */}
          <div style={{ display: "flex", gap: "24px", marginBottom: 16 }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={{ marginBottom: 4, fontWeight: 500 }}>
                Search by name or email
              </label>
              <Input
                placeholder="Search by name or email"
                value={searchQuery}
                onChange={handleSearch}
                style={{ maxWidth: 200 }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginLeft:"40px" }}>
              <label style={{ marginBottom: 4, fontWeight: 500 }}>
                Search by role
              </label>
              <Select
                value={roleQuery || "--"}
                onChange={handleRoleSearch}
                style={{ minWidth: "200px" }}
              >
                <Select.Option value="--">--</Select.Option>
                <Select.Option value="USER">USER</Select.Option>
                <Select.Option value="ADMIN">ADMIN</Select.Option>
              </Select>
            </div>
          </div>

          <Table
            dataSource={filteredData}
            columns={columns}
            loading={loading}
            pagination={{ pageSize: 10 }}
            rowKey="id"
            locale={{ emptyText: "No Users Found" }}
          />
        </>
      ) : (
        <UserDetails
          userId={selectedUser.id}
          onBack={handleBack}
          userListData={userListData}
          user={selectedUser}
        />
      )}
    </div>
  );
};

export default UserList;
