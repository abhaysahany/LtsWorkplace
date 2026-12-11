import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import {
  FaRegEdit,
  FaTrashAlt,
  FaEye,
  FaUserPlus,
  FaSearch,
  FaFileExport,
  FaSyncAlt,
  FaThLarge,
  FaList,
  FaShieldAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaUserTie,
  FaBuilding,
  FaMapMarkerAlt,
  FaEnvelope,
  FaPhoneAlt,
  FaCalendarAlt,
  FaIdCard,
  FaLock,
  FaUnlock,
  FaInfoCircle,
  FaExclamationTriangle,
} from "react-icons/fa";
import toast from "react-hot-toast";
import {
  getAllStaff,
  toggleStaffProjectPermission,
  deleteStaff,
} from "../../../services/AuthServices";
import { dateTemplate } from "../../../config";

const StaffDetails = () => {
  // State
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [permissionFilter, setPermissionFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [placeFilter, setPlaceFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'

  // Modals state
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activeStaff, setActiveStaff] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  // Fetch Staff List
  const fetchStaffMembers = async () => {
    try {
      setLoading(true);
      const response = await getAllStaff();
      if (response.data && response.data.data) {
        setStaffList(response.data.data);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error("Failed to load staff directory");
    }
  };

  useEffect(() => {
    fetchStaffMembers();
  }, []);

  // Filtered Staff Members
  const filteredStaff = useMemo(() => {
    return staffList.filter((item) => {
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.userid?.toLowerCase().includes(query) ||
        item.email?.toLowerCase().includes(query) ||
        item.mobile?.toLowerCase().includes(query) ||
        item.department?.toLowerCase().includes(query) ||
        item.place?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        item.status?.toLowerCase() === statusFilter.toLowerCase();

      const isPermitted =
        Boolean(item.can_manage_projects) ||
        item.department === "Admin" ||
        item.department === "Management" ||
        item.department === "Project Manager";

      const matchesPermission =
        permissionFilter === "All" ||
        (permissionFilter === "Authorized" && isPermitted) ||
        (permissionFilter === "ViewOnly" && !isPermitted);

      const matchesDept =
        departmentFilter === "All" ||
        item.department?.toLowerCase() === departmentFilter.toLowerCase();

      const matchesPlace =
        placeFilter === "All" ||
        item.place?.toLowerCase() === placeFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPermission &&
        matchesDept &&
        matchesPlace
      );
    });
  }, [
    staffList,
    searchTerm,
    statusFilter,
    permissionFilter,
    departmentFilter,
    placeFilter,
  ]);

  // KPI Analytics Calculations
  const stats = useMemo(() => {
    const total = staffList.length;
    const active = staffList.filter((s) => s.status === "Active").length;
    const inactive = staffList.filter((s) => s.status === "Inactive").length;
    const left = staffList.filter((s) => s.status === "Left").length;

    const projectAuthorized = staffList.filter(
      (s) =>
        Boolean(s.can_manage_projects) ||
        s.department === "Admin" ||
        s.department === "Management" ||
        s.department === "Project Manager"
    ).length;

    const activeRate = total > 0 ? Math.round((active / total) * 100) : 0;

    return {
      total,
      active,
      inactive,
      left,
      projectAuthorized,
      activeRate,
    };
  }, [staffList]);

  // Toggle Project Creation Power
  const handleToggleProjectPermission = async (staffId, currentVal, staffName) => {
    try {
      setTogglingId(staffId);
      const response = await toggleStaffProjectPermission(staffId);
      if (response.data && response.data.status === 200) {
        const newVal = response.data.can_manage_projects;
        toast.success(
          newVal
            ? `✓ Project creation power granted to ${staffName}`
            : `🔒 Project creation power revoked from ${staffName}`
        );
        // Optimistic state update
        setStaffList((prev) =>
          prev.map((s) =>
            s.id === staffId ? { ...s, can_manage_projects: newVal } : s
          )
        );
        if (activeStaff && activeStaff.id === staffId) {
          setActiveStaff((prev) => ({ ...prev, can_manage_projects: newVal }));
        }
      } else {
        toast.error("Failed to update permission");
      }
      setTogglingId(null);
    } catch (error) {
      setTogglingId(null);
      toast.error("Error updating project permission");
    }
  };

  // Delete Staff Member
  const handleDeleteStaff = async () => {
    if (!deleteTargetId) return;
    try {
      const response = await deleteStaff(deleteTargetId);
      if (response.data && (response.data.status === 200 || response.data.code === 200)) {
        toast.success("Staff member archived/deleted successfully");
        setShowDeleteModal(false);
        setDeleteTargetId(null);
        fetchStaffMembers();
      }
    } catch (error) {
      toast.error("Failed to delete staff member");
    }
  };

  // Export Staff Directory to CSV
  const exportToCSV = () => {
    if (!staffList.length) {
      toast.error("No staff data to export");
      return;
    }
    const headers = [
      "ID",
      "Name",
      "User ID",
      "Email",
      "Mobile",
      "Department",
      "Office Place",
      "Employment Type",
      "Hire Date",
      "Project Permission",
      "Status",
    ];
    const rows = staffList.map((s) => [
      s.id,
      `"${s.name || ""}"`,
      `"${s.userid || ""}"`,
      `"${s.email || ""}"`,
      `"${s.mobile || ""}"`,
      `"${s.department || ""}"`,
      `"${s.place || ""}"`,
      `"${s.employment_type || ""}"`,
      s.hire_date || "",
      s.can_manage_projects ? "Authorized (Lead)" : "View Only",
      s.status || "Active",
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `ERP_Staff_Directory_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Staff Directory exported to CSV");
  };

  // Status Badge Helper
  const getStatusBadge = (status) => {
    const s = (status || "Active").toLowerCase();
    switch (s) {
      case "active":
        return {
          bg: "bg-success-subtle text-success border border-success-subtle",
          dot: "bg-success",
          label: "Active",
        };
      case "inactive":
        return {
          bg: "bg-warning-subtle text-warning border border-warning-subtle",
          dot: "bg-warning",
          label: "Inactive",
        };
      case "left":
      case "cancelled":
        return {
          bg: "bg-danger-subtle text-danger border border-danger-subtle",
          dot: "bg-danger",
          label: "Left Company",
        };
      default:
        return {
          bg: "bg-secondary-subtle text-secondary border border-secondary-subtle",
          dot: "bg-secondary",
          label: status || "Pending",
        };
    }
  };

  // Avatar Initials Helper
  const getInitials = (name) => {
    if (!name) return "ST";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* ERP Command Header */}
          <div className="card shadow-sm border-0 mb-4 bg-white rounded-3">
            <div className="card-body py-3 px-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="p-2 bg-primary-subtle text-primary rounded-3 d-inline-flex">
                      <FaUserTie className="fs-5" />
                    </span>
                    <div>
                      <h4 className="mb-0 fw-bold text-dark">
                        ERP Human Resource & Staff Directory
                      </h4>
                      <p className="text-muted fs-2 mb-0">
                        Manage workforce, assign project creation powers & oversee member roles
                      </p>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <Link
                    to="/staff/create-staff"
                    className="btn btn-primary d-flex align-items-center gap-2 shadow-sm rounded-pill px-3 py-2"
                  >
                    <FaUserPlus /> <span>Add New Staff</span>
                  </Link>

                  <button
                    type="button"
                    className="btn btn-outline-secondary d-flex align-items-center gap-1 rounded-pill px-3 py-2"
                    onClick={exportToCSV}
                    title="Export Directory to CSV"
                  >
                    <FaFileExport /> <span>Export</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-light d-flex align-items-center gap-1 rounded-pill px-3 py-2 text-muted"
                    onClick={fetchStaffMembers}
                    title="Refresh List"
                  >
                    <FaSyncAlt className={loading ? "fa-spin" : ""} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Executive KPI Metric Command Bar */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background:
                    "linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)",
                  borderLeft: "4px solid #4f46e5",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    Total Workforce
                  </span>
                  <div className="p-2 rounded-circle bg-indigo-subtle text-primary">
                    <FaUserTie />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-dark">{stats.total}</h3>
                  <span className="badge bg-success-subtle text-success fs-1">
                    {stats.active} Active
                  </span>
                </div>
                <div className="mt-2 text-muted fs-2">
                  Across Meerut & Khurja Offices
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background:
                    "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    Project Creation Power
                  </span>
                  <div className="p-2 rounded-circle bg-success-subtle text-success">
                    <FaShieldAlt />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-success">
                    {stats.projectAuthorized}
                  </h3>
                  <span className="badge bg-success text-white fs-1">
                    Delegated Leads
                  </span>
                </div>
                <div className="mt-2 text-muted fs-2">
                  Authorized to create & edit projects in Member Panel
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background:
                    "linear-gradient(135deg, #fffbeb 0%, #ffffff 100%)",
                  borderLeft: "4px solid #f59e0b",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    View-Only Members
                  </span>
                  <div className="p-2 rounded-circle bg-warning-subtle text-warning">
                    <FaLock />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-warning">
                    {stats.total - stats.projectAuthorized}
                  </h3>
                  <span className="badge bg-warning-subtle text-warning fs-1">
                    Standard Access
                  </span>
                </div>
                <div className="mt-2 text-muted fs-2">
                  Can view projects without create/edit power
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background:
                    "linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)",
                  borderLeft: "4px solid #059669",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    Workforce Health
                  </span>
                  <div className="p-2 rounded-circle bg-success-subtle text-success">
                    <FaCheckCircle />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-success">
                    {stats.activeRate}%
                  </h3>
                  <span className="badge bg-success-subtle text-success fs-1">
                    Active Rate
                  </span>
                </div>
                <div className="progress mt-2" style={{ height: "4px" }}>
                  <div
                    className="progress-bar bg-success"
                    style={{ width: `${stats.activeRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* ERP Filters & Search Toolbar */}
          <div className="card border-0 shadow-sm rounded-3 mb-4">
            <div className="card-body p-3">
              <div className="row g-2 align-items-center">
                {/* Status Segmented Tabs */}
                <div className="col-12 col-lg-auto">
                  <div className="btn-group p-1 bg-light rounded-3 flex-wrap" role="group">
                    {[
                      { key: "All", label: "All Staff", count: stats.total },
                      { key: "Active", label: "Active", count: stats.active },
                      { key: "Inactive", label: "Inactive", count: stats.inactive },
                      { key: "Left", label: "Left", count: stats.left },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        className={`btn btn-sm px-3 rounded-2 fw-medium ${
                          statusFilter === tab.key
                            ? "btn-primary shadow-sm text-white"
                            : "btn-light text-muted border-0"
                        }`}
                        onClick={() => setStatusFilter(tab.key)}
                      >
                        {tab.label}{" "}
                        <span
                          className={`badge ms-1 ${
                            statusFilter === tab.key
                              ? "bg-white text-primary"
                              : "bg-secondary-subtle text-secondary"
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Instant Search Bar */}
                <div className="col-12 col-md-4 col-lg ms-lg-auto">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-0"
                      placeholder="Search by staff name, user ID, email, mobile, department..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button
                        className="btn btn-light border-0 text-muted"
                        type="button"
                        onClick={() => setSearchTerm("")}
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>

                {/* Project Permission Filter */}
                <div className="col-6 col-md-3 col-lg-auto">
                  <select
                    className="form-select bg-light border-0"
                    value={permissionFilter}
                    onChange={(e) => setPermissionFilter(e.target.value)}
                  >
                    <option value="All">All Permissions</option>
                    <option value="Authorized">🛡️ Project Leads (Authorized)</option>
                    <option value="ViewOnly">🔒 View Only Staff</option>
                  </select>
                </div>

                {/* Department Filter */}
                <div className="col-6 col-md-3 col-lg-auto">
                  <select
                    className="form-select bg-light border-0"
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                  >
                    <option value="All">All Departments</option>
                    <option value="Website Development">Website Development</option>
                    <option value="App Development">App Development</option>
                    <option value="API Development">API Development</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Management">Management</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                {/* Place Filter */}
                <div className="col-6 col-md-3 col-lg-auto">
                  <select
                    className="form-select bg-light border-0"
                    value={placeFilter}
                    onChange={(e) => setPlaceFilter(e.target.value)}
                  >
                    <option value="All">All Locations</option>
                    <option value="Meerut">Meerut Office</option>
                    <option value="Khurja">Khurja Office</option>
                  </select>
                </div>

                {/* View Switcher */}
                <div className="col-auto ms-auto d-none d-sm-block">
                  <div className="btn-group p-1 bg-light rounded-2">
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        viewMode === "table"
                          ? "btn-white shadow-sm fw-bold text-primary"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setViewMode("table")}
                      title="Table View"
                    >
                      <FaList />
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        viewMode === "grid"
                          ? "btn-white shadow-sm fw-bold text-primary"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setViewMode("grid")}
                      title="Card Matrix View"
                    >
                      <FaThLarge />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* View Mode: Enterprise Table vs Card Matrix */}
          {viewMode === "table" ? (
            <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-4">
              <div className="card-body p-0">
                <DataTable
                  value={filteredStaff}
                  loading={loading}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  dataKey="id"
                  stripedRows
                  emptyMessage={
                    <div className="text-center py-5 text-muted">
                      <FaInfoCircle className="fs-6 mb-2 text-secondary" />
                      <p className="mb-0">No staff members match the selected criteria.</p>
                    </div>
                  }
                  className="p-datatable-sm"
                  tableStyle={{ minWidth: "65rem" }}
                >
                  {/* S.No */}
                  <Column
                    header="#"
                    body={(rowData, { rowIndex }) => (
                      <span className="text-muted fw-semibold fs-2">
                        {rowIndex + 1}
                      </span>
                    )}
                    style={{ width: "3.5rem", textAlign: "center" }}
                  />

                  {/* Staff Dossier (Avatar, Name, User ID) */}
                  <Column
                    header="Staff Member"
                    body={(rowData) => (
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow-sm flex-shrink-0"
                          style={{
                            width: "38px",
                            height: "38px",
                            backgroundColor:
                              rowData.department === "App Development"
                                ? "#3b82f6"
                                : rowData.department === "Website Development"
                                ? "#8b5cf6"
                                : rowData.department === "API Development"
                                ? "#06b6d4"
                                : "#6366f1",
                            fontSize: "13px",
                          }}
                        >
                          {getInitials(rowData.name)}
                        </div>
                        <div>
                          <button
                            type="button"
                            className="btn btn-link p-0 text-start text-dark fw-bold text-decoration-none hover-primary mb-0"
                            onClick={() => {
                              setActiveStaff(rowData);
                              setShowViewModal(true);
                            }}
                          >
                            {rowData.name}
                          </button>
                          <div className="text-muted fs-1 d-flex align-items-center gap-1">
                            <span className="badge bg-light text-muted border px-1">
                              ID: {rowData.userid}
                            </span>
                            {rowData.employment_type && (
                              <span>• {rowData.employment_type}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  />

                  {/* Contact Matrix */}
                  <Column
                    header="Contact Matrix"
                    body={(rowData) => (
                      <div className="fs-2">
                        {rowData.email && (
                          <a
                            href={`mailto:${rowData.email}`}
                            className="text-dark text-decoration-none d-flex align-items-center gap-1 mb-1"
                          >
                            <FaEnvelope className="text-muted fs-1" />{" "}
                            <span>{rowData.email}</span>
                          </a>
                        )}
                        {rowData.mobile && (
                          <a
                            href={`tel:${rowData.mobile}`}
                            className="text-muted text-decoration-none d-flex align-items-center gap-1"
                          >
                            <FaPhoneAlt className="text-muted fs-1" />{" "}
                            <span>{rowData.mobile}</span>
                          </a>
                        )}
                      </div>
                    )}
                    style={{ width: "14rem" }}
                  />

                  {/* Department & Office Place */}
                  <Column
                    header="Department & Place"
                    body={(rowData) => (
                      <div className="fs-2">
                        <span className="badge bg-primary-subtle text-primary px-2 py-1 fs-1 mb-1 d-inline-block">
                          {rowData.department || "General"}
                        </span>
                        <div className="text-muted d-flex align-items-center gap-1 fs-1">
                          <FaMapMarkerAlt className="text-danger" />{" "}
                          <span>{rowData.place || "Meerut"}</span>
                        </div>
                      </div>
                    )}
                    style={{ width: "11rem" }}
                  />

                  {/* Hire Date */}
                  <Column
                    header="Hire Date"
                    body={(rowData) => (
                      <div className="fs-2">
                        <span className="text-dark fw-medium">
                          {dateTemplate(rowData, "hire_date")}
                        </span>
                      </div>
                    )}
                    style={{ width: "8.5rem" }}
                  />

                  {/* ⚡ PROJECT CREATION POWER TOGGLE (Admin Power Control) */}
                  <Column
                    header="Project Creation Power"
                    body={(rowData) => {
                      const isPermitted = Boolean(rowData.can_manage_projects);
                      const isToggling = togglingId === rowData.id;

                      return (
                        <div>
                          <button
                            type="button"
                            className={`btn btn-sm d-flex align-items-center gap-2 rounded-pill px-3 py-1 fw-medium shadow-none transition-all ${
                              isPermitted
                                ? "btn-success-subtle text-success border border-success-subtle hover-success"
                                : "btn-light text-muted border border-secondary-subtle"
                            }`}
                            style={{ fontSize: "12px", cursor: "pointer" }}
                            onClick={() =>
                              handleToggleProjectPermission(
                                rowData.id,
                                isPermitted,
                                rowData.name
                              )
                            }
                            disabled={isToggling}
                            title="Click to toggle member's project creation power"
                          >
                            {isToggling ? (
                              <span
                                className="spinner-border spinner-border-sm"
                                role="status"
                              ></span>
                            ) : isPermitted ? (
                              <>
                                <FaShieldAlt className="text-success" />
                                <span>Authorized (Lead)</span>
                              </>
                            ) : (
                              <>
                                <FaLock className="text-secondary" />
                                <span>View Only</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    }}
                    style={{ width: "12rem" }}
                  />

                  {/* Status Badge */}
                  <Column
                    header="Status"
                    body={(rowData) => {
                      const badgeInfo = getStatusBadge(rowData.status);
                      return (
                        <span
                          className={`badge ${badgeInfo.bg} px-2 py-1 rounded-pill fw-medium fs-1`}
                        >
                          <span
                            className={`d-inline-block rounded-circle me-1 ${badgeInfo.dot}`}
                            style={{ width: "6px", height: "6px" }}
                          ></span>
                          {rowData.status || "Active"}
                        </span>
                      );
                    }}
                    style={{ width: "8rem" }}
                  />

                  {/* Action Suite */}
                  <Column
                    header="Actions"
                    body={(rowData) => (
                      <div className="d-flex align-items-center gap-1">
                        {/* 360° Dossier View */}
                        <button
                          type="button"
                          className="btn btn-sm btn-light text-primary p-2 rounded-circle"
                          title="View 360° Staff Profile"
                          onClick={() => {
                            setActiveStaff(rowData);
                            setShowViewModal(true);
                          }}
                        >
                          <FaEye />
                        </button>

                        {/* Edit Staff */}
                        <Link
                          to={`/staff/edit-staff/${rowData.id}`}
                          className="btn btn-sm btn-light text-warning p-2 rounded-circle"
                          title="Edit Staff Member"
                        >
                          <FaRegEdit />
                        </Link>

                        {/* KYC Quick Link */}
                        <Link
                          to={`/staff/kyc-detailed/${rowData.id}`}
                          className="btn btn-sm btn-light text-info p-2 rounded-circle"
                          title="Staff KYC Details"
                        >
                          <FaIdCard />
                        </Link>

                        {/* Delete Staff */}
                        <button
                          type="button"
                          className="btn btn-sm btn-light text-danger p-2 rounded-circle"
                          title="Archive / Delete Staff"
                          onClick={() => {
                            setDeleteTargetId(rowData.id);
                            setShowDeleteModal(true);
                          }}
                        >
                          <FaTrashAlt />
                        </button>
                      </div>
                    )}
                    style={{ width: "9.5rem" }}
                  />
                </DataTable>
              </div>
            </div>
          ) : (
            /* Card Matrix View */
            <div className="row g-3 mb-4">
              {filteredStaff.map((s) => {
                const badgeInfo = getStatusBadge(s.status);
                const isPermitted = Boolean(s.can_manage_projects);
                return (
                  <div className="col-12 col-md-6 col-xl-4" key={s.id}>
                    <div className="card border-0 shadow-sm rounded-3 h-100 p-3 hover-shadow transition-all">
                      <div className="d-flex align-items-start justify-content-between mb-3">
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow-sm flex-shrink-0"
                            style={{
                              width: "44px",
                              height: "44px",
                              backgroundColor:
                                s.department === "App Development"
                                  ? "#3b82f6"
                                  : "#6366f1",
                              fontSize: "14px",
                            }}
                          >
                            {getInitials(s.name)}
                          </div>
                          <div>
                            <h5 className="fw-bold mb-0 text-dark">{s.name}</h5>
                            <span className="text-muted fs-1">ID: {s.userid}</span>
                          </div>
                        </div>
                        <span className={`badge ${badgeInfo.bg} px-2 py-1 rounded-pill fs-1`}>
                          {s.status || "Active"}
                        </span>
                      </div>

                      <div className="bg-light p-3 rounded-2 mb-3 fs-2">
                        <div className="d-flex justify-content-between text-muted mb-1">
                          <span>Dept: <strong className="text-dark">{s.department || "General"}</strong></span>
                          <span>Office: <strong className="text-dark">{s.place || "Meerut"}</strong></span>
                        </div>
                        <div className="d-flex justify-content-between text-muted mb-1">
                          <span>Email: <strong className="text-dark">{s.email || "-"}</strong></span>
                        </div>
                        <div className="d-flex justify-content-between text-muted">
                          <span>Hired: {dateTemplate(s, "hire_date")}</span>
                          <span>{s.employment_type || "Full Time"}</span>
                        </div>
                      </div>

                      {/* Project Power Switch in Card */}
                      <div className="d-flex align-items-center justify-content-between p-2 rounded-2 border mb-3">
                        <span className="fs-2 text-muted fw-medium">Project Power:</span>
                        <button
                          type="button"
                          className={`btn btn-sm rounded-pill px-3 py-1 fs-1 fw-bold ${
                            isPermitted
                              ? "btn-success text-white"
                              : "btn-light text-muted border"
                          }`}
                          onClick={() =>
                            handleToggleProjectPermission(s.id, isPermitted, s.name)
                          }
                        >
                          {isPermitted ? "✓ Authorized Lead" : "🔒 View Only"}
                        </button>
                      </div>

                      <div className="d-flex justify-content-end gap-1 pt-2 border-top mt-auto">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => {
                            setActiveStaff(s);
                            setShowViewModal(true);
                          }}
                        >
                          <FaEye /> View Profile
                        </button>
                        <Link
                          to={`/staff/edit-staff/${s.id}`}
                          className="btn btn-sm btn-primary"
                        >
                          <FaRegEdit /> Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODAL: 360° STAFF DOSSIER PROFILE                         */}
          {/* ======================================================== */}
          {showViewModal && activeStaff && (
            <div
              className="modal fade show d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.7)" }}
            >
              <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content border-0 shadow-lg rounded-3">
                  {/* Header Banner */}
                  <div
                    className="p-4 text-white"
                    style={{
                      background:
                        "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                    }}
                  >
                    <div className="d-flex align-items-start justify-content-between">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow"
                          style={{
                            width: "56px",
                            height: "56px",
                            backgroundColor: "#4f46e5",
                            fontSize: "18px",
                          }}
                        >
                          {getInitials(activeStaff.name)}
                        </div>
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <span className="badge bg-primary px-2 py-1 fs-1">
                              {activeStaff.department || "Staff Member"}
                            </span>
                            <span
                              className={`badge ${
                                getStatusBadge(activeStaff.status).bg
                              } px-2 py-1 fs-1`}
                            >
                              {activeStaff.status || "Active"}
                            </span>
                          </div>
                          <h4 className="fw-bolder text-white mb-0">
                            {activeStaff.name}
                          </h4>
                          <span className="text-white-50 fs-2">
                            User ID: {activeStaff.userid} • {activeStaff.place || "Meerut"} Office
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-close btn-close-white"
                        onClick={() => setShowViewModal(false)}
                      ></button>
                    </div>
                  </div>

                  <div className="modal-body p-4">
                    {/* Project Power Control Box */}
                    <div className="p-3 bg-light rounded-3 border mb-4">
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                        <div>
                          <h6 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                            <FaShieldAlt className="text-primary" /> Member Project Creation Power
                          </h6>
                          <p className="text-muted fs-2 mb-0">
                            Controls whether this staff member can create and edit projects in their member panel.
                          </p>
                        </div>
                        <button
                          type="button"
                          className={`btn ${
                            activeStaff.can_manage_projects
                              ? "btn-success"
                              : "btn-outline-secondary"
                          } px-3 py-2 rounded-pill fw-bold d-flex align-items-center gap-2`}
                          onClick={() =>
                            handleToggleProjectPermission(
                              activeStaff.id,
                              Boolean(activeStaff.can_manage_projects),
                              activeStaff.name
                            )
                          }
                          disabled={togglingId === activeStaff.id}
                        >
                          {activeStaff.can_manage_projects ? (
                            <>
                              <FaUnlock /> <span>Power Granted (Lead)</span>
                            </>
                          ) : (
                            <>
                              <FaLock /> <span>View-Only (Click to Grant)</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Information Matrix */}
                    <h6 className="fw-bold text-uppercase fs-2 text-muted mb-3">
                      Staff Matrix & Employment Record
                    </h6>
                    <div className="row g-2 mb-4 fs-2">
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Email Address</span>
                          <strong className="text-dark">{activeStaff.email || "-"}</strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Mobile Contact</span>
                          <strong className="text-dark">{activeStaff.mobile || "-"}</strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Employment Type</span>
                          <strong className="text-dark">{activeStaff.employment_type || "Full Time"}</strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Office Location</span>
                          <strong className="text-dark">{activeStaff.place || "Meerut"}</strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Hire Date</span>
                          <strong className="text-dark">{dateTemplate(activeStaff, "hire_date")}</strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Salary Allocation</span>
                          <strong className="text-dark">
                            ₹{parseFloat(activeStaff.salary || 0).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* KYC Record Snapshot */}
                    <div className="p-3 bg-light rounded-3 border">
                      <div className="d-flex align-items-center justify-content-between mb-2">
                        <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                          <FaIdCard className="text-info" /> Staff KYC Verification
                        </h6>
                        <span className={`badge ${
                          activeStaff.kyc_status === 'Approved' ? 'bg-success' : 'bg-warning'
                        } fs-1`}>
                          {activeStaff.kyc_status || 'Pending KYC'}
                        </span>
                      </div>
                      <p className="fs-2 text-muted mb-2">
                        Aadhar and PAN verification status for official payroll and bank transfers.
                      </p>
                      <Link
                        to={`/staff/kyc-detailed/${activeStaff.id}`}
                        className="btn btn-sm btn-outline-primary"
                      >
                        Open Full KYC Dossier →
                      </Link>
                    </div>
                  </div>

                  <div className="modal-footer bg-light py-2 px-4 justify-content-between">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowViewModal(false)}
                    >
                      Close Dossier
                    </button>

                    <Link
                      to={`/staff/edit-staff/${activeStaff.id}`}
                      className="btn btn-primary d-flex align-items-center gap-1"
                    >
                      <FaRegEdit /> Edit Staff Record
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* MODAL: ARCHIVE / DELETE CONFIRMATION                      */}
          {/* ======================================================== */}
          {showDeleteModal && (
            <div
              className="modal fade show d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.65)" }}
            >
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 shadow-lg rounded-3">
                  <div className="modal-body p-4 text-center">
                    <div className="p-3 bg-danger-subtle text-danger rounded-circle d-inline-flex mb-3">
                      <FaExclamationTriangle className="fs-6" />
                    </div>
                    <h5 className="fw-bold text-dark mb-2">
                      Archive / Delete Staff Member?
                    </h5>
                    <p className="text-muted fs-2 mb-4">
                      Are you sure you want to remove this staff member from the active directory? This action will archive their record.
                    </p>
                    <div className="d-flex justify-content-center gap-2">
                      <button
                        type="button"
                        className="btn btn-light px-4"
                        onClick={() => {
                          setShowDeleteModal(false);
                          setDeleteTargetId(null);
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger px-4"
                        onClick={handleDeleteStaff}
                      >
                        Yes, Delete Staff
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default StaffDetails;
