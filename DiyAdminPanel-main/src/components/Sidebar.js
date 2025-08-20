import React from "react";
import { Menu } from "antd";
import {
  DashboardOutlined,
  UsergroupAddOutlined,
  FileSearchOutlined,
  UserOutlined,
  ContainerOutlined,
  QuestionCircleOutlined,
  PieChartOutlined,
  CreditCardOutlined,
  BarcodeOutlined,
  DatabaseOutlined,
  SlidersOutlined,
  MailOutlined,
} from "@ant-design/icons";
import { NavLink } from "react-router-dom";
import SubMenu from "antd/es/menu/SubMenu";

const Sidebar = ({ selectedKey }) => {
  const menuItems = [
    { label: "Dashboard", path: "/", icon: <DashboardOutlined /> },
    { label: "User List", path: "/users", icon: <UsergroupAddOutlined /> },
    { label: "Plan List", path: "/plans", icon: <FileSearchOutlined /> },
    {
      label: "Premade Itineraries",
      path: "/itineraries",
      icon: <ContainerOutlined />,
    },
    { label: "Coupons", path: "/coupons", icon: <BarcodeOutlined /> },
    { label: "Collections", path: "/collections", icon:<SlidersOutlined />},
    {
      label: "Reviews",
      icon: <QuestionCircleOutlined />,
      subMenu: [
        { label: "Plans", path: "/reviews/plans" },
        { label: "Itinerary", path: "/reviews/itinerary" },
      ],
    },
    {
      label: "Custom Management",
      icon: <PieChartOutlined />,
      subMenu: [
        { label: "Custom Itineraries", path: "/custom/management" },
        // { label: "Custom Slots", path: "/custom/custom-order" },
        { label: "Available Limits", path: "/custom/available-limits" },
      ],
    },
    {
      label: "Order Management",
      path: "/order-management",
      icon: <CreditCardOutlined />,
      subMenu: [
        { label: "Orders", path: "/order-management/creation" },
        { label: "Refunds", path: "/order-management/refund" },
      ],
    },
    { label: "Email Section", path: "/emails", icon:<MailOutlined /> },
    { label: "Blogs", path: "/blogs", icon: <DatabaseOutlined /> },
    { label: "Admin Profile", path: "/profile", icon: <UserOutlined /> },
    {  },
  ];

  return (
    <div className="sidebar-container">
      <Menu mode="inline" selectedKeys={[selectedKey]} className="sidebar-menu">
        {menuItems.map((item) =>
          item.subMenu ? (
            <SubMenu key={item.label} icon={item.icon} title={item.label}>
              {item.subMenu.map((subItem) => (
                <Menu.Item key={subItem.path}>
                  <NavLink to={subItem.path}>{subItem.label}</NavLink>
                </Menu.Item>
              ))}
            </SubMenu>
          ) : (
            <Menu.Item key={item.path} icon={item.icon}>
              <NavLink to={item.path}>{item.label}</NavLink>
            </Menu.Item>
          )
        )}
      </Menu>
    </div>
  );
};

export default Sidebar;
