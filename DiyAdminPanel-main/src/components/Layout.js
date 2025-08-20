import React, { useState } from "react";
import { Layout } from "antd";
import { useLocation } from "react-router-dom";
import TopBar from "./Topbar";
import Sider from "antd/es/layout/Sider";
import Sidebar from "./Sidebar";
import { Content } from "antd/es/layout/layout";

const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation(); // Hook to get the current route

  const toggleSider = () => {
    setCollapsed(!collapsed);
  };

  return (
    <Layout
      style={{
        minHeight: "100vh",
        overflow: "auto",
        backgroundColor: "#e6f4ff",
        paddingTop: "64px",
        boxSizing: "border-box",
      }}
    >
      {/* TopBar */}
      <TopBar
        onToggleSider={toggleSider}
        style={{
          padding: "0 24px",
          backgroundColor: "#e6f4ff",
          boxSizing: "border-box",
        }}
      />

      {/* Main Layout */}
      <Layout>
        {/* Sidebar */}
        <Sider
          width={250}
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          breakpoint="md"
          className="site-layout-background"
          style={{
            position: "fixed",
            left: 0,
            top: "64px",
            bottom: 0,
            overflowY: "auto",
            zIndex: 1000,
            backgroundColor: "#fff",
          }}
        >
          <Sidebar selectedKey={location.pathname} />{" "}
          {/* Pass the current route as selectedKey */}
        </Sider>

        {/* Content */}
        <Layout
          style={{
            marginLeft: collapsed ? 80 : 250, // Adjust content margin based on sidebar state
            padding: "0 24px",
            transition: "margin-left 0.2s ease",
          }}
        >
          <Content
            style={{ minHeight: "calc(100vh - 64px)", overflow: "auto" }}
          >
            {children}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;

// import React, { useState } from "react";
// import TopBar from "./Topbar";
// import Sider from "antd/es/layout/Sider";
// import { Content } from "antd/es/layout/layout";
// import Sidebar from "./Sidebar";
// import { Layout } from "antd";

// const AdminLayout = ({ children }) => {
//   const [collapsed, setCollapsed] = useState(false);

//   const toggleSider = () => {
//     setCollapsed(!collapsed);
//   };

//   return (
//     <Layout
//       style={{
//         minHeight: "100vh",
//         overflow: "auto",
//         backgroundColor: "#e6f4ff",
//         paddingTop: "64px",
//         boxSizing: "border-box",
//       }}
//     >
//       {/* TopBar */}
//       <TopBar
//         onToggleSider={toggleSider}
//         style={{
//           padding: "0 24px",
//           backgroundColor: "#e6f4ff",
//           boxSizing: "border-box",
//         }}
//       />

//       {/* Main Layout */}
//       <Layout>
//         {/* Sidebar */}
//         <Sider
//           width={250}
//           collapsible
//           collapsed={collapsed}
//           onCollapse={setCollapsed}
//           breakpoint="md"
//           className="site-layout-background"
//           style={{
//             position: "fixed",
//             left: 0,
//             top: "64px",
//             bottom: 0,
//             overflowY: "auto",
//             zIndex: 1000,
//             backgroundColor: "#fff",
//           }}
//         >
//           <Sidebar />
//         </Sider>

//         {/* Content */}
//         <Layout
//           style={{
//             marginLeft: collapsed ? 80 : 250, // Adjust content margin based on sidebar state
//             padding: "0 24px",
//             transition: "margin-left 0.2s ease",
//           }}
//         >
//           <Content style={{ minHeight: "calc(100vh - 64px)", overflow: "auto" }}>
//             {children}
//           </Content>
//         </Layout>
//       </Layout>
//     </Layout>
//   );
// };

// export default AdminLayout;
