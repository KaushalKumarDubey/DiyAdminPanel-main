import { apiRequest } from ".";

export const getItinerariesAPI = (data) => {
  return apiRequest({
    method: "get",
    url: `itinary`,
    queryParams: data,
  });
};

export const getItinerariesAdmin = (authToken, data) => {
  return apiRequest({
    method: "get",
    url: `admin/itinary`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    queryParams: data,
  });
};

export const getItineraryById = (id, authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/itinary/${id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const updateItineraryAdmin = (authToken, data, id) => {
  return apiRequest({
    method: "PUT",
    url: `admin/itinary/${id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "multipart/form-data",
    },
    data: data,
  });
};

export const createItineraryAPI = (data, authToken) => {
  return apiRequest({
    method: "post",
    url: `admin/itinary`,
    headers: {
      authorization: authToken,
      "Content-Type": "multipart/form-data",
    },
    data: data,
  });
};

export const loginAPI = (data) => {
  return apiRequest({
    method: "post",
    url: `user/auth/login`,
    data: data,
  });
};

export const getUserDetailAPI = (authToken) => {
  return apiRequest({
    method: "get",
    url: `user/profile`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const getPlansAPI = (authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/plan-details`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const addPlanAPI = (sku, data, authToken) => {
  return apiRequest({
    method: "post",
    url: `admin/plan-details/${sku}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const createUserAPI = (data, authToken) => {
  return apiRequest({
    method: "post",
    url: `admin/user`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const deletePlanAPI = (authToken, sku) => {
  return apiRequest({
    method: "delete",
    url: `admin/plan-details/${sku}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const getAllUserAPI = (authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/users`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const getUserById = (authToken, id) => {
  return apiRequest({
    method: "get",
    url: `admin/users/${id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const getUserTopupAPI = (authToken, user_id) => {
  return apiRequest({
    method: "get",
    url: `admin/topup`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    queryParams: { user_id },
  });
};

export const updateUserTopupAPI = (authToken, data) => {
  return apiRequest({
    method: "POST",
    url: `admin/topup`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const updateUserProfileAPI = (user_id, data, authToken) => {
  return apiRequest({
    method: "put",
    url: `admin/user/${user_id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const updatePlanAPI = (sku, data, authToken) => {
  return apiRequest({
    method: "put",
    url: `admin/plan-details/${sku}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const paymentRefundAPI = (authToken, data) => {
  return apiRequest({
    method: "POST",
    url: `admin/payment/refund`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const getSlotLimitsAPI = (authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/itinary/available-days`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const updateSlotLimitAPI = (data, authToken) => {
  return apiRequest({
    method: "put",
    url: `admin/itinary/available-day`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const getReviewsAPI = (plan, product_id, published, sort, authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/reviews?product_type=${plan}&product_id=${product_id}&is_published=${published}&sort=${sort}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const updateReviewAPI = (review_id, data, authToken) => {
  return apiRequest({
    method: "PUT",
    url: `admin/reviews/${review_id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const createCouponAPI = (authToken, data) => {
  return apiRequest({
    method: "POST",
    url: `admin/coupon`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const updateCouponAPI = (id, data, authToken) => {
  return apiRequest({
    method: "PUT",
    url: `admin/coupon/${id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const deleteCouponAPI = (id, authToken) => {
  return apiRequest({
    method: "DELETE",
    url: `admin/coupon/${id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const searchCouponAPI = (code, authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/coupon/search?code=${code}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};
export const getAllCouponAPI = (authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/coupons`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const createOrderAPI = (authToken, data) => {
  return apiRequest({
    method: "POST",
    url: `admin/order/create`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const updateOrderAPI = (order_id, data, authToken) => {
  return apiRequest({
    method: "put",
    url: `admin/order/update/${order_id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const getOrderDetailsAPI = (authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/ordes`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const getAllBlogsAPI = (authToken, queryParam) => {
  let queryString = Object.keys(queryParam)
    .filter((key) => queryParam[key] !== undefined && queryParam[key] !== "")
    .map((key) => {
      const value = queryParam[key];
      // Check if the value is an array
      if (Array.isArray(value)) {
        return `${encodeURIComponent(key)}=${value
          .map((v) => encodeURIComponent(v))
          .join(",")}`;
      } else {
        return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
      }
    })
    .join("&");
  return apiRequest({
    method: "get",
    url: `admin/blogs?${queryString}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const createBlogAPI = (authToken, data) => {
  return apiRequest({
    method: "POST",
    url: `admin/blogs`,
    headers: {
      authorization: authToken,
    },
    data: data,
  });
};
export const updateBlogAPI = (authToken, data, id) => {
  return apiRequest({
    method: "PUT",
    url: `admin/blogs/${id}`,
    headers: {
      authorization: authToken,
    },
    data: data,
  });
};

export const getOrderListAPI = (authToken, queryParams) => {
  return apiRequest({
    method: "get",
    url: `admin/orders${queryParams ? `?${queryParams}` : ""}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const getCustomList = (authToken) => {
  return apiRequest({
    method: "get",
    url: `admin/itinary/available-day`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const customSlotList = (authToken) => {
  return apiRequest({
    method: "get",
    url: `itinary/available-dates`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const updateCustomSlot = (authToken) => {
  return apiRequest({
    method: "get",
    url: `/itinary/available-dates`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const AvailableOrderDate = (authToken) => {
  return apiRequest({
    method: "get",
    url: `/itinary/available-dates`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const getCollectionsApi = (authToken, queryParams = {}) => {
  const queryString = Object.keys(queryParams)
    .filter((key) => queryParams[key] !== undefined && queryParams[key] !== "")
    .map(
      (key) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(queryParams[key])}`
    )
    .join("&");

  return apiRequest({
    method: "get",
    url: `/admin/collections${queryString ? `?${queryString}` : ""}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};

export const createCollectionsApi = (data, authToken) => {
  return apiRequest({
    method: "post",
    url: `/admin/collections`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};

export const updateCollectionAPI = (collection_id, data, authToken) => {
  return apiRequest({
    method: "put",
    url: `admin/collections/${collection_id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: data,
  });
};
export const deleteCollectionAPI = (collection_id, authToken) => {
  return apiRequest({
    method: "delete",
    url: `admin/collections/${collection_id}`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
  });
};


export const emailListAPI = (authToken, check) => {
  return apiRequest({
    method: "get",
        url: `admin/emails`,
        headers: {
          authorization: authToken,
          "Content-Type": "application/json",
        },
        queryParams: { check },
  }); 
};

export const sendBulkEmail = (authToken, payload) => {
  return apiRequest({
    method: "post",
    url: `admin/sendBulkEmail`,
    headers: {
      authorization: authToken,
      "Content-Type": "application/json",
    },
    data: payload,
  });
};