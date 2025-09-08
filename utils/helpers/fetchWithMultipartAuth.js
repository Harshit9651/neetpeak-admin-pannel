export const fetchMultipartWithAuth = async (url, { method = "POST", body }) => {
  const token = localStorage.getItem("token");

  try {
    const response = await fetch(url, {
      method,
      body,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      console.warn("Unauthorized — logging out...");
      localStorage.clear();
      window.location.href = "/";
      return null;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "API Error");
    }

    return data;
  } catch (err) {
    console.error("Multipart API call failed:", err.message);
    throw err;
  }
};
