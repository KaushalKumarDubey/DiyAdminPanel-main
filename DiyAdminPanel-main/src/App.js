import React from "react";

import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import UserList from "./pages/UserList";
import PlanList from "./pages/PlanList";
import ItineraryList from "./pages/ItineraryList";
import Profile from "./pages/Profile";
import SignIn from "./pages/SignIn";
import useStore from "./store/useStore";
import ReviewList from "./pages/ReviewList";
import CustomOrder from "./pages/CustomOrder";
import Refunds from "./pages/Refunds";
import ReviewPlans from "./pages/ReviewPlans";
import ReviewItinerary from "./pages/ReviewItinerary";
import Coupons from "./pages/Coupons";
import Orders from "./pages/orders";
import Blogs from "./pages/Blogs";
import Custom from "./pages/Custom";
import CustomItems from "./pages/CustomItems";
import { ToastContainer } from "react-toastify";
import CustomSlots from "./pages/CustomSlots";
import Collections from "./pages/Collections";
import EmailSection from "./pages/EmailSection";

const ProtectedRoute = ({ children }) => {
  const authToken = useStore((state) => state.authToken);

  return authToken ? children : <Navigate to="/signin" />;
};

const App = () => {
  return (
    <>
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route
          path="*"
          element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/users" element={<UserList />} />
                  <Route path="/plans" element={<PlanList />} />
                  <Route path="/emails" element={<EmailSection />} />
                  <Route path="/itineraries" element={<ItineraryList />} />
                  <Route path="/coupons" element={<Coupons />} />
                  <Route path="/collections" element={<Collections />} />
                  <Route path="/reviews" element={<ReviewList />}>
                    <Route path="/reviews/plans" element={<ReviewPlans />} />
                    <Route
                      path="/reviews/itinerary"
                      element={<ReviewItinerary />}
                    />
                  </Route>
                  <Route path="/blogs" element={<Blogs />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/custom" element={<Custom />}>
                    <Route
                      path="/custom/management"
                      element={<CustomItems />}
                    />
                    <Route
                      path="/custom/custom-order"
                      element={<CustomOrder />}
                    />
                    <Route
                      path="/custom/available-limits"
                      element={<CustomSlots />}
                    />
                  </Route>
                  <Route
                    path="/order-management/creation"
                    element={<Orders />}
                  ></Route>
                  <Route
                    path="/order-management/refund"
                    element={<Refunds />}
                  />
                  <Route path="*" element={<Navigate to="/signin" />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
      <ToastContainer
        position="top-center"
        autoClose={5000}
        // hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
};

export default App;
