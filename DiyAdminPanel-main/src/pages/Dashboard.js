import React, { useEffect, useState } from "react";
import { Layout, Row, Col, Card, message, Spin } from "antd";
import {
  DollarOutlined,
  UserOutlined,
  HeartOutlined,
  LockOutlined,
} from "@ant-design/icons";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { getUserDetailAPI } from "../api/common";
import useStore from "../store/useStore";
import { toast } from "react-toastify";

const { Content } = Layout;

const lineChartData = [
  { name: "Sep", revenue: 20, sales: 40 },
  { name: "Oct", revenue: 30, sales: 50 },
  { name: "Nov", revenue: 40, sales: 60 },
  { name: "Dec", revenue: 60, sales: 80 },
  { name: "Jan", revenue: 70, sales: 90 },
  { name: "Feb", revenue: 80, sales: 100 },
  { name: "Mar", revenue: 60, sales: 90 },
  { name: "Apr", revenue: 75, sales: 95 },
  { name: "May", revenue: 65, sales: 85 },
  { name: "Jun", revenue: 75, sales: 95 },
  { name: "Jul", revenue: 85, sales: 100 },
  { name: "Aug", revenue: 95, sales: 110 },
];

const barChartData = [
  { name: "M", sales: 30, revenue: 20 },
  { name: "T", sales: 50, revenue: 40 },
  { name: "W", sales: 70, revenue: 60 },
  { name: "T", sales: 60, revenue: 50 },
  { name: "F", sales: 80, revenue: 70 },
  { name: "S", sales: 100, revenue: 90 },
  { name: "S", sales: 90, revenue: 80 },
];

const Dashboard = () => {
  const [name, setName] = useState("");
  // const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  const authToken = useStore((state) => state.authToken);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const res = await getUserDetailAPI(authToken);

      if (res?.statusCode === 200) {
        setName(`${res?.data?.first_name ?? ""} ${res?.data?.last_name ?? ""}`);
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
      useStore.getState().setUserName(name);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);
  return (
    <Layout style={{ background: "#f0f2f5" }}>
      <Spin spinning={loading}>
        <Content style={{ padding: "24px" }}>
          {/* Cards for Metrics */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card
                title="Today's Sales"
                extra={<DollarOutlined />}
                style={{ textAlign: "center" }}
              >
                <p className="f-24">$53,000</p>
                <span style={{ color: "green" }}>+30%</span>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card
                title="Today's Users"
                extra={<UserOutlined />}
                style={{ textAlign: "center" }}
              >
                <p className="f-24">3,200</p>
                <span style={{ color: "green" }}>+20%</span>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card
                title="New Clients"
                extra={<HeartOutlined />}
                style={{ textAlign: "center" }}
              >
                <p className="f-24">+1,200</p>
                <span style={{ color: "red" }}>-20%</span>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card
                title="New Orders"
                extra={<LockOutlined />}
                style={{ textAlign: "center" }}
              >
                <p className="f-24">$13,200</p>
                <span style={{ color: "green" }}>+10%</span>
              </Card>
            </Col>
          </Row>

          {/* Charts Section */}
          <Row gutter={[16, 16]} style={{ marginTop: "24px" }}>
            {/* Line Chart */}
            <Col xs={24} lg={16}>
              <Card title="Total Revenue vs Total Sales">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={lineChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="#8884d8" />
                    <Line type="monotone" dataKey="sales" stroke="#82ca9d" />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            {/* Bar Chart */}
            <Col xs={24} lg={8}>
              <Card title="Profit this week">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="sales" fill="#8884d8" />
                    <Bar dataKey="revenue" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>
        </Content>
      </Spin>
    </Layout>
  );
};

export default Dashboard;
