import axios from "axios";
import constant from "../config/constants";
import { toast } from "react-toastify";

let ENV = constant.ENV;
let API_BASE_URL = "";
if (ENV === 3) {
  API_BASE_URL = constant.API_URL.PROD;
} else {
  API_BASE_URL = constant.API_URL.DEV;
}

export const apiRequest = async ({
  method,
  service,
  version,
  url,
  queryParams = {},
  data = null,
  headers = {},
  onUploadProgress,
  onDownloadProgress,
  responseType = "json",
}) => {
  try {
    // const token = useStore.getState().authToken;
    // if (token === null) {

    // }
    // if (typeof token === "string") {
    //   headers.authorization = token;
    // }

    // console.log(
    //   "New Request: ",
    //   method,
    //   API_BASE_URL + url,
    //   "headers: ",
    //   headers,
    //   "data: ",
    //   data,
    //   "queryParams: ",
    //   queryParams
    // );

    const response = await axios.request({
      baseURL: API_BASE_URL,
      method,
      url,
      params: queryParams,
      data,
      headers,
      onUploadProgress,
      onDownloadProgress,
      timeout: 3600 * 1000, //3600 seconds
      responseType,
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      console.log("error.response", error.response);
      // window.open("/signin", "_self");
      /*
       * The request was made and the server responded with a
       * status code that falls out of the range of 2xx
       */

      // console.log("data", error.response.data);
      if (error.response?.status === 401) {
        window.open("/signin", "_self");
        toast.error("auth error");
      }
      if (error.response?.status === 403) {
        window.open("/signin", "_self");
        toast.error("Authorization Required");
      }
      if (error.response?.status === 502) {
        toast.error("Bad Gateway");
      }

      if (error && error.response && error.response.data) {
        return error.response.data;
      }
    } else if (error.request) {
      /*
       * The request was made but no response was received, `error.request`
       * is an instance of XMLHttpRequest in the browser and an instance
       * of http.ClientRequest in Node.js
       */
      console.log(error.request);
      if (error?.statusCode === 0) {
        toast.error("No Internet");
      }
    } else {
      // Something happened in setting up the request and triggered an Error
      console.log("Error", error.message);
    }
  }
};

export default async function handler(req, res) {
  if (req.method === "POST") {
    const { amount } = req.body;

    // Call your server-side function to create an order with Razorpay
    // Here, you should use Razorpay's Node.js SDK or another server-side approach

    const orderId = "generated_order_id"; // Replace with the actual order ID

    res.status(200).json({ orderId });
  } else {
    res.setHeader("Allow", ["POST"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
