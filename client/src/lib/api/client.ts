import axios from "axios";

export const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:7000",
  withCredentials: true, // sends the token cookie
});

http.interceptors.response.use(
  (res) => res,
  (error) => {
    const status: number | undefined = error.response?.status;
    const data = error.response?.data;
    // a wrong password on login is also 401, so don't redirect for that
    if (status === 401 && error.config?.url !== "/api/auth/login") {
      window.location.replace(window.location.pathname.startsWith("/admin") ? "/admin/login" : "/login");
    }
    const message = error.response
      ? data?.message || data?.error || "Request failed"
      : "Can't reach the server. Try again.";
    return Promise.reject(Object.assign(new Error(message), { status }));
  }
);

export async function api(url: string, method = "GET", body?: object) {
  const res = await http.request({ url, method, data: body });
  return res.data;
}

export const money = (n: number = 0) => `₹${n.toLocaleString("en-IN")}`;