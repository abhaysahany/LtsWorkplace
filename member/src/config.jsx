export const apiUrl = "http://127.0.0.1:8000/api";
export const imageUrl = "http://127.0.0.1:8000/uploads/staff/";

// LIVE (uncomment before building for production)
// export const apiUrl = "https://webservices.ltsworkplace.online/api";
// export const imageUrl = "https://ltsworkplace.online/uploads/staff/";

// Getter functions to dynamically read from localStorage
export const getStaffData = () => {
  const data = localStorage.getItem("staffData");
  return data ? JSON.parse(data) : null;
};

export const getToken = () => {
  const staffdata = getStaffData();
  return staffdata ? staffdata.token : null;
};

// Legacy exports for backward compatibility (use getStaffData and getToken instead)
export const staffdata = getStaffData();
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
