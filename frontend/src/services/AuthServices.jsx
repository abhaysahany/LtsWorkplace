import axios from "axios";
import { apiUrl, getToken } from "../config";

export const loginApi = (data) =>
  axios.post(apiUrl + "/login", data, {
    headers: {
      "Content-type": "application/json",
    },
  });

const getHeaders = () => ({
  "Content-type": "application/json",
  Accept: "application/json",
  Authorization: `Bearer ${getToken()}`,
});

export const updateUserProfile = (data, id) =>
  axios.post(apiUrl + "/update-profile/" + id, data, { headers: getHeaders() });

export const updatePassword = (data, id) =>
  axios.post(apiUrl + "/change-password/" + id, data, {
    headers: getHeaders(),
  });

// theme related api calls
export const createNewTheme = (data) =>
  axios.post(apiUrl + "/create-theme", data, { headers: getHeaders() });

export const getAllThemes = () =>
  axios.get(apiUrl + "/themes", { headers: getHeaders() });

export const updateTheme = (data, themeData) =>
  axios.put(apiUrl + "/update-theme/" + themeData.id, data, {
    headers: getHeaders(),
  });

//projects related api calls
export const createNewProject = (data) =>
  axios.post(apiUrl + "/create-projects", data, { headers: getHeaders() });

export const getAllProjects = () =>
  axios.get(apiUrl + "/projects", { headers: getHeaders() });

export const loadProject = (id) =>
  axios.get(apiUrl + "/project/" + id, {
    headers: getHeaders(),
  });

export const updateProjectData = (data, id) =>
  axios.put(apiUrl + "/update-projects/" + id, data, {
    headers: getHeaders(),
  });

export const updateProjectStatus = (status, id) =>
  axios.get(apiUrl + "/update-project-status/" + id + "/" + status, {
    headers: getHeaders(),
  });

export const getProjectPayment = (id) =>
  axios.get(apiUrl + "/project-payment/" + id, {
    headers: getHeaders(),
  });

// bank related api calls
export const addNewBank = (data) =>
  axios.post(apiUrl + "/create-bank", data, { headers: getHeaders() });

export const getAllBanks = () =>
  axios.get(apiUrl + "/banks", { headers: getHeaders() });

export const loadBank = (id) =>
  axios.get(apiUrl + "/bank/" + id, {
    headers: getHeaders(),
  });

export const updateBankData = (data, id) =>
  axios.put(apiUrl + "/update-bank/" + id, data, {
    headers: getHeaders(),
  });
export const loadStatement = (id) =>
  axios.get(apiUrl + "/bank-statement/" + id, {
    headers: getHeaders(),
  });

// addon related api calls
export const createNewAddno = (data) =>
  axios.post(apiUrl + "/create-addon", data, { headers: getHeaders() });

export const getAllAddons = () =>
  axios.get(apiUrl + "/addons", { headers: getHeaders() });

export const loadAddon = (id) =>
  axios.get(apiUrl + "/addon/" + id, {
    headers: getHeaders(),
  });

export const updateAddonData = (data, id) =>
  axios.put(apiUrl + "/update-addon/" + id, data, {
    headers: getHeaders(),
  });
export const updateAddonStatus = (status, id) =>
  axios.get(apiUrl + "/update-addon-status/" + id + "/" + status, {
    headers: getHeaders(),
  });

// project credentials related api calls
export const getAllCredentials = () =>
  axios.get(apiUrl + "/project-credentials", { headers: getHeaders() });

export const loadCredentials = (id) =>
  axios.get(apiUrl + "/project-credentials/" + id, {
    headers: getHeaders(),
  });

export const updateCredentialData = (data, id) =>
  axios.put(apiUrl + "/update-project-credentials/" + id, data, {
    headers: getHeaders(),
  });

// staff related api calls
export const addNewStaff = (data) =>
  axios.post(apiUrl + "/create-staff", data, { headers: getHeaders() });

export const getAllStaff = () =>
  axios.get(apiUrl + "/staffs", { headers: getHeaders() });

export const getAllStaffKyc = () =>
  axios.get(apiUrl + "/staffs-kycs", { headers: getHeaders() });

export const updateStaffKYC = (data, id) =>
  axios.put(apiUrl + "/update-staff-kyc/" + id, data, {
    headers: getHeaders(),
  });

export const loadStaff = (id) =>
  axios.get(apiUrl + "/staff/" + id, {
    headers: getHeaders(),
  });

export const updateStaffData = (data, id) =>
  axios.put(apiUrl + "/update-staff/" + id, data, {
    headers: getHeaders(),
  });

export const toggleStaffProjectPermission = (id) =>
  axios.post(apiUrl + "/toggle-staff-project-permission/" + id, {}, {
    headers: getHeaders(),
  });

export const updateStaffPermissions = (id, data) =>
  axios.post(apiUrl + "/update-staff-permissions/" + id, data, {
    headers: getHeaders(),
  });

export const bulkUpdateStaffPermissions = (data) =>
  axios.post(apiUrl + "/bulk-update-staff-permissions", data, {
    headers: getHeaders(),
  });

export const deleteStaff = (id) =>
  axios.delete(apiUrl + "/delete-staff/" + id, {
    headers: getHeaders(),
  });

export const getSalaryRate = () =>
  axios.get(apiUrl + "/salary-rates", { headers: getHeaders() });

export const updateSalaryRate = (id, data) =>
  axios.put(apiUrl + "/update-salary-rate/" + id, data, {
    headers: getHeaders(),
  });

export const loadAllSalaries = () =>
  axios.get(apiUrl + "/all-salaries", {
    headers: getHeaders(),
  });

// payment realted api calls
export const getProjectDues = () =>
  axios.get(apiUrl + "/project-dues", {
    headers: getHeaders(),
  });

export const getAddonDues = () =>
  axios.get(apiUrl + "/addon-dues", {
    headers: getHeaders(),
  });

export const createPayment = (data) =>
  axios.post(apiUrl + "/record-payment", data, {
    headers: getHeaders(),
  });

export const getAllPayments = (type, id) =>
  axios.get(apiUrl + "/payments/" + type + "/" + id, {
    headers: getHeaders(),
  });
export const getAllExpenses = () =>
  axios.get(apiUrl + "/expenses", {
    headers: getHeaders(),
  });
export const loadAllPayments = () =>
  axios.get(apiUrl + "/all-payments", {
    headers: getHeaders(),
  });

//payouts related api calls
export const createExpense = (data) =>
  axios.post(apiUrl + "/create-payout", data, {
    headers: getHeaders(),
  });

export const loadAllPayouts = () =>
  axios.get(apiUrl + "/all-payouts", {
    headers: getHeaders(),
  });

//expense master related api calls
export const updateExpense = (data, id) =>
  axios.put(apiUrl + "/update-expense/" + id, data, {
    headers: getHeaders(),
  });

export const createNewExpense = (data) =>
  axios.post(apiUrl + "/create-expense", data, { headers: getHeaders() });

//login details related api calls
export const getLoginDetails = () =>
  axios.get(apiUrl + "/all-login-details", {
    headers: getHeaders(),
  });

export const updateLoginDetails = (id, data) =>
  axios.put(apiUrl + "/update-login-details/" + id, data, {
    headers: getHeaders(),
  });

// task related routes
export const saveTaskData = (data) =>
  axios.post(apiUrl + "/save-task-data", data, { headers: getHeaders() });

export const fecthTaskData = (type) =>
  axios.get(apiUrl + "/fetch-tasks/" + type, { headers: getHeaders() });

export const deleteTaskById = (id) =>
  axios.delete(apiUrl + "/delete-task/" + id, { headers: getHeaders() });

export const getTaskData = (id) =>
  axios.get(apiUrl + "/get-task-data-admin/" + id, { headers: getHeaders() });
export const updateTaskData = (data, id) =>
  axios.put(apiUrl + "/update-task/" + id, data, { headers: getHeaders() });

//leaves related routes
export const getAllLeaves = () =>
  axios.get(apiUrl + "/fetch-new-leaves", { headers: getHeaders() });

export const updateStaffLeave = (data, id) =>
  axios.put(apiUrl + "/update-leave/" + id, data, { headers: getHeaders() });

export const getCompletedLeaves = () =>
  axios.get(apiUrl + "/fetch-completed-leaves", { headers: getHeaders() });

//dashboard related routes
export const fetchProjectDashData = () =>
  axios.get(apiUrl + "/project-dashboard-data", { headers: getHeaders() });
export const fetchPaymentDashData = () =>
  axios.get(apiUrl + "/payment-dashboard-data", { headers: getHeaders() });
export const fetchStaffDashData = () =>
  axios.get(apiUrl + "/staff-dashboard-data", { headers: getHeaders() });

// attendences related routes
export const fetchAttendences = (month, year) =>
  axios.get(apiUrl + "/attendance/" + month + "/" + year, {
    headers: getHeaders(),
  });

// Business Reports API calls
export const getCashflowReport = (params) =>
  axios.get(apiUrl + "/reports/cashflow", { headers: getHeaders(), params });

export const getIncomeStatementReport = (params) =>
  axios.get(apiUrl + "/reports/income-statement", { headers: getHeaders(), params });

export const getBalanceSheetReport = (params) =>
  axios.get(apiUrl + "/reports/balance-sheet", { headers: getHeaders(), params });

export const getProjectProfitabilityReport = (params) =>
  axios.get(apiUrl + "/reports/project-profitability", { headers: getHeaders(), params });

export const getPayrollAnalyticsReport = (params) =>
  axios.get(apiUrl + "/reports/payroll-analytics", { headers: getHeaders(), params });

// Hosting & Domain related API calls
export const getAllHostings = () =>
  axios.get(apiUrl + "/hostings", { headers: getHeaders() });

export const createHosting = (data) =>
  axios.post(apiUrl + "/create-hosting", data, { headers: getHeaders() });

export const getHosting = (id) =>
  axios.get(apiUrl + "/hosting/" + id, { headers: getHeaders() });

export const updateHosting = (data, id) =>
  axios.put(apiUrl + "/update-hosting/" + id, data, { headers: getHeaders() });

export const deleteHosting = (id) =>
  axios.delete(apiUrl + "/delete-hosting/" + id, { headers: getHeaders() });

export const getAllDomains = () =>
  axios.get(apiUrl + "/domains", { headers: getHeaders() });

export const createDomain = (data) =>
  axios.post(apiUrl + "/create-domain", data, { headers: getHeaders() });

export const getDomain = (id) =>
  axios.get(apiUrl + "/domain/" + id, { headers: getHeaders() });

export const updateDomain = (data, id) =>
  axios.put(apiUrl + "/update-domain/" + id, data, { headers: getHeaders() });

export const deleteDomain = (id) =>
  axios.delete(apiUrl + "/delete-domain/" + id, { headers: getHeaders() });

export const toggleStaffHostingPermission = (id) =>
  axios.post(apiUrl + "/toggle-staff-hosting-permission/" + id, {}, { headers: getHeaders() });

