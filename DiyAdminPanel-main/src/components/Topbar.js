import React from "react";
import { Layout, Avatar, Menu, Dropdown, Badge } from "antd";
import {
  UserOutlined,
  BellOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import "../components/css/topbar.css";
import { useNavigate } from "react-router-dom";
import useStore from "../store/useStore";
const { Header } = Layout;

const TopBar = () => {
  const navigate = useNavigate();
  const userName = useStore((state) => state.userName);
  const clearAuthToken = useStore((state) => state.clearAuthToken);

  const handleLogout = () => {
    clearAuthToken();
    navigate("/signin");
  };
  const handleProfile = () => {
    
    navigate("/profile");
  };

  const menu = (
    <Menu>
      <Menu.Item key="1" icon={<UserOutlined />} onClick={handleProfile}>
        Profile
      </Menu.Item>
      <Menu.Item key="2" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  return (
    <Header
      className="topbar"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000, 
        padding: "0 30px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#e6f4ff",
        boxSizing:"border-box",
        width: "100%", 
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)", 
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <img
          src="/images/logo.png"
          alt="Company Logo"
          style={{ width: "160px", marginRight: "16px" }}
        />
      </div>

      {/* <Input
        prefix={<SearchOutlined />}
        placeholder="Search"
        className="searchbar"
      /> */}

      <div style={{ display: "flex", alignItems: "center" }}>
        <Badge
          count={5} className="f-14"
          style={{  marginRight: "24px", cursor: "pointer" }}
        >
          <BellOutlined 
            style={{ fontSize: "20px", marginRight: "24px", cursor: "pointer" }}
          />
        </Badge>

        <Dropdown overlay={menu} trigger={["click"]}>
          <div className="user-icon">
            <Avatar
              style={{
                backgroundColor: "grey",
                marginRight: "8px",
                height: "32px",
              }}
              icon={<UserOutlined />}
            />
            <span className="user">{userName}</span>
           </div>
        </Dropdown>
      </div>
    </Header>
  );
};

export default TopBar;
