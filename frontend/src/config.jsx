// export const apiUrl = "http://127.0.0.1:8000/api";
export const apiUrl = "https://webservices.ltsworkplace.online/api";

export const getUserData = () => {
  const data = localStorage.getItem("userData");
  return data ? JSON.parse(data) : null;
};

export const getToken = () => {
  const userdata = getUserData();
  return userdata ? userdata.token : null;
};

// Legacy exports for backward compatibility (use getUserData and getToken instead)
export const userdata = getUserData();
export const token = getToken();

export const dateTemplate = (rowData, field) => {
  let rawDate = field ? (rowData ? rowData[field] : null) : rowData;
  if (!rawDate) return "-";
  const date = new Date(rawDate);
  if (isNaN(date.getTime())) return "-";
  const day = String(date.getDate()).padStart(2, "0");
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

export const formatToIST = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  const parts = formatter.formatToParts(date);
  const getPart = (type) => parts.find((p) => p.type === type)?.value;

  return `${getPart("year")}-${getPart("month")}-${getPart("day")}T${getPart("hour")}:${getPart("minute")}`;
};
