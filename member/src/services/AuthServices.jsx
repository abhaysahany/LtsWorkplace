import axios from "axios";
import { apiUrl, getToken } from "../config";

const getHeaders = () => ({
  "Content-type": "application/json",
  Accept: "application/json",
  Authorization: `Bearer ${getToken()}`,
});

export const loginApi = (data) =>
  axios.post(apiUrl + "/staff-login", data, { headers: getHeaders() });

export const staffLogPunch = (staffId, type) =>
  axios.get(apiUrl + "/staff-login-punch/" + staffId + "/" + type, {
    headers: getHeaders(),
  });

export const staffLogoutPunch = (staffId, type) =>
  axios.get(apiUrl + "/staff-logout-punch/" + staffId + "/" + type, {
    headers: getHeaders(),
  });

export const updateLoginDetails = (id, data) =>
  axios.put(apiUrl + "/update-login-details/" + id, data, {
    headers: getHeaders(),
  });

export const updatePassword = (data, id) =>
  axios.put(apiUrl + "/update-password/" + id, data, {
    headers: getHeaders(),
  });

export const getStaffProfile = (id) =>
  axios.get(apiUrl + "/get-staff-profile/" + id, {
    headers: getHeaders(),
  });

export const updateStaffProfile = (data, id) =>
  axios.put(apiUrl + "/update-staff-profile/" + id, data, {
    headers: getHeaders(),
  });

export const updateStaffImage = (data, id) =>
  axios.post(apiUrl + "/save-staff-image/" + id, data, {
    headers: getHeaders(),
  });

export const loadStaffSalaries = (id) =>
  axios.get(apiUrl + "/staff-salaries/" + id, { headers: getHeaders() });

export const loadStaffPayout = (id) =>
  axios.get(apiUrl + "/staff-payouts/" + id, { headers: getHeaders() });

export const saveLeaveRequest = (data, id) =>
  axios.post(apiUrl + "/create-leave-request/" + id, data, {
    headers: getHeaders(),
  });

export const loadLeaveData = (id) =>
  axios.get(apiUrl + "/load-leaves-data/" + id, { headers: getHeaders() });

export const loadStaffLeaves = (id) =>
  axios.get(apiUrl + "/load-staff-leaves/" + id, { headers: getHeaders() });

export const deleteLeaveRequest = (id) =>
  axios.delete(apiUrl + "/delete-leave-request/" + id, {
    headers: getHeaders(),
  });

export const fecthStaffTaskData = (type, id) =>
  axios.get(apiUrl + "/fetch-new-tasks/" + id + "/" + type, {
    headers: getHeaders(),
  });

export const getTaskData = (id) =>
  axios.get(apiUrl + "/get-task-data/" + id, { headers: getHeaders() });

export const getAllProjects = () =>
  axios.get(apiUrl + "/projects", { headers: getHeaders() });

export const createNewProject = (data) =>
  axios.post(apiUrl + "/create-projects", data, { headers: getHeaders() });

export const loadProject = (id) =>
  axios.get(apiUrl + "/project/" + id, { headers: getHeaders() });

export const updateProjectData = (data, id) =>
  axios.put(apiUrl + "/update-projects/" + id, data, { headers: getHeaders() });

export const updateProjectStatus = (status, id) =>
  axios.get(apiUrl + "/update-project-status/" + id + "/" + status, {
    headers: getHeaders(),
  });

export const deleteProject = (id) =>
  axios.delete(apiUrl + "/delete-projects/" + id, { headers: getHeaders() });

export const getProjectPayment = (id) =>
  axios.get(apiUrl + "/project-payment/" + id, { headers: getHeaders() });

export const getAllThemes = () =>
  axios.get(apiUrl + "/themes", { headers: getHeaders() });

export const updateTaskData = (data, id) =>
  axios.put(apiUrl + "/update-task-staff/" + id, data, {
    headers: getHeaders(),
  });

export const deleteTaskById = (id) =>
  axios.delete(apiUrl + "/delete-task/" + id, { headers: getHeaders() });

export const fecthStaffCreatedTasks = (id) =>
  axios.get(apiUrl + "/fetch-created-tasks/" + id, {
    headers: getHeaders(),
  });

export const saveTaskData = (data) =>
  axios.post(apiUrl + "/save-task-data", data, { headers: getHeaders() });

export const fetchTodaysLogin = (id) =>
  axios.get(apiUrl + "/fetch-todays-login/" + id, { headers: getHeaders() });

export const getAttendencsData = (id) =>
  axios.get(apiUrl + "/fetch-attendence-logs/" + id, { headers: getHeaders() });

export const getMonthlyAttendencsData = (id, month, year) =>
  axios.get(
    apiUrl + "/fetch-monthly-attendence-logs/" + id + "/" + month + "/" + year,
    {
      headers: getHeaders(),
    },
  );

export const fetchStaffDashboad = (id) =>
  axios.get(apiUrl + "/staff-dashboard-data/" + id, { headers: getHeaders() });

export const updateStaffKYC = (data, id) =>
  axios.post(apiUrl + "/update-staff-kyc/" + id, data, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${getToken()}`,
    },
  });

export const fetchStaffKycData = (id) =>
  axios.get(apiUrl + "/fetch-staff-kyc-data/" + id, {
    headers: getHeaders(),
  });

export const getAllStaff = () =>
  axios.get(apiUrl + "/staffs", { headers: getHeaders() });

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

export const getAllAddons = () =>
  axios.get(apiUrl + "/addons", { headers: getHeaders() });

export const loadAddon = (id) =>
  axios.get(apiUrl + "/addon/" + id, {
    headers: getHeaders(),
  });
export const saveMyTarget = (data, id) =>
  axios.post(apiUrl + "/create-my-targets/" + id, data, {
    headers: getHeaders(),
  });

export const fetchTargets = (id) =>
  axios.get(apiUrl + "/fetch-targets/" + id, {
    headers: getHeaders(),
  });

export const deleteTarget = (id) =>
  axios.delete(apiUrl + "/delete-target/" + id, {
    headers: getHeaders(),
  });

// Hosting & Domain related API calls (Staff)
export const getAllHostings = () =>
  axios.get(apiUrl + "/staff-hostings", { headers: getHeaders() });

export const createHosting = (data) =>
  axios.post(apiUrl + "/staff-create-hosting", data, { headers: getHeaders() });

export const getHosting = (id) =>
  axios.get(apiUrl + "/staff-hosting/" + id, { headers: getHeaders() });

export const updateHosting = (data, id) =>
  axios.put(apiUrl + "/staff-update-hosting/" + id, data, { headers: getHeaders() });

export const deleteHosting = (id) =>
  axios.delete(apiUrl + "/staff-delete-hosting/" + id, { headers: getHeaders() });

export const getAllDomains = () =>
  axios.get(apiUrl + "/staff-domains", { headers: getHeaders() });

export const createDomain = (data) =>
  axios.post(apiUrl + "/staff-create-domain", data, { headers: getHeaders() });

export const getDomain = (id) =>
  axios.get(apiUrl + "/staff-domain/" + id, { headers: getHeaders() });

export const updateDomain = (data, id) =>
  axios.put(apiUrl + "/staff-update-domain/" + id, data, { headers: getHeaders() });

export const deleteDomain = (id) =>
  axios.delete(apiUrl + "/staff-delete-domain/" + id, { headers: getHeaders() });


export const getAllMembers = (params) =>
  axios.get(apiUrl + "/all-members", { headers: getHeaders(), params });

export const getMyMembers = (params) =>
  axios.get(apiUrl + "/my-members", { headers: getHeaders(), params });

export const addMemberToMe = (id) =>
  axios.post(apiUrl + "/all-members/" + id + "/add", {}, { headers: getHeaders() });

export const deleteMember = (id) =>
  axios.delete(apiUrl + "/all-members/" + id, { headers: getHeaders() });

export const getMemberDetails = (id) =>
  axios.get(apiUrl + "/all-members/" + id, { headers: getHeaders() });
