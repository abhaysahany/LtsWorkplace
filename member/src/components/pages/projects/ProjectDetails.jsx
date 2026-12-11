import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import {
  FaRegEdit,
  FaTrashAlt,
  FaEye,
  FaPlus,
  FaSearch,
  FaKey,
  FaFilter,
  FaFileExport,
  FaSyncAlt,
  FaThLarge,
  FaList,
  FaLock,
  FaCheckCircle,
  FaClock,
  FaShieldAlt,
  FaExclamationTriangle,
  FaGlobe,
  FaMoneyBillWave,
  FaLaptopCode,
  FaCalendarAlt,
  FaLayerGroup,
  FaInfoCircle,
} from "react-icons/fa";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  getAllProjects,
  createNewProject,
  loadProject,
  updateProjectData,
  updateProjectStatus,
  deleteProject,
  getProjectPayment,
  getAllThemes,
  getStaffProfile,
} from "../../../services/AuthServices";
import { getStaffData, dateTemplate } from "../../../config";

const checkManagePower = (staffObj) => {
  if (!staffObj) return false;
  return Boolean(
    staffObj.can_manage_projects === 1 ||
      staffObj.can_manage_projects === true ||
      staffObj.can_manage_projects === "1" ||
      staffObj.permissions?.can_manage_projects === 1 ||
      staffObj.permissions?.can_manage_projects === true ||
      staffObj.permissions?.can_manage_projects === "1" ||
      staffObj.department === "Admin" ||
      staffObj.department === "Management" ||
      staffObj.department === "Project Manager" ||
      staffObj.role === "admin" ||
      staffObj.is_admin
  );
};

const ProjectDetails = () => {
  // Current logged in staff & permission power (initialized from local storage, updated live from DB)
  const [currentStaff, setCurrentStaff] = useState(() => {
    const raw = getStaffData();
    return raw?.data || raw || {};
  });

  const [canManageProjects, setCanManageProjects] = useState(() => {
    const raw = getStaffData();
    const obj = raw?.data || raw || {};
    return checkManagePower(obj);
  });

  // States
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [themes, setThemes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sponsorFilter, setSponsorFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Active item & payments for modals
  const [activeProject, setActiveProject] = useState(null);
  const [activePayments, setActivePayments] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [activeAddTab, setActiveAddTab] = useState("general");
  const [activeEditTab, setActiveEditTab] = useState("general");
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Forms
  const {
    register: registerAdd,
    handleSubmit: handleSubmitAdd,
    formState: { errors: errorsAdd, isSubmitting: isSubmittingAdd },
    reset: resetAdd,
    setError: setErrorAdd,
  } = useForm({
    defaultValues: {
      name: "",
      amount: "",
      start_date: new Date().toISOString().split("T")[0],
      end_date: "",
      domain: "",
      sponsored: "N2N Solutions",
      project_type: "Website",
      technology: "PHP/React",
      authentication: "Password",
      deposit_type: "Gateway Deposit",
      withdrawal_type: "Gateway Withdrawal",
      currency: "INR",
      theme: "",
      admin_theme: "",
      perticular: "",
      status: "Open",
    },
  });

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    formState: { errors: errorsEdit, isSubmitting: isSubmittingEdit },
    reset: resetEdit,
    setValue: setValueEdit,
  } = useForm();

  // Fetch Projects Data
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await getAllProjects();
      if (response.data && response.data.data) {
        setProjects(response.data.data);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error("Failed to load project portfolio");
    }
  };

  // Fetch Themes for Dropdowns
  const fetchThemes = async () => {
    try {
      const response = await getAllThemes();
      if (response.data && response.data.themes) {
        setThemes(response.data.themes);
      }
    } catch (error) {
      console.log("Themes load skipped:", error);
    }
  };

  // Fetch fresh staff permissions live from database
  const fetchFreshPermissions = async () => {
    try {
      const raw = getStaffData();
      const staffId = raw?.data?.id || raw?.id;
      if (staffId) {
        const response = await getStaffProfile(staffId);
        if (response.data && response.data.data) {
          const fresh = response.data.data;
          setCurrentStaff(fresh);
          const hasPower = checkManagePower(fresh);
          setCanManageProjects(hasPower);

          // Synchronize localStorage with latest database state
          if (raw) {
            const updated = {
              ...raw,
              data: {
                ...(raw.data || raw),
                ...fresh,
                can_manage_projects: fresh.can_manage_projects,
                permissions: fresh.permissions || {},
              },
            };
            localStorage.setItem("staffData", JSON.stringify(updated));
          }
        }
      }
    } catch (err) {
      console.log("Could not refresh live permissions:", err);
    }
  };

  useEffect(() => {
    fetchFreshPermissions();
    fetchProjects();
    fetchThemes();
  }, []);

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return projects.filter((item) => {
      // Search term matching
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.domain?.toLowerCase().includes(query) ||
        item.technology?.toLowerCase().includes(query) ||
        item.givenBy?.toLowerCase().includes(query) ||
        item.perticular?.toLowerCase().includes(query);

      // Status match
      const matchesStatus =
        statusFilter === "All" ||
        item.status?.toLowerCase() === statusFilter.toLowerCase();

      // Type match
      const matchesType =
        typeFilter === "All" ||
        item.project_type?.toLowerCase() === typeFilter.toLowerCase();

      // Sponsor match
      const matchesSponsor =
        sponsorFilter === "All" ||
        item.givenBy?.toLowerCase() === sponsorFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesType && matchesSponsor;
    });
  }, [projects, searchTerm, statusFilter, typeFilter, sponsorFilter]);

  // KPI Calculations
  const stats = useMemo(() => {
    const total = projects.length;
    const open = projects.filter((p) => p.status === "Open").length;
    const tested = projects.filter((p) => p.status === "Tested").length;
    const given = projects.filter((p) => p.status === "Given").length;
    const completed = projects.filter((p) => p.status === "Completed").length;
    const dumped = projects.filter((p) => p.status === "Dumped" || p.status === "Dump").length;
    const inProgress = open + tested + given;

    const totalPortfolioValue = projects.reduce(
      (acc, p) => acc + (parseFloat(p.amount) || 0),
      0
    );
    const totalBalanceDue = projects.reduce(
      (acc, p) => acc + (parseFloat(p.balance) || 0),
      0
    );
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      open,
      tested,
      given,
      completed,
      dumped,
      inProgress,
      totalPortfolioValue,
      totalBalanceDue,
      completionRate,
    };
  }, [projects]);

  // Status Badge Helper
  const getStatusBadge = (status) => {
    const s = (status || "Open").toLowerCase();
    switch (s) {
      case "completed":
        return {
          bg: "bg-success-subtle text-success border border-success-subtle",
          dot: "bg-success",
          label: "Completed",
        };
      case "open":
        return {
          bg: "bg-warning-subtle text-warning border border-warning-subtle",
          dot: "bg-warning",
          label: "Open / Planning",
        };
      case "tested":
        return {
          bg: "bg-info-subtle text-info border border-info-subtle",
          dot: "bg-info",
          label: "Tested / QA",
        };
      case "given":
        return {
          bg: "bg-primary-subtle text-primary border border-primary-subtle",
          dot: "bg-primary",
          label: "Given to Client",
        };
      case "dumped":
      case "dump":
        return {
          bg: "bg-dark-subtle text-dark border border-dark-subtle",
          dot: "bg-dark",
          label: "Dumped / Archived",
        };
      default:
        return {
          bg: "bg-secondary-subtle text-secondary border border-secondary-subtle",
          dot: "bg-secondary",
          label: status || "Pending",
        };
    }
  };

  // Quick Inline Status Change (Authorized only)
  const handleQuickStatusChange = async (projectId, newStatus) => {
    if (!canManageProjects) {
      toast.error("Permission Denied: Only selected members can change project status");
      return;
    }
    try {
      const response = await updateProjectStatus(newStatus, projectId);
      if (response.data && (response.data.status === 200 || response.data.code === 200)) {
        toast.success(`Project status updated to ${newStatus}`);
        setProjects((prev) =>
          prev.map((p) => (p.id === projectId ? { ...p, status: newStatus } : p))
        );
      }
    } catch (error) {
      toast.error("Failed to update project status");
    }
  };

  // Open 360° Project Details View Modal
  const handleOpenViewModal = async (project) => {
    setActiveProject(project);
    setShowViewModal(true);
    try {
      setModalLoading(true);
      const res = await loadProject(project.id);
      if (res.data && res.data.project) {
        setActiveProject(res.data.project);
      }
      const payRes = await getProjectPayment(project.id);
      if (payRes.data && payRes.data.entries) {
        setActivePayments(payRes.data.entries);
      }
      setModalLoading(false);
    } catch (error) {
      setModalLoading(false);
    }
  };

  // Open Edit Modal (Authorized only)
  const handleOpenEditModal = async (project) => {
    if (!canManageProjects) {
      toast.error("View Only: You do not have permission to edit projects.");
      return;
    }
    setActiveProject(project);
    setShowEditModal(true);
    setActiveEditTab("general");
    setModalLoading(true);

    try {
      const res = await loadProject(project.id);
      const data = res.data?.project || project;
      resetEdit({
        name: data.name || "",
        amount: data.amount || "",
        balance: data.balance || data.amount || "",
        start_date: data.start_date ? data.start_date.split("T")[0] : "",
        end_date: data.end_date ? data.end_date.split("T")[0] : "",
        domain: data.domain || "",
        sponsored: data.givenBy || "N2N Solutions",
        project_type: data.project_type || "Website",
        technology: data.technology || "PHP/React",
        authentication: data.auth_type || "Password",
        deposit_type: data.deposit_type || "Gateway Deposit",
        withdrawal_type: data.withdrawal_type || "Gateway Withdrawal",
        theme: data.theme || "",
        admin_theme: data.admin_theme || "",
        perticular: data.perticular || "",
        status: data.status || "Open",
      });

      const payRes = await getProjectPayment(project.id);
      if (payRes.data && payRes.data.entries) {
        setActivePayments(payRes.data.entries);
      }
      setModalLoading(false);
    } catch (error) {
      setModalLoading(false);
      toast.error("Failed to load project details for editing");
    }
  };

  // Handle Add Project Submit
  const onAddSubmit = async (data) => {
    if (!canManageProjects) {
      toast.error("Permission Denied: Only selected members can create projects.");
      return;
    }
    try {
      const response = await createNewProject(data);
      if (response.data && (response.data.status === 201 || response.data.code === 200)) {
        toast.success("ERP Project created successfully!");
        setShowAddModal(false);
        resetAdd();
        fetchProjects();
      } else {
        toast.error(response.data?.message || "Project creation failed");
      }
    } catch (error) {
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setErrorAdd(field, { message: errs[field][0] });
        });
        toast.error("Please correct the form errors");
      } else {
        toast.error(error.response?.data?.message || "Failed to create project");
      }
    }
  };

  // Handle Edit Project Submit
  const onEditSubmit = async (data) => {
    if (!canManageProjects || !activeProject) {
      toast.error("Permission Denied");
      return;
    }
    try {
      const response = await updateProjectData(data, activeProject.id);
      if (response.data && (response.data.status === 201 || response.data.status === 200)) {
        toast.success("Project updated successfully!");
        setShowEditModal(false);
        fetchProjects();
      } else {
        toast.error(response.data?.message || "Failed to update project");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update project");
    }
  };

  // Confirm and Execute Delete (Authorized only)
  const handleDeleteProject = async () => {
    if (!canManageProjects || !deleteTargetId) return;
    try {
      const response = await deleteProject(deleteTargetId);
      if (response.data && (response.data.status === 200 || response.data.code === 200)) {
        toast.success("Project archived/deleted successfully");
        setShowDeleteModal(false);
        setDeleteTargetId(null);
        fetchProjects();
      }
    } catch (error) {
      toast.error("Failed to delete project");
    }
  };

  // CSV Export Helper
  const exportToCSV = () => {
    if (!projects.length) {
      toast.error("No projects to export");
      return;
    }
    const headers = [
      "ID",
      "Project Name",
      "Domain",
      "Sponsor",
      "Type",
      "Technology",
      "Contract Amount",
      "Balance",
      "Start Date",
      "Close Date",
      "Status",
    ];
    const rows = projects.map((p) => [
      p.id,
      `"${p.name || ""}"`,
      `"${p.domain || ""}"`,
      `"${p.givenBy || ""}"`,
      `"${p.project_type || ""}"`,
      `"${p.technology || ""}"`,
      p.amount || 0,
      p.balance || 0,
      p.start_date || "",
      p.end_date || "",
      p.status || "Open",
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ERP_Projects_Portfolio_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Portfolio exported to CSV");
  };

  // Duration Helper
  const getTimelineBadge = (startDate, endDate) => {
    if (!startDate) return <span className="text-muted">-</span>;
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : null;
    const now = new Date();

    if (end) {
      const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) {
        return (
          <span className="badge bg-danger-subtle text-danger fs-1 px-2 py-1">
            Overdue by {Math.abs(diffDays)}d
          </span>
        );
      } else if (diffDays === 0) {
        return (
          <span className="badge bg-warning-subtle text-warning fs-1 px-2 py-1">
            Due Today
          </span>
        );
      } else {
        return (
          <span className="badge bg-primary-subtle text-primary fs-1 px-2 py-1">
            {diffDays} days left
          </span>
        );
      }
    }
    return (
      <span className="badge bg-light text-dark fs-1 px-2 py-1">
        In Progress
      </span>
    );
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
                      <FaLayerGroup className="fs-5" />
                    </span>
                    <div>
                      <h4 className="mb-0 fw-bold text-dark">
                        ERP Project Management Suite
                      </h4>
                      <p className="text-muted fs-2 mb-0">
                        Enterprise project repository, tech matrix & lifecycle tracking
                      </p>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  {/* Permission Indicator */}
                  {canManageProjects ? (
                    <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill fw-medium d-flex align-items-center gap-1 border border-success-subtle">
                      <FaShieldAlt /> Full Project Power (Admin / Lead)
                    </span>
                  ) : (
                    <span
                      className="badge bg-secondary-subtle text-secondary px-3 py-2 rounded-pill fw-medium d-flex align-items-center gap-1 border border-secondary-subtle"
                      title="Only members with project power given by admin can create and edit projects. Payments are managed by admin."
                    >
                      <FaLock /> View-Only Access (Project Member)
                    </span>
                  )}

                  {/* Add Project Button (Only for authorized members) */}
                  {canManageProjects && (
                    <Link
                      to="/project/create-project"
                      className="btn btn-primary d-flex align-items-center gap-2 shadow-sm rounded-pill px-3 py-2"
                    >
                      <FaPlus /> <span>New ERP Project</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    className="btn btn-outline-secondary d-flex align-items-center gap-1 rounded-pill px-3 py-2"
                    onClick={exportToCSV}
                    title="Export Portfolio to CSV"
                  >
                    <FaFileExport /> <span>Export</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-light d-flex align-items-center gap-1 rounded-pill px-3 py-2 text-muted"
                    onClick={fetchProjects}
                    title="Refresh List"
                  >
                    <FaSyncAlt className={loading ? "fa-spin" : ""} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ERP Executive KPI Metric Ribbon */}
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
                    Total Projects
                  </span>
                  <div className="p-2 rounded-circle bg-indigo-subtle text-primary">
                    <FaLayerGroup />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-dark">{stats.total}</h3>
                  <span className="badge bg-primary-subtle text-primary fs-1">
                    ₹{stats.totalPortfolioValue.toLocaleString("en-IN")} Value
                  </span>
                </div>
                <div className="mt-2 text-muted fs-2">
                  Portfolio Across Web & Mobile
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
                    In Progress
                  </span>
                  <div className="p-2 rounded-circle bg-warning-subtle text-warning">
                    <FaClock />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-dark">
                    {stats.inProgress}
                  </h3>
                  <div className="d-flex gap-1 fs-1">
                    <span className="badge bg-warning text-white">
                      {stats.open} Open
                    </span>
                    <span className="badge bg-info text-white">
                      {stats.tested} QA
                    </span>
                    <span className="badge bg-primary text-white">
                      {stats.given} Given
                    </span>
                  </div>
                </div>
                <div className="mt-2 text-muted fs-2">
                  Active Lifecycle Pipelines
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
                    Completed
                  </span>
                  <div className="p-2 rounded-circle bg-success-subtle text-success">
                    <FaCheckCircle />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-success">
                    {stats.completed}
                  </h3>
                  <span className="badge bg-success-subtle text-success fs-1">
                    {stats.completionRate}% Delivery Rate
                  </span>
                </div>
                <div className="progress mt-2" style={{ height: "4px" }}>
                  <div
                    className="progress-bar bg-success"
                    style={{ width: `${stats.completionRate}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-3 h-100 p-3"
                style={{
                  background:
                    "linear-gradient(135deg, #fef2f2 0%, #ffffff 100%)",
                  borderLeft: "4px solid #ef4444",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">
                    Balance Outstanding
                  </span>
                  <div className="p-2 rounded-circle bg-danger-subtle text-danger">
                    <FaMoneyBillWave />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-danger">
                    ₹{stats.totalBalanceDue.toLocaleString("en-IN")}
                  </h3>
                  <span className="badge bg-danger-subtle text-danger fs-1">
                    Admin Managed
                  </span>
                </div>
                <div className="mt-2 text-muted fs-2">
                  Payments Handled Exclusively by Admin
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
                      { key: "All", label: "All", count: stats.total },
                      { key: "Open", label: "Open", count: stats.open },
                      { key: "Tested", label: "Tested", count: stats.tested },
                      { key: "Given", label: "Given", count: stats.given },
                      { key: "Completed", label: "Completed", count: stats.completed },
                      { key: "Dumped", label: "Dumped", count: stats.dumped },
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
                      placeholder="Search by project name, tech stack, client, domain..."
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

                {/* Project Type Filter */}
                <div className="col-6 col-md-3 col-lg-auto">
                  <select
                    className="form-select bg-light border-0"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    <option value="All">All Types</option>
                    <option value="Website">Website</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Sponsor Filter */}
                <div className="col-6 col-md-3 col-lg-auto">
                  <select
                    className="form-select bg-light border-0"
                    value={sponsorFilter}
                    onChange={(e) => setSponsorFilter(e.target.value)}
                  >
                    <option value="All">All Sponsors</option>
                    <option value="N2N Solutions">N2N Solutions</option>
                    <option value="Personal">Personal</option>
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
                      title="Grid Matrix View"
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
                  value={filteredProjects}
                  loading={loading}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  dataKey="id"
                  stripedRows
                  emptyMessage={
                    <div className="text-center py-5 text-muted">
                      <FaInfoCircle className="fs-6 mb-2 text-secondary" />
                      <p className="mb-0">No projects match the selected criteria.</p>
                    </div>
                  }
                  className="p-datatable-sm"
                  tableStyle={{ minWidth: "60rem" }}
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

                  {/* Project Name & Domain & Tech */}
                  <Column
                    header="Project & Architecture"
                    body={(rowData) => (
                      <div>
                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            className="btn btn-link p-0 text-start text-dark fw-bold text-decoration-none hover-primary"
                            onClick={() => handleOpenViewModal(rowData)}
                          >
                            {rowData.name}
                          </button>
                          {rowData.project_type && (
                            <span className="badge bg-light text-muted fs-1 border">
                              {rowData.project_type}
                            </span>
                          )}
                        </div>

                        <div className="d-flex align-items-center gap-2 mt-1 fs-1 text-muted">
                          {rowData.domain ? (
                            <a
                              href={
                                rowData.domain.startsWith("http")
                                  ? rowData.domain
                                  : `https://${rowData.domain}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary text-decoration-none d-flex align-items-center gap-1"
                            >
                              <FaGlobe className="fs-1" /> {rowData.domain}
                            </a>
                          ) : (
                            <span className="text-muted">No domain assigned</span>
                          )}
                          <span>•</span>
                          <span className="badge bg-primary-subtle text-primary fs-1">
                            {rowData.technology || "PHP/React"}
                          </span>
                        </div>
                      </div>
                    )}
                  />

                  {/* Client / Sponsored By */}
                  <Column
                    header="Sponsored By"
                    body={(rowData) => (
                      <span className="badge bg-light text-dark border px-2 py-1 fs-2">
                        {rowData.givenBy || "N2N Solutions"}
                      </span>
                    )}
                    style={{ width: "10rem" }}
                  />

                  {/* Timelines & Health */}
                  <Column
                    header="Timelines"
                    body={(rowData) => (
                      <div className="fs-2">
                        <div className="text-dark fw-semibold">
                          {dateTemplate(rowData, "start_date")}
                        </div>
                        <div className="text-muted d-flex align-items-center gap-1 mt-1">
                          <span>To: {rowData.end_date ? dateTemplate(rowData, "end_date") : "Open"}</span>
                        </div>
                        <div className="mt-1">
                          {getTimelineBadge(rowData.start_date, rowData.end_date)}
                        </div>
                      </div>
                    )}
                    style={{ width: "11rem" }}
                  />

                  {/* Commercials (Contract & Balance) */}
                  <Column
                    header="Commercials"
                    body={(rowData) => {
                      const amt = parseFloat(rowData.amount) || 0;
                      const bal = parseFloat(rowData.balance) || 0;
                      const paid = amt - bal;
                      return (
                        <div className="fs-2">
                          <div className="fw-bold text-dark">
                            ₹{amt.toLocaleString("en-IN")}
                          </div>
                          <div className="d-flex align-items-center gap-1 mt-1">
                            {bal <= 0 ? (
                              <span className="badge bg-success-subtle text-success fs-1">
                                Fully Paid
                              </span>
                            ) : (
                              <span className="badge bg-danger-subtle text-danger fs-1">
                                Due: ₹{bal.toLocaleString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    }}
                    style={{ width: "10rem" }}
                  />

                  {/* Status with Quick Inline Switcher for Authorized Users */}
                  <Column
                    header="Lifecycle Status"
                    body={(rowData) => {
                      const badgeInfo = getStatusBadge(rowData.status);
                      if (!canManageProjects) {
                        return (
                          <span
                            className={`badge ${badgeInfo.bg} px-3 py-2 rounded-pill fw-medium`}
                          >
                            <span
                              className={`d-inline-block rounded-circle me-1 ${badgeInfo.dot}`}
                              style={{ width: "6px", height: "6px" }}
                            ></span>
                            {rowData.status || "Open"}
                          </span>
                        );
                      }
                      return (
                        <select
                          className={`form-select form-select-sm fw-semibold rounded-pill ${badgeInfo.bg}`}
                          style={{ width: "8.5rem", fontSize: "12px" }}
                          value={rowData.status || "Open"}
                          onChange={(e) =>
                            handleQuickStatusChange(rowData.id, e.target.value)
                          }
                        >
                          <option value="Open">Open</option>
                          <option value="Tested">Tested</option>
                          <option value="Given">Given</option>
                          <option value="Completed">Completed</option>
                          <option value="Dumped">Dumped</option>
                        </select>
                      );
                    }}
                    style={{ width: "10.5rem" }}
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
                          title="View 360° ERP Details"
                          onClick={() => handleOpenViewModal(rowData)}
                        >
                          <FaEye />
                        </button>

                        {/* Edit Project (Authorized only) */}
                        {canManageProjects && (
                          <Link
                            to={`/project/edit-details/${rowData.id}`}
                            className="btn btn-sm btn-light text-warning p-2 rounded-circle"
                            title="Edit ERP Project"
                          >
                            <FaRegEdit />
                          </Link>
                        )}

                        {/* Credentials Link */}
                        <Link
                          to="/project/projects-credentials"
                          className="btn btn-sm btn-light text-info p-2 rounded-circle"
                          title="Project Credentials"
                        >
                          <FaKey />
                        </Link>

                        {/* Delete Project (Authorized only) */}
                        {canManageProjects && (
                          <button
                            type="button"
                            className="btn btn-sm btn-light text-danger p-2 rounded-circle"
                            title="Delete / Archive Project"
                            onClick={() => {
                              setDeleteTargetId(rowData.id);
                              setShowDeleteModal(true);
                            }}
                          >
                            <FaTrashAlt />
                          </button>
                        )}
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
              {filteredProjects.map((p) => {
                const badgeInfo = getStatusBadge(p.status);
                const amt = parseFloat(p.amount) || 0;
                const bal = parseFloat(p.balance) || 0;
                return (
                  <div className="col-12 col-md-6 col-xl-4" key={p.id}>
                    <div className="card border-0 shadow-sm rounded-3 h-100 p-3 hover-shadow transition-all">
                      <div className="d-flex align-items-start justify-content-between mb-2">
                        <div>
                          <span className="badge bg-light text-muted border fs-1 mb-1">
                            {p.project_type || "Website"}
                          </span>
                          <h5 className="fw-bold mb-0 text-dark">{p.name}</h5>
                        </div>
                        <span className={`badge ${badgeInfo.bg} px-2 py-1 rounded-pill fs-1`}>
                          {p.status || "Open"}
                        </span>
                      </div>

                      {p.domain && (
                        <div className="text-muted fs-2 mb-2">
                          <FaGlobe className="me-1 text-primary" /> {p.domain}
                        </div>
                      )}

                      <div className="bg-light p-2 rounded-2 mb-3 fs-2">
                        <div className="d-flex justify-content-between text-muted mb-1">
                          <span>Tech: <strong className="text-dark">{p.technology || "PHP/React"}</strong></span>
                          <span>Client: <strong className="text-dark">{p.givenBy || "N2N Solutions"}</strong></span>
                        </div>
                        <div className="d-flex justify-content-between text-muted">
                          <span>Start: {dateTemplate(p, "start_date")}</span>
                          <span>{getTimelineBadge(p.start_date, p.end_date)}</span>
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
                        <div>
                          <div className="text-muted fs-1">Contract Amount</div>
                          <div className="fw-bold text-dark fs-3">₹{amt.toLocaleString("en-IN")}</div>
                        </div>
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleOpenViewModal(p)}
                          >
                            <FaEye /> View
                          </button>
                          {canManageProjects && (
                            <Link
                              to={`/project/edit-details/${p.id}`}
                              className="btn btn-sm btn-primary"
                            >
                              <FaRegEdit /> Edit
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODAL 1: ADD NEW ERP PROJECT (Authorized Members Only)    */}
          {/* ======================================================== */}
          {showAddModal && canManageProjects && (
            <div
              className="modal fade show d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.65)" }}
            >
              <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content border-0 shadow-lg rounded-3">
                  <div className="modal-header bg-primary text-white py-3 px-4">
                    <div>
                      <h5 className="modal-title fw-bold text-white d-flex align-items-center gap-2 mb-0">
                        <FaPlus /> Add New Project (ERP System)
                      </h5>
                      <span className="fs-1 text-white-50">
                        Specify complete technical matrix, commercials & deliverables
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-close btn-close-white"
                      onClick={() => setShowAddModal(false)}
                    ></button>
                  </div>

                  {/* Modal Navigation Tabs */}
                  <div className="px-4 pt-3 bg-light border-bottom">
                    <ul className="nav nav-pills gap-2 pb-2">
                      <li className="nav-item">
                        <button
                          type="button"
                          className={`nav-link py-1 px-3 rounded-pill fs-2 ${
                            activeAddTab === "general" ? "active" : "text-dark"
                          }`}
                          onClick={() => setActiveAddTab("general")}
                        >
                          1. General & Identity
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          type="button"
                          className={`nav-link py-1 px-3 rounded-pill fs-2 ${
                            activeAddTab === "architecture" ? "active" : "text-dark"
                          }`}
                          onClick={() => setActiveAddTab("architecture")}
                        >
                          2. Technical & Architecture
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          type="button"
                          className={`nav-link py-1 px-3 rounded-pill fs-2 ${
                            activeAddTab === "commercials" ? "active" : "text-dark"
                          }`}
                          onClick={() => setActiveAddTab("commercials")}
                        >
                          3. Commercials & Timelines
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          type="button"
                          className={`nav-link py-1 px-3 rounded-pill fs-2 ${
                            activeAddTab === "particulars" ? "active" : "text-dark"
                          }`}
                          onClick={() => setActiveAddTab("particulars")}
                        >
                          4. Scope Particulars
                        </button>
                      </li>
                    </ul>
                  </div>

                  <form onSubmit={handleSubmitAdd(onAddSubmit)}>
                    <div className="modal-body p-4">
                      {/* Tab 1: General & Identity */}
                      {activeAddTab === "general" && (
                        <div className="row g-3">
                          <div className="col-12">
                            <label className="form-label fw-bold">
                              Project Name <span className="text-danger">*</span>
                            </label>
                            <input
                              type="text"
                              className={`form-control ${
                                errorsAdd.name ? "is-invalid" : ""
                              }`}
                              placeholder="e.g. LifeLeads CRM Portal"
                              {...registerAdd("name", {
                                required: "Project name is required",
                              })}
                            />
                            {errorsAdd.name && (
                              <div className="invalid-feedback">
                                {errorsAdd.name.message}
                              </div>
                            )}
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Domain / URL
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="e.g. https://portal.example.com"
                              {...registerAdd("domain")}
                            />
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Project Sponsored By <span className="text-danger">*</span>
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("sponsored")}
                            >
                              <option value="N2N Solutions">N2N Solutions</option>
                              <option value="Personal">Personal</option>
                              <option value="Client Partner">Client Partner</option>
                            </select>
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Project Category / Type
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("project_type")}
                            >
                              <option value="Website">Website</option>
                              <option value="Mobile App">Mobile App</option>
                              <option value="dApp / Web3">dApp / Web3</option>
                              <option value="ERP / Software">ERP / Software</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Technology Stack
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("technology")}
                            >
                              <option value="PHP/React">PHP / React</option>
                              <option value="PHP/Laravel">PHP / Laravel</option>
                              <option value="React/Node">React / Node.js</option>
                              <option value="Flutter/Laravel">Flutter / Laravel</option>
                              <option value="Flutter/Node">Flutter / Node.js</option>
                              <option value="Next.js / Laravel">Next.js / Laravel</option>
                            </select>
                          </div>
                        </div>
                      )}

                      {/* Tab 2: Architecture & Setup */}
                      {activeAddTab === "architecture" && (
                        <div className="row g-3">
                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Authentication Type
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("authentication")}
                            >
                              <option value="Password">With Password</option>
                              <option value="Connect Wallet">Connect Wallet (Web3)</option>
                              <option value="OAuth / Google">OAuth / Google</option>
                              <option value="OTP / SMS">OTP / Mobile SMS</option>
                            </select>
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Project Theme / UI Template
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("theme")}
                            >
                              <option value="">Default Theme</option>
                              {themes.map((t) => (
                                <option value={t.id || t.name} key={t.id}>
                                  {t.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Deposit Gateway Type
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("deposit_type")}
                            >
                              <option value="Gateway Deposit">Gateway Deposit</option>
                              <option value="Mannual Deposit">Manual Deposit</option>
                              <option value="dApp Deposit">dApp Crypto Deposit</option>
                            </select>
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Withdrawal Gateway Type
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("withdrawal_type")}
                            >
                              <option value="Gateway Withdrawal">Gateway Withdrawal</option>
                              <option value="Mannual Withdrawal">Manual Withdrawal</option>
                              <option value="dApp Withdrawal">dApp Crypto Withdrawal</option>
                            </select>
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Admin Theme / Control Center
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("admin_theme")}
                            >
                              <option value="">Standard Admin Theme</option>
                              {themes.map((t) => (
                                <option value={t.id || t.name} key={t.id}>
                                  {t.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Default Currency
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("currency")}
                            >
                              <option value="INR">INR (₹)</option>
                              <option value="USDT">USDT ($)</option>
                              <option value="USDT/INR">USDT / INR Dual</option>
                            </select>
                          </div>
                        </div>
                      )}

                      {/* Tab 3: Commercials & Timelines */}
                      {activeAddTab === "commercials" && (
                        <div className="row g-3">
                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Total Project Amount (₹) <span className="text-danger">*</span>
                            </label>
                            <input
                              type="number"
                              className={`form-control ${
                                errorsAdd.amount ? "is-invalid" : ""
                              }`}
                              placeholder="e.g. 50000"
                              {...registerAdd("amount", {
                                required: "Project amount is required",
                                min: {
                                  value: 0,
                                  message: "Amount must be positive",
                                },
                              })}
                            />
                            {errorsAdd.amount && (
                              <div className="invalid-feedback">
                                {errorsAdd.amount.message}
                              </div>
                            )}
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Initial Status
                            </label>
                            <select
                              className="form-select"
                              {...registerAdd("status")}
                            >
                              <option value="Open">Open / Pipeline</option>
                              <option value="Tested">Tested / In QA</option>
                              <option value="Given">Given to Client</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Start Date <span className="text-danger">*</span>
                            </label>
                            <input
                              type="date"
                              className={`form-control ${
                                errorsAdd.start_date ? "is-invalid" : ""
                              }`}
                              {...registerAdd("start_date", {
                                required: "Start date is required",
                              })}
                            />
                            {errorsAdd.start_date && (
                              <div className="invalid-feedback">
                                {errorsAdd.start_date.message}
                              </div>
                            )}
                          </div>

                          <div className="col-12 col-md-6">
                            <label className="form-label fw-bold">
                              Target Close / Delivery Date
                            </label>
                            <input
                              type="date"
                              className="form-control"
                              {...registerAdd("end_date")}
                            />
                          </div>

                          <div className="col-12">
                            <div className="alert alert-info py-2 px-3 mb-0 d-flex align-items-center gap-2 fs-2">
                              <FaInfoCircle />
                              <span>
                                <strong>Payment Handling Note:</strong> Project payments and installment settlements are configured and recorded via Admin Panel.
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Tab 4: Scope Particulars */}
                      {activeAddTab === "particulars" && (
                        <div className="row g-3">
                          <div className="col-12">
                            <label className="form-label fw-bold">
                              Scope Description & Technical Deliverables
                            </label>
                            <textarea
                              className="form-control"
                              rows="6"
                              placeholder="Detail the technical milestones, deliverables, repository notes, client requirements..."
                              {...registerAdd("perticular")}
                            ></textarea>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="modal-footer bg-light py-2 px-4 justify-content-between">
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowAddModal(false)}
                      >
                        Cancel
                      </button>

                      <div className="d-flex gap-2">
                        {activeAddTab !== "general" && (
                          <button
                            type="button"
                            className="btn btn-light"
                            onClick={() => {
                              if (activeAddTab === "particulars")
                                setActiveAddTab("commercials");
                              else if (activeAddTab === "commercials")
                                setActiveAddTab("architecture");
                              else if (activeAddTab === "architecture")
                                setActiveAddTab("general");
                            }}
                          >
                            Previous
                          </button>
                        )}

                        {activeAddTab !== "particulars" ? (
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => {
                              if (activeAddTab === "general")
                                setActiveAddTab("architecture");
                              else if (activeAddTab === "architecture")
                                setActiveAddTab("commercials");
                              else if (activeAddTab === "commercials")
                                setActiveAddTab("particulars");
                            }}
                          >
                            Next Section →
                          </button>
                        ) : (
                          <button
                            type="submit"
                            className="btn btn-success px-4"
                            disabled={isSubmittingAdd}
                          >
                            {isSubmittingAdd ? (
                              <span>Creating...</span>
                            ) : (
                              <span>✓ Save & Create Project</span>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* MODAL 2: EDIT ERP PROJECT (Authorized Members Only)      */}
          {/* ======================================================== */}
          {showEditModal && canManageProjects && activeProject && (
            <div
              className="modal fade show d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.65)" }}
            >
              <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content border-0 shadow-lg rounded-3">
                  <div className="modal-header bg-dark text-white py-3 px-4">
                    <div>
                      <h5 className="modal-title fw-bold text-white d-flex align-items-center gap-2 mb-0">
                        <FaRegEdit /> Edit ERP Project #{activeProject.id}
                      </h5>
                      <span className="fs-1 text-white-50">
                        Update specifications, tech matrix, and milestones
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-close btn-close-white"
                      onClick={() => setShowEditModal(false)}
                    ></button>
                  </div>

                  {/* Modal Tabs */}
                  <div className="px-4 pt-3 bg-light border-bottom">
                    <ul className="nav nav-pills gap-2 pb-2">
                      <li className="nav-item">
                        <button
                          type="button"
                          className={`nav-link py-1 px-3 rounded-pill fs-2 ${
                            activeEditTab === "general" ? "active" : "text-dark"
                          }`}
                          onClick={() => setActiveEditTab("general")}
                        >
                          Overview & Specs
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          type="button"
                          className={`nav-link py-1 px-3 rounded-pill fs-2 ${
                            activeEditTab === "architecture" ? "active" : "text-dark"
                          }`}
                          onClick={() => setActiveEditTab("architecture")}
                        >
                          Architecture & Config
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          type="button"
                          className={`nav-link py-1 px-3 rounded-pill fs-2 ${
                            activeEditTab === "commercials" ? "active" : "text-dark"
                          }`}
                          onClick={() => setActiveEditTab("commercials")}
                        >
                          Commercials & Particulars
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          type="button"
                          className={`nav-link py-1 px-3 rounded-pill fs-2 ${
                            activeEditTab === "payments" ? "active" : "text-dark"
                          }`}
                          onClick={() => setActiveEditTab("payments")}
                        >
                          Payment Logs (Admin)
                        </button>
                      </li>
                    </ul>
                  </div>

                  <form onSubmit={handleSubmitEdit(onEditSubmit)}>
                    <div className="modal-body p-4">
                      {modalLoading ? (
                        <div className="text-center py-5">
                          <div className="spinner-border text-primary" role="status"></div>
                          <p className="mt-2 text-muted">Loading project data...</p>
                        </div>
                      ) : (
                        <>
                          {/* Edit Tab 1: General */}
                          {activeEditTab === "general" && (
                            <div className="row g-3">
                              <div className="col-12 col-md-8">
                                <label className="form-label fw-bold">
                                  Project Name <span className="text-danger">*</span>
                                </label>
                                <input
                                  type="text"
                                  className={`form-control ${
                                    errorsEdit.name ? "is-invalid" : ""
                                  }`}
                                  {...registerEdit("name", {
                                    required: "Project name is required",
                                  })}
                                />
                              </div>

                              <div className="col-12 col-md-4">
                                <label className="form-label fw-bold">
                                  Workflow Status
                                </label>
                                <select
                                  className="form-select"
                                  {...registerEdit("status")}
                                >
                                  <option value="Open">Open</option>
                                  <option value="Tested">Tested</option>
                                  <option value="Given">Given</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Dumped">Dumped</option>
                                </select>
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Domain URL
                                </label>
                                <input
                                  type="text"
                                  className="form-control"
                                  {...registerEdit("domain")}
                                />
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Project Sponsored By
                                </label>
                                <select
                                  className="form-select"
                                  {...registerEdit("sponsored")}
                                >
                                  <option value="N2N Solutions">N2N Solutions</option>
                                  <option value="Personal">Personal</option>
                                </select>
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Start Date
                                </label>
                                <input
                                  type="date"
                                  className="form-control"
                                  {...registerEdit("start_date")}
                                />
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  End / Delivery Date
                                </label>
                                <input
                                  type="date"
                                  className="form-control"
                                  {...registerEdit("end_date")}
                                />
                              </div>
                            </div>
                          )}

                          {/* Edit Tab 2: Architecture */}
                          {activeEditTab === "architecture" && (
                            <div className="row g-3">
                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Project Type
                                </label>
                                <select
                                  className="form-select"
                                  {...registerEdit("project_type")}
                                >
                                  <option value="Website">Website</option>
                                  <option value="Mobile App">Mobile App</option>
                                  <option value="dApp / Web3">dApp / Web3</option>
                                  <option value="Other">Other</option>
                                </select>
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Technology Stack
                                </label>
                                <select
                                  className="form-select"
                                  {...registerEdit("technology")}
                                >
                                  <option value="PHP/React">PHP/React</option>
                                  <option value="PHP/Laravel">PHP/Laravel</option>
                                  <option value="React/Node">React/Node</option>
                                  <option value="Flutter/Laravel">Flutter/Laravel</option>
                                  <option value="Flutter/Node">Flutter/Node</option>
                                </select>
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Authentication
                                </label>
                                <select
                                  className="form-select"
                                  {...registerEdit("authentication")}
                                >
                                  <option value="Password">With Password</option>
                                  <option value="Connect Wallet">Connect Wallet</option>
                                </select>
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Project Theme
                                </label>
                                <select
                                  className="form-select"
                                  {...registerEdit("theme")}
                                >
                                  <option value="">Default Theme</option>
                                  {themes.map((t) => (
                                    <option value={t.id || t.name} key={t.id}>
                                      {t.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Deposit Type
                                </label>
                                <select
                                  className="form-select"
                                  {...registerEdit("deposit_type")}
                                >
                                  <option value="Gateway Deposit">Gateway Deposit</option>
                                  <option value="Mannual Deposit">Manual Deposit</option>
                                  <option value="dApp Deposit">dApp Deposit</option>
                                </select>
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Withdrawal Type
                                </label>
                                <select
                                  className="form-select"
                                  {...registerEdit("withdrawal_type")}
                                >
                                  <option value="Gateway Withdrawal">Gateway Withdrawal</option>
                                  <option value="Mannual Withdrawal">Manual Withdrawal</option>
                                  <option value="dApp Withdrawal">dApp Withdrawal</option>
                                </select>
                              </div>
                            </div>
                          )}

                          {/* Edit Tab 3: Commercials & Scope */}
                          {activeEditTab === "commercials" && (
                            <div className="row g-3">
                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Contract Amount (₹)
                                </label>
                                <input
                                  type="number"
                                  className="form-control"
                                  {...registerEdit("amount")}
                                />
                              </div>

                              <div className="col-12 col-md-6">
                                <label className="form-label fw-bold">
                                  Remaining Balance Due (₹)
                                </label>
                                <input
                                  type="number"
                                  className="form-control"
                                  {...registerEdit("balance")}
                                />
                              </div>

                              <div className="col-12">
                                <label className="form-label fw-bold">
                                  Scope Description & Deliverables
                                </label>
                                <textarea
                                  className="form-control"
                                  rows="5"
                                  {...registerEdit("perticular")}
                                ></textarea>
                              </div>
                            </div>
                          )}

                          {/* Edit Tab 4: Payments (Read-Only / Admin Handled) */}
                          {activeEditTab === "payments" && (
                            <div>
                              <div className="alert alert-warning py-2 px-3 mb-3 d-flex align-items-center gap-2 fs-2">
                                <FaShieldAlt />
                                <span>
                                  <strong>Admin Protected:</strong> Payment installments, receipts, and balances are managed exclusively by the Admin in the Admin Panel.
                                </span>
                              </div>

                              <div className="table-responsive">
                                <table className="table table-bordered table-striped align-middle mb-0 fs-2">
                                  <thead className="table-light">
                                    <tr>
                                      <th>#</th>
                                      <th>Payment Date</th>
                                      <th>Amount Received</th>
                                      <th>Remaining Balance</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {activePayments.length > 0 ? (
                                      activePayments.map((pay, i) => (
                                        <tr key={pay.id || i}>
                                          <td>{i + 1}</td>
                                          <td>{dateTemplate(pay, "payment_date")}</td>
                                          <td className="text-success fw-bold">
                                            ₹{parseFloat(pay.amount || 0).toLocaleString("en-IN")}
                                          </td>
                                          <td className="text-danger fw-bold">
                                            ₹{parseFloat(pay.balance || 0).toLocaleString("en-IN")}
                                          </td>
                                        </tr>
                                      ))
                                    ) : (
                                      <tr>
                                        <td colSpan="4" className="text-center py-3 text-muted">
                                          No payment installment entries logged yet by Admin.
                                        </td>
                                      </tr>
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <div className="modal-footer bg-light py-2 px-4 justify-content-between">
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowEditModal(false)}
                      >
                        Close
                      </button>

                      <button
                        type="submit"
                        className="btn btn-primary px-4"
                        disabled={isSubmittingEdit || modalLoading}
                      >
                        {isSubmittingEdit ? "Updating..." : "Save Changes"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* MODAL 3: 360° PROJECT DETAILS DOSSIER (All Members)      */}
          {/* ======================================================== */}
          {showViewModal && activeProject && (
            <div
              className="modal fade show d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.7)" }}
            >
              <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content border-0 shadow-lg rounded-3">
                  {/* Header Dossier Banner */}
                  <div
                    className="p-4 text-white"
                    style={{
                      background:
                        "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                    }}
                  >
                    <div className="d-flex align-items-start justify-content-between">
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="badge bg-primary px-2 py-1 fs-1">
                            {activeProject.project_type || "ERP Software"}
                          </span>
                          <span
                            className={`badge ${
                              getStatusBadge(activeProject.status).bg
                            } px-2 py-1 fs-1`}
                          >
                            {activeProject.status || "Open"}
                          </span>
                        </div>
                        <h4 className="fw-bolder text-white mb-1">
                          {activeProject.name}
                        </h4>
                        {activeProject.domain && (
                          <a
                            href={
                              activeProject.domain.startsWith("http")
                                ? activeProject.domain
                                : `https://${activeProject.domain}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-info text-decoration-none fs-2 d-flex align-items-center gap-1"
                          >
                            <FaGlobe /> {activeProject.domain}
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn-close btn-close-white"
                        onClick={() => setShowViewModal(false)}
                      ></button>
                    </div>
                  </div>

                  <div className="modal-body p-4">
                    {/* Key Metrics Quick Ribbon */}
                    <div className="row g-2 mb-4">
                      <div className="col-4">
                        <div className="p-3 bg-light rounded-3 text-center">
                          <div className="text-muted fs-1">Contract Value</div>
                          <div className="fw-bolder text-dark fs-4">
                            ₹{parseFloat(activeProject.amount || 0).toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="p-3 bg-light rounded-3 text-center">
                          <div className="text-muted fs-1">Balance Due</div>
                          <div className="fw-bolder text-danger fs-4">
                            ₹{parseFloat(activeProject.balance || 0).toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="p-3 bg-light rounded-3 text-center">
                          <div className="text-muted fs-1">Timeline Health</div>
                          <div className="mt-1">
                            {getTimelineBadge(
                              activeProject.start_date,
                              activeProject.end_date
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Specification Matrix */}
                    <h6 className="fw-bold text-uppercase fs-2 text-muted mb-3">
                      Technical & Architecture Matrix
                    </h6>
                    <div className="row g-2 mb-4 fs-2">
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Technology</span>
                          <strong className="text-dark">
                            {activeProject.technology || "PHP/React"}
                          </strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Sponsored By</span>
                          <strong className="text-dark">
                            {activeProject.givenBy || "N2N Solutions"}
                          </strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Auth Scheme</span>
                          <strong className="text-dark">
                            {activeProject.auth_type || "Password"}
                          </strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Deposit Flow</span>
                          <strong className="text-dark">
                            {activeProject.deposit_type || "Gateway Deposit"}
                          </strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Withdrawal Flow</span>
                          <strong className="text-dark">
                            {activeProject.withdrawal_type || "Gateway Withdrawal"}
                          </strong>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border rounded-2">
                          <span className="text-muted d-block fs-1">Timelines</span>
                          <strong className="text-dark">
                            {dateTemplate(activeProject, "start_date")} →{" "}
                            {activeProject.end_date
                              ? dateTemplate(activeProject, "end_date")
                              : "Ongoing"}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Scope Particulars */}
                    {activeProject.perticular && (
                      <div className="mb-4">
                        <h6 className="fw-bold text-uppercase fs-2 text-muted mb-2">
                          Scope & Technical Deliverables
                        </h6>
                        <div className="p-3 bg-light rounded-3 fs-2 text-dark whitespace-pre-wrap">
                          {activeProject.perticular}
                        </div>
                      </div>
                    )}

                    {/* Financial Installment Ledger (Admin Handled) */}
                    <div>
                      <div className="d-flex align-items-center justify-content-between mb-2">
                        <h6 className="fw-bold text-uppercase fs-2 text-muted mb-0">
                          Payment Installments (Admin Managed)
                        </h6>
                        <span className="badge bg-secondary-subtle text-secondary fs-1">
                          Read Only
                        </span>
                      </div>
                      <div className="table-responsive">
                        <table className="table table-sm table-bordered table-striped align-middle mb-0 fs-2">
                          <thead className="table-light">
                            <tr>
                              <th>#</th>
                              <th>Date</th>
                              <th>Received (₹)</th>
                              <th>Balance (₹)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activePayments.length > 0 ? (
                              activePayments.map((entry, idx) => (
                                <tr key={entry.id || idx}>
                                  <td>{idx + 1}</td>
                                  <td>{dateTemplate(entry, "payment_date")}</td>
                                  <td className="text-success fw-bold">
                                    ₹{parseFloat(entry.amount || 0).toLocaleString("en-IN")}
                                  </td>
                                  <td className="text-danger fw-bold">
                                    ₹{parseFloat(entry.balance || 0).toLocaleString("en-IN")}
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="4" className="text-center py-2 text-muted">
                                  No payment installment records found.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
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

                    <div className="d-flex gap-2">
                      <Link
                        to="/project/projects-credentials"
                        className="btn btn-outline-primary d-flex align-items-center gap-1"
                      >
                        <FaKey /> Project Credentials
                      </Link>

                      {canManageProjects && (
                        <button
                          type="button"
                          className="btn btn-primary d-flex align-items-center gap-1"
                          onClick={() => {
                            setShowViewModal(false);
                            handleOpenEditModal(activeProject);
                          }}
                        >
                          <FaRegEdit /> Edit Project
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* MODAL 4: DELETE CONFIRMATION DIALOG (Authorized Only)     */}
          {/* ======================================================== */}
          {showDeleteModal && canManageProjects && (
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
                      Archive / Delete Project?
                    </h5>
                    <p className="text-muted fs-2 mb-4">
                      Are you sure you want to delete this project from the ERP portfolio? This action cannot be undone.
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
                        onClick={handleDeleteProject}
                      >
                        Yes, Delete Project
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

export default ProjectDetails;
