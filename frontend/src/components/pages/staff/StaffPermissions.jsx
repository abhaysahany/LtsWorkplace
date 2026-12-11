import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import {
  FaShieldAlt,
  FaSearch,
  FaSyncAlt,
  FaFileExport,
  FaLock,
  FaUnlock,
  FaCheck,
  FaTimes,
  FaUserTie,
  FaTasks,
  FaKey,
  FaPuzzlePiece,
  FaCalendarCheck,
  FaChartBar,
  FaClock,
  FaUserCheck,
  FaLayerGroup,
  FaInfoCircle,
  FaSlidersH,
  FaArrowLeft,
  FaCheckDouble,
  FaServer,
} from "react-icons/fa";
import toast from "react-hot-toast";
import {
  getAllStaff,
  updateStaffPermissions,
  bulkUpdateStaffPermissions,
} from "../../../services/AuthServices";

// Extensible System Permission Catalog
const PERMISSION_CATALOG = [
  {
    key: "can_manage_projects",
    label: "Project Management",
    description: "Create, edit, and manage client projects in Member Panel",
    icon: FaLayerGroup,
    badgeColor: "bg-primary-subtle text-primary border border-primary-subtle",
    category: "Core Work",
  },
  {
    key: "can_manage_hostings",
    label: "Hosting & Domains",
    description: "Create, edit, and manage hosting servers and domain portfolios in Member Panel",
    icon: FaServer,
    badgeColor: "bg-success-subtle text-success border border-success-subtle",
    category: "Infrastructure",
  },
  {
    key: "can_manage_addons",
    label: "Addon Modules",
    description: "Create and update project addon points & requirements",
    icon: FaPuzzlePiece,
    badgeColor: "bg-info-subtle text-info border border-info-subtle",
    category: "Core Work",
  },
  {
    key: "can_manage_credentials",
    label: "Credentials Vault",
    description: "View and edit sensitive server/hosting credentials",
    icon: FaKey,
    badgeColor: "bg-warning-subtle text-warning border border-warning-subtle",
    category: "Security",
  },
  {
    key: "can_manage_tasks",
    label: "Task Management",
    description: "Create, assign, and review staff tasks across team",
    icon: FaTasks,
    badgeColor: "bg-purple-subtle text-purple border border-purple-subtle",
    category: "Workflow",
  },
  {
    key: "can_manage_leaves",
    label: "Leave Approvals",
    description: "Review, approve, and reject subordinate leave requests",
    icon: FaCalendarCheck,
    badgeColor: "bg-danger-subtle text-danger border border-danger-subtle",
    category: "HR & Ops",
  },
  {
    key: "can_manage_attendance",
    label: "Attendance Logs",
    description: "Manage working hour logs and attendance overrides",
    icon: FaClock,
    badgeColor: "bg-cyan-subtle text-cyan border border-cyan-subtle",
    category: "HR & Ops",
  },
  {
    key: "can_view_reports",
    label: "Reports & Analytics",
    description: "Access executive performance reports and financial summaries",
    icon: FaChartBar,
    badgeColor: "bg-success-subtle text-success border border-success-subtle",
    category: "Analytics",
  },
];

// Role Presets
const PRESETS = {
  project_lead: {
    name: "Project Manager / Lead",
    description: "Full power over projects, addons, credentials, and tasks",
    permissions: {
      can_manage_projects: true,
      can_manage_addons: true,
      can_manage_credentials: true,
      can_manage_tasks: true,
      can_manage_leaves: false,
      can_manage_attendance: false,
      can_view_reports: true,
    },
  },
  senior_developer: {
    name: "Senior Developer",
    description: "Task delegation, addons, and credential management",
    permissions: {
      can_manage_projects: false,
      can_manage_addons: true,
      can_manage_credentials: true,
      can_manage_tasks: true,
      can_manage_leaves: false,
      can_manage_attendance: false,
      can_view_reports: false,
    },
  },
  operations_lead: {
    name: "Operations & HR Lead",
    description: "Staff leave management, attendance tracking, and reporting",
    permissions: {
      can_manage_projects: false,
      can_manage_addons: false,
      can_manage_credentials: false,
      can_manage_tasks: false,
      can_manage_leaves: true,
      can_manage_attendance: true,
      can_view_reports: true,
    },
  },
  standard_member: {
    name: "Standard Member (View Only)",
    description: "Default restricted access with zero management permissions",
    permissions: {
      can_manage_projects: false,
      can_manage_addons: false,
      can_manage_credentials: false,
      can_manage_tasks: false,
      can_manage_leaves: false,
      can_manage_attendance: false,
      can_view_reports: false,
    },
  },
};

const StaffPermissions = () => {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [selectedStaffIds, setSelectedStaffIds] = useState([]);
  const [selectedStaffMember, setSelectedStaffMember] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [modalPermissions, setModalPermissions] = useState({});
  const [savingId, setSavingId] = useState(null);

  // Fetch staff list
  const fetchStaffData = async () => {
    try {
      setLoading(true);
      const response = await getAllStaff();
      if (response.data && response.data.data) {
        setStaffList(response.data.data);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error("Failed to load staff list");
    }
  };

  useEffect(() => {
    fetchStaffData();
  }, []);

  // Filtered staff list
  const filteredStaff = useMemo(() => {
    return staffList.filter((s) => {
      const q = searchTerm.toLowerCase();
      const matchSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.userid?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q);

      const matchDept =
        departmentFilter === "All" ||
        s.department?.toLowerCase() === departmentFilter.toLowerCase();

      return matchSearch && matchDept;
    });
  }, [staffList, searchTerm, departmentFilter]);

  // KPI Metrics
  const stats = useMemo(() => {
    const total = staffList.length;
    const projectManagers = staffList.filter(
      (s) =>
        Boolean(s.can_manage_projects) ||
        Boolean(s.permissions?.can_manage_projects)
    ).length;

    const taskManagers = staffList.filter((s) =>
      Boolean(s.permissions?.can_manage_tasks)
    ).length;

    const credentialManagers = staffList.filter((s) =>
      Boolean(s.permissions?.can_manage_credentials)
    ).length;

    return {
      total,
      projectManagers,
      taskManagers,
      credentialManagers,
    };
  }, [staffList]);

  // Get effective permission status for a staff member
  const getStaffPermission = (staff, permKey) => {
    if (staff.department === "Admin" || staff.department === "Management") {
      return true;
    }
    if (permKey === "can_manage_projects") {
      return Boolean(staff.can_manage_projects || staff.permissions?.can_manage_projects);
    }
    if (permKey === "can_manage_hostings") {
      return Boolean(staff.can_manage_hostings || staff.permissions?.can_manage_hostings);
    }
    return Boolean(staff.permissions && staff.permissions[permKey]);
  };

  // Instant 1-Click Toggle for any permission in the table
  const handleToggleSinglePermission = async (staff, permKey) => {
    const currentVal = getStaffPermission(staff, permKey);
    const newVal = !currentVal;

    const currentPerms = staff.permissions || {};
    const updatedPerms = {
      ...currentPerms,
      [permKey]: newVal,
    };
    if (permKey === "can_manage_projects") {
      updatedPerms.can_manage_projects = newVal;
    }
    if (permKey === "can_manage_hostings") {
      updatedPerms.can_manage_hostings = newVal;
    }

    try {
      setSavingId(`${staff.id}-${permKey}`);
      const response = await updateStaffPermissions(staff.id, {
        permissions: updatedPerms,
        can_manage_projects: permKey === "can_manage_projects" ? newVal : staff.can_manage_projects,
        can_manage_hostings: permKey === "can_manage_hostings" ? newVal : staff.can_manage_hostings,
      });

      if (response.data && response.data.status === 200) {
        const permDef = PERMISSION_CATALOG.find((p) => p.key === permKey);
        toast.success(
          newVal
            ? `Granted "${permDef?.label}" to ${staff.name}`
            : `Revoked "${permDef?.label}" from ${staff.name}`
        );

        // Optimistic UI state update
        setStaffList((prev) =>
          prev.map((s) =>
            s.id === staff.id
              ? {
                  ...s,
                  permissions: updatedPerms,
                  can_manage_projects:
                    permKey === "can_manage_projects" ? newVal : s.can_manage_projects,
                  can_manage_hostings:
                    permKey === "can_manage_hostings" ? newVal : s.can_manage_hostings,
                }
              : s
          )
        );
      }
      setSavingId(null);
    } catch (error) {
      setSavingId(null);
      toast.error("Failed to update permission");
    }
  };

  // Open detailed configuration modal for a staff member
  const handleOpenConfigModal = (staff) => {
    setSelectedStaffMember(staff);
    const existing = staff.permissions || {};
    const initialPerms = {};
    PERMISSION_CATALOG.forEach((p) => {
      initialPerms[p.key] = getStaffPermission(staff, p.key);
    });
    setModalPermissions(initialPerms);
    setShowConfigModal(true);
  };

  // Apply a role preset in modal
  const applyPresetToModal = (presetKey) => {
    const preset = PRESETS[presetKey];
    if (preset) {
      setModalPermissions({ ...preset.permissions });
      toast.success(`Applied "${preset.name}" preset`);
    }
  };

  // Save Modal Permissions
  const handleSaveModalPermissions = async () => {
    if (!selectedStaffMember) return;
    try {
      setSavingId(selectedStaffMember.id);
      const response = await updateStaffPermissions(selectedStaffMember.id, {
        permissions: modalPermissions,
        can_manage_projects: modalPermissions.can_manage_projects || false,
        can_manage_hostings: modalPermissions.can_manage_hostings || false,
      });

      if (response.data && response.data.status === 200) {
        toast.success(`Access permissions saved for ${selectedStaffMember.name}`);
        setStaffList((prev) =>
          prev.map((s) =>
            s.id === selectedStaffMember.id
              ? {
                  ...s,
                  permissions: modalPermissions,
                  can_manage_projects: modalPermissions.can_manage_projects || false,
                  can_manage_hostings: modalPermissions.can_manage_hostings || false,
                }
              : s
          )
        );
        setShowConfigModal(false);
      }
      setSavingId(null);
    } catch (error) {
      setSavingId(null);
      toast.error("Failed to save permissions");
    }
  };

  // Bulk Apply Preset to selected staff
  const handleBulkApplyPreset = async (presetKey) => {
    if (!selectedStaffIds.length) {
      toast.error("Please select one or more staff members first");
      return;
    }
    const preset = PRESETS[presetKey];
    if (!preset) return;

    try {
      setLoading(true);
      const response = await bulkUpdateStaffPermissions({
        staff_ids: selectedStaffIds,
        permissions: preset.permissions,
      });

      if (response.data && response.data.status === 200) {
        toast.success(
          `Applied "${preset.name}" preset to ${selectedStaffIds.length} staff members`
        );
        fetchStaffData();
        setSelectedStaffIds([]);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error("Bulk permission update failed");
    }
  };

  // Export Matrix to CSV
  const exportPermissionMatrix = () => {
    if (!staffList.length) return;
    const headers = [
      "Staff Name",
      "User ID",
      "Department",
      ...PERMISSION_CATALOG.map((p) => p.label),
    ];
    const rows = staffList.map((s) => [
      `"${s.name || ""}"`,
      `"${s.userid || ""}"`,
      `"${s.department || ""}"`,
      ...PERMISSION_CATALOG.map((p) => (getStaffPermission(s, p.key) ? "YES" : "NO")),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ERP_Staff_Permission_Matrix_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Permission Matrix exported to CSV");
  };

  // Initials
  const getInitials = (name) => {
    if (!name) return "ST";
    const parts = name.trim().split(" ");
    return (parts.length >= 2 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase();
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
                      <FaShieldAlt className="fs-5" />
                    </span>
                    <div>
                      <h4 className="mb-0 fw-bold text-dark">
                        Staff Role & Permission Management Center
                      </h4>
                      <p className="text-muted fs-2 mb-0">
                        Granular modular access control, feature delegation & role presets
                      </p>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <Link
                    to="/staff/staff-details"
                    className="btn btn-outline-secondary btn-sm rounded-pill px-3 py-2 d-flex align-items-center gap-1"
                  >
                    <FaArrowLeft /> <span>Staff Directory</span>
                  </Link>

                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm rounded-pill px-3 py-2 d-flex align-items-center gap-1"
                    onClick={exportPermissionMatrix}
                    title="Export Matrix"
                  >
                    <FaFileExport /> <span>Export Matrix</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-light btn-sm rounded-pill px-3 py-2 text-muted"
                    onClick={fetchStaffData}
                    title="Refresh"
                  >
                    <FaSyncAlt className={loading ? "fa-spin" : ""} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Analytics Ribbon */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)",
                  borderLeft: "4px solid #4f46e5",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    Total Staff
                  </span>
                  <div className="p-2 rounded-circle bg-indigo-subtle text-primary">
                    <FaUserTie />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-dark">{stats.total}</h3>
                <div className="mt-2 text-muted fs-2">Managed Team Accounts</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    Project Managers
                  </span>
                  <div className="p-2 rounded-circle bg-success-subtle text-success">
                    <FaLayerGroup />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-success">
                  {stats.projectManagers}
                </h3>
                <div className="mt-2 text-muted fs-2">Can create & edit client projects</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #fdf4ff 0%, #ffffff 100%)",
                  borderLeft: "4px solid #a855f7",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    Task Delegators
                  </span>
                  <div className="p-2 rounded-circle bg-purple-subtle text-purple">
                    <FaTasks />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-purple">{stats.taskManagers}</h3>
                <div className="mt-2 text-muted fs-2">Can assign & review team tasks</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #fffbeb 0%, #ffffff 100%)",
                  borderLeft: "4px solid #f59e0b",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    Vault Access Leads
                  </span>
                  <div className="p-2 rounded-circle bg-warning-subtle text-warning">
                    <FaKey />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-warning">
                  {stats.credentialManagers}
                </h3>
                <div className="mt-2 text-muted fs-2">Can manage hosting & credentials</div>
              </div>
            </div>
          </div>

          {/* Quick Preset Bar */}
          <div className="card border-0 shadow-sm rounded-3 mb-4">
            <div className="card-body p-3">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-dark-subtle text-dark px-2 py-1 fs-2">
                    <FaSlidersH className="me-1" /> Quick Role Presets:
                  </span>
                  <span className="text-muted fs-2">
                    Select staff members below to batch apply preset:
                  </span>
                </div>

                <div className="d-flex gap-2 flex-wrap">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary rounded-pill px-3"
                    onClick={() => handleBulkApplyPreset("project_lead")}
                  >
                    👑 Project Manager
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-info rounded-pill px-3"
                    onClick={() => handleBulkApplyPreset("senior_developer")}
                  >
                    💻 Senior Developer
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-warning rounded-pill px-3"
                    onClick={() => handleBulkApplyPreset("operations_lead")}
                  >
                    📋 HR & Operations
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                    onClick={() => handleBulkApplyPreset("standard_member")}
                  >
                    🔒 Standard View-Only
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Search & Filter Strip */}
          <div className="card border-0 shadow-sm rounded-3 mb-4">
            <div className="card-body p-3">
              <div className="row g-2 align-items-center">
                <div className="col-12 col-md-6 col-lg-5">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-0"
                      placeholder="Search staff by name, email, department, user ID..."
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

                <div className="col-12 col-md-4 col-lg-3">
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

                <div className="col-auto ms-auto text-muted fs-2">
                  Showing <strong>{filteredStaff.length}</strong> staff accounts
                </div>
              </div>
            </div>
          </div>

          {/* Master ERP Permission Matrix Table */}
          <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-4">
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 fs-2">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: "3rem" }} className="text-center">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={
                            filteredStaff.length > 0 &&
                            selectedStaffIds.length === filteredStaff.length
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedStaffIds(filteredStaff.map((s) => s.id));
                            } else {
                              setSelectedStaffIds([]);
                            }
                          }}
                        />
                      </th>
                      <th style={{ minWidth: "14rem" }}>Staff Member</th>
                      <th style={{ minWidth: "9rem" }}>Department</th>
                      {/* Permission Headers */}
                      {PERMISSION_CATALOG.map((perm) => {
                        const Icon = perm.icon;
                        return (
                          <th
                            key={perm.key}
                            style={{ minWidth: "9.5rem", textAlign: "center" }}
                            title={perm.description}
                          >
                            <div className="d-flex align-items-center justify-content-center gap-1">
                              <Icon className="text-muted" />
                              <span>{perm.label}</span>
                            </div>
                          </th>
                        );
                      })}
                      <th style={{ width: "6rem", textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStaff.length > 0 ? (
                      filteredStaff.map((staff, idx) => (
                        <tr key={staff.id}>
                          {/* Selection Checkbox */}
                          <td className="text-center">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              checked={selectedStaffIds.includes(staff.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedStaffIds((prev) => [...prev, staff.id]);
                                } else {
                                  setSelectedStaffIds((prev) =>
                                    prev.filter((id) => id !== staff.id)
                                  );
                                }
                              }}
                            />
                          </td>

                          {/* Staff Info */}
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div
                                className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow-sm flex-shrink-0"
                                style={{
                                  width: "34px",
                                  height: "34px",
                                  backgroundColor:
                                    staff.department === "App Development"
                                      ? "#3b82f6"
                                      : "#6366f1",
                                  fontSize: "12px",
                                }}
                              >
                                {getInitials(staff.name)}
                              </div>
                              <div>
                                <button
                                  type="button"
                                  className="btn btn-link p-0 text-start text-dark fw-bold text-decoration-none hover-primary mb-0"
                                  onClick={() => handleOpenConfigModal(staff)}
                                >
                                  {staff.name}
                                </button>
                                <div className="text-muted fs-1">
                                  ID: {staff.userid} • {staff.email}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Department */}
                          <td>
                            <span className="badge bg-light text-dark border px-2 py-1 fs-1">
                              {staff.department || "General"}
                            </span>
                          </td>

                          {/* Modular Permission Toggles */}
                          {PERMISSION_CATALOG.map((perm) => {
                            const isGranted = getStaffPermission(staff, perm.key);
                            const isSaving = savingId === `${staff.id}-${perm.key}`;

                            return (
                              <td key={perm.key} className="text-center">
                                <button
                                  type="button"
                                  className={`btn btn-sm rounded-pill px-2 py-1 fs-1 fw-bold d-inline-flex align-items-center gap-1 transition-all ${
                                    isGranted
                                      ? "btn-success-subtle text-success border border-success-subtle hover-success"
                                      : "btn-light text-muted border"
                                  }`}
                                  onClick={() =>
                                    handleToggleSinglePermission(staff, perm.key)
                                  }
                                  disabled={isSaving}
                                  title={`Toggle ${perm.label} for ${staff.name}`}
                                >
                                  {isSaving ? (
                                    <span className="spinner-border spinner-border-sm"></span>
                                  ) : isGranted ? (
                                    <>
                                      <FaCheck /> <span>Granted</span>
                                    </>
                                  ) : (
                                    <>
                                      <FaLock className="text-muted" /> <span>Off</span>
                                    </>
                                  )}
                                </button>
                              </td>
                            );
                          })}

                          {/* Action Button */}
                          <td className="text-center">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary p-2 rounded-circle"
                              onClick={() => handleOpenConfigModal(staff)}
                              title="Open Full Access Inspector"
                            >
                              <FaSlidersH />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4 + PERMISSION_CATALOG.length}
                          className="text-center py-5 text-muted"
                        >
                          <FaInfoCircle className="fs-6 mb-2" />
                          <p className="mb-0">No staff members match the selected criteria.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* MODAL: GRANULAR STAFF ACCESS INSPECTOR                    */}
          {/* ======================================================== */}
          {showConfigModal && selectedStaffMember && (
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
                      background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                    }}
                  >
                    <div className="d-flex align-items-start justify-content-between">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow"
                          style={{
                            width: "52px",
                            height: "52px",
                            backgroundColor: "#4f46e5",
                            fontSize: "16px",
                          }}
                        >
                          {getInitials(selectedStaffMember.name)}
                        </div>
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <span className="badge bg-primary px-2 py-1 fs-1">
                              {selectedStaffMember.department || "Staff"}
                            </span>
                            <span className="badge bg-light text-dark px-2 py-1 fs-1">
                              ID: {selectedStaffMember.userid}
                            </span>
                          </div>
                          <h4 className="fw-bold text-white mb-0">
                            {selectedStaffMember.name}
                          </h4>
                          <span className="text-white-50 fs-2">
                            Configure Granular Access Powers & Delegation
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-close btn-close-white"
                        onClick={() => setShowConfigModal(false)}
                      ></button>
                    </div>
                  </div>

                  <div className="modal-body p-4">
                    {/* Role Presets in Modal */}
                    <div className="p-3 bg-light rounded-3 border mb-4">
                      <span className="fs-2 text-muted fw-bold d-block mb-2">
                        Apply Instant Role Preset:
                      </span>
                      <div className="d-flex gap-2 flex-wrap">
                        {Object.entries(PRESETS).map(([key, preset]) => (
                          <button
                            key={key}
                            type="button"
                            className="btn btn-sm btn-outline-dark rounded-pill px-3"
                            onClick={() => applyPresetToModal(key)}
                          >
                            {preset.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Granular Permission Toggles List */}
                    <h6 className="fw-bold text-uppercase fs-2 text-muted mb-3">
                      Module Access Switches
                    </h6>

                    <div className="row g-3">
                      {PERMISSION_CATALOG.map((perm) => {
                        const Icon = perm.icon;
                        const isChecked = Boolean(modalPermissions[perm.key]);

                        return (
                          <div className="col-12" key={perm.key}>
                            <div
                              className={`p-3 rounded-3 border transition-all ${
                                isChecked ? "bg-light border-primary" : "bg-white"
                              }`}
                            >
                              <div className="d-flex align-items-center justify-content-between">
                                <div className="d-flex align-items-center gap-3">
                                  <div
                                    className={`p-2 rounded-3 ${
                                      isChecked
                                        ? "bg-primary text-white"
                                        : "bg-light text-muted"
                                    }`}
                                  >
                                    <Icon className="fs-4" />
                                  </div>
                                  <div>
                                    <h6 className="fw-bold text-dark mb-1">
                                      {perm.label}
                                    </h6>
                                    <p className="text-muted fs-2 mb-0">
                                      {perm.description}
                                    </p>
                                  </div>
                                </div>

                                <div className="form-check form-switch">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    role="switch"
                                    id={`perm-switch-${perm.key}`}
                                    style={{
                                      width: "2.75rem",
                                      height: "1.35rem",
                                      cursor: "pointer",
                                    }}
                                    checked={isChecked}
                                    onChange={(e) =>
                                      setModalPermissions((prev) => ({
                                        ...prev,
                                        [perm.key]: e.target.checked,
                                      }))
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="modal-footer bg-light py-2 px-4 justify-content-between">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowConfigModal(false)}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="btn btn-primary px-4"
                      disabled={savingId === selectedStaffMember.id}
                      onClick={handleSaveModalPermissions}
                    >
                      {savingId === selectedStaffMember.id
                        ? "Saving..."
                        : "✓ Save Permissions"}
                    </button>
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

export default StaffPermissions;
