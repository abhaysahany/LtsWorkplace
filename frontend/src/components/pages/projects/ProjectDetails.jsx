import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import {
  getAllProjects,
  updateProjectStatus,
  getProjectPayment,
} from "../../../services/AuthServices";
import { dateTemplate } from "../../../config";
import {
  FaFolderPlus,
  FaSearch,
  FaThList,
  FaThLarge,
  FaFileCsv,
  FaGlobe,
  FaRupeeSign,
  FaCalendarAlt,
  FaEye,
  FaEdit,
  FaShieldAlt,
  FaLayerGroup,
  FaCreditCard,
  FaCheckCircle,
  FaClock,
  FaExternalLinkAlt,
  FaBuilding,
  FaCode,
  FaHistory,
  FaExchangeAlt,
} from "react-icons/fa";
import toast from "react-hot-toast";

const ProjectDetails = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'
  const [selectedProject, setSelectedProject] = useState(null); // For 360 Dossier Modal
  const [projectPayments, setProjectPayments] = useState([]);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await getAllProjects();
      if (response.data && response.data.data) {
        setProjects(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast.error("Failed to load project portfolio");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Quick Lifecycle Status Change handler
  const handleStatusChange = async (projectId, newStatus) => {
    try {
      setStatusUpdatingId(projectId);
      const response = await updateProjectStatus(newStatus, projectId);
      if (response.data && response.data.status === 200) {
        toast.success(`Project status updated to ${newStatus}`);
        setProjects((prev) =>
          prev.map((p) =>
            p.id === projectId ? { ...p, status: newStatus } : p
          )
        );
        if (selectedProject && selectedProject.id === projectId) {
          setSelectedProject((prev) => ({ ...prev, status: newStatus }));
        }
      } else {
        toast.error("Failed to update status");
      }
    } catch (error) {
      console.error("Error changing status:", error);
      toast.error("Failed to change project status");
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // Open 360 Dossier Modal & Fetch Payments
  const openDossierModal = async (project) => {
    setSelectedProject(project);
    try {
      setPaymentLoading(true);
      const res = await getProjectPayment(project.id);
      if (res.data && res.data.payment) {
        setProjectPayments(Array.isArray(res.data.payment) ? res.data.payment : [res.data.payment]);
      } else {
        setProjectPayments([]);
      }
    } catch (err) {
      setProjectPayments([]);
    } finally {
      setPaymentLoading(false);
    }
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const total = projects.length;
    const open = projects.filter((p) => (p.status || "").toLowerCase() === "open").length;
    const inProgress = projects.filter((p) => (p.status || "").toLowerCase() === "in progress").length;
    const tested = projects.filter((p) => (p.status || "").toLowerCase() === "tested").length;
    const given = projects.filter((p) => (p.status || "").toLowerCase() === "given").length;
    const completed = projects.filter((p) => (p.status || "").toLowerCase() === "completed").length;
    const totalValuation = projects.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

    return { total, open, inProgress, tested, given, completed, totalValuation };
  }, [projects]);

  // Project Types list for filter
  const uniqueTypes = useMemo(() => {
    const types = new Set();
    projects.forEach((p) => {
      if (p.project_type && p.project_type.trim()) types.add(p.project_type.trim());
    });
    return Array.from(types);
  }, [projects]);

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return projects.filter((item) => {
      const name = item.name?.toLowerCase() || "";
      const domain = item.domain?.toLowerCase() || "";
      const tech = item.technology?.toLowerCase() || "";
      const sponsored = item.givenBy?.toLowerCase() || "";
      const perticular = item.perticular?.toLowerCase() || "";
      const status = (item.status || "open").toLowerCase();
      const type = item.project_type?.toLowerCase() || "";

      const query = searchTerm.toLowerCase();
      const matchesSearch =
        name.includes(query) ||
        domain.includes(query) ||
        tech.includes(query) ||
        sponsored.includes(query) ||
        perticular.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "open" && status === "open") ||
        (statusFilter === "in progress" && status === "in progress") ||
        (statusFilter === "tested" && status === "tested") ||
        (statusFilter === "given" && status === "given") ||
        (statusFilter === "completed" && status === "completed") ||
        (statusFilter === "dumped" && status === "dumped");

      const matchesType =
        typeFilter === "all" ||
        (item.project_type && item.project_type.trim().toLowerCase() === typeFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [projects, searchTerm, statusFilter, typeFilter]);

  const exportToCSV = () => {
    if (!filteredProjects.length) {
      toast.error("No project records to export");
      return;
    }
    const headers = [
      "Project Name",
      "Domain",
      "Cost (INR)",
      "Start Date",
      "End Date",
      "Sponsored By",
      "Tech Stack",
      "Auth Type",
      "Deposit Type",
      "Withdrawal Type",
      "Theme",
      "Status",
    ];
    const rows = filteredProjects.map((item) => [
      `"${item.name || "N/A"}"`,
      `"${item.domain || "N/A"}"`,
      `"${item.amount || 0}"`,
      `"${item.start_date || "N/A"}"`,
      `"${item.end_date || "N/A"}"`,
      `"${item.givenBy || "N/A"}"`,
      `"${item.technology || "N/A"}"`,
      `"${item.auth_type || "N/A"}"`,
      `"${item.deposit_type || "N/A"}"`,
      `"${item.withdrawal_type || "N/A"}"`,
      `"${item.theme || "N/A"}"`,
      `"${item.status || "Open"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Enterprise_Project_Portfolio_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Project Portfolio exported to CSV!");
  };

  const getStatusBadge = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "completed") {
      return <span className="badge bg-success text-white px-2 py-1 rounded-pill">✓ Completed</span>;
    }
    if (s === "in progress") {
      return <span className="badge bg-primary text-white px-2 py-1 rounded-pill">⚙ In Progress</span>;
    }
    if (s === "tested") {
      return <span className="badge bg-info text-white px-2 py-1 rounded-pill">🔬 Tested (QA)</span>;
    }
    if (s === "given") {
      return <span className="badge bg-warning text-dark px-2 py-1 rounded-pill">🚀 Given (Client)</span>;
    }
    if (s === "dumped" || s === "cancelled") {
      return <span className="badge bg-dark text-white px-2 py-1 rounded-pill">✕ Dumped</span>;
    }
    return <span className="badge bg-secondary text-white px-2 py-1 rounded-pill">⏳ Open</span>;
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Command Header */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
              color: "#fff",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12 col-md-8">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3 d-flex align-items-center justify-content-center"
                    style={{
                      background: "rgba(99, 102, 241, 0.2)",
                      border: "1px solid rgba(99, 102, 241, 0.4)",
                      width: "54px",
                      height: "54px",
                    }}
                  >
                    <FaFolderPlus className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Project Portfolio Management</h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">
                        ERP Master Suite
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Deliverables monitoring, commercial valuation, payment transactions & technical architecture
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/user/projects/create-project"
                    className="btn btn-primary btn-sm rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                  >
                    <FaFolderPlus /> + New Project
                  </Link>
                  <Link
                    to="/user/projects/project-credentials"
                    className="btn btn-outline-light btn-sm rounded-pill px-3"
                  >
                    Credentials
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Executive KPI Ribbon */}
          <div className="row g-3 mb-4">
            {/* Total Valuation */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Portfolio Valuation
                    </span>
                    <h3 className="fw-bold text-primary mb-0 mt-1">
                      ₹{stats.totalValuation.toLocaleString("en-IN")}
                    </h3>
                    <span className="text-muted fs-1">{stats.total} Total Projects</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-primary-subtle text-primary"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaRupeeSign />
                  </div>
                </div>
              </div>
            </div>

            {/* In Progress */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      In Development
                    </span>
                    <h3 className="fw-bold text-dark mb-0 mt-1">{stats.inProgress + stats.open}</h3>
                    <span className="badge bg-primary-subtle text-primary fs-1">Active execution</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-info-subtle text-info"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaCode />
                  </div>
                </div>
              </div>
            </div>

            {/* QA & Review */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      QA & Client Review
                    </span>
                    <h3 className="fw-bold text-warning mb-0 mt-1">{stats.tested + stats.given}</h3>
                    <span className="badge bg-warning-subtle text-warning fs-1">Pending Sign-off</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-warning-subtle text-warning"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaClock />
                  </div>
                </div>
              </div>
            </div>

            {/* Completed */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Delivered / Completed
                    </span>
                    <h3 className="fw-bold text-success mb-0 mt-1">{stats.completed}</h3>
                    <span className="badge bg-success-subtle text-success fs-1">Archived & Live</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-success-subtle text-success"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaCheckCircle />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Filter & Control Toolbar */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-3">
              <div className="row g-3 align-items-center">
                {/* Status Tabs */}
                <div className="col-12 col-lg-6">
                  <div className="btn-group p-1 bg-light rounded-pill w-100 flex-wrap">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "all" ? "btn-primary shadow-sm" : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("all")}
                    >
                      All ({stats.total})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "in progress"
                          ? "btn-primary shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("in progress")}
                    >
                      In Progress ({stats.inProgress})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "tested"
                          ? "btn-info text-white shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("tested")}
                    >
                      Tested ({stats.tested})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "given"
                          ? "btn-warning text-dark shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("given")}
                    >
                      Given ({stats.given})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "completed"
                          ? "btn-success shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("completed")}
                    >
                      Completed ({stats.completed})
                    </button>
                  </div>
                </div>

                {/* Search Bar */}
                <div className="col-12 col-md-5 col-lg-3">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 ps-0"
                      placeholder="Search name, domain, tech..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* Type Filter */}
                <div className="col-12 col-md-3 col-lg-1">
                  <select
                    className="form-select bg-light border"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    <option value="all">All Types</option>
                    {uniqueTypes.map((t, i) => (
                      <option key={i} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* View Switcher & CSV Export */}
                <div className="col-12 col-md-4 col-lg-2 text-md-end d-flex align-items-center justify-content-md-end gap-2">
                  <div className="btn-group bg-light p-1 rounded-pill">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill ${
                        viewMode === "table"
                          ? "btn-white shadow-sm fw-bold text-primary"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setViewMode("table")}
                      title="Table View"
                    >
                      <FaThList />
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill ${
                        viewMode === "grid"
                          ? "btn-white shadow-sm fw-bold text-primary"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setViewMode("grid")}
                      title="Card Grid View"
                    >
                      <FaThLarge />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={exportToCSV}
                    className="btn btn-outline-secondary btn-sm rounded-pill d-flex align-items-center gap-1 px-3"
                    title="Export to CSV"
                  >
                    <FaFileCsv className="text-success" /> CSV
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Portfolio Presentation Area */}
          {loading ? (
            <div className="card border-0 shadow-sm rounded-4 py-5 text-center bg-white">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <p className="text-muted mb-0">Loading project portfolio...</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 py-5 text-center bg-white">
              <div
                className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center bg-light text-muted"
                style={{ width: "64px", height: "64px", fontSize: "24px" }}
              >
                <FaFolderPlus />
              </div>
              <h5 className="fw-bold text-dark">No Projects Found</h5>
              <p className="text-muted fs-2 mb-3">
                No project records matched your search or status criteria.
              </p>
              <div>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    setTypeFilter("all");
                  }}
                  className="btn btn-sm btn-outline-primary rounded-pill px-4"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          ) : viewMode === "table" ? (
            /* Enterprise Data Table */
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">Project & Domain</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Budget Value</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Timeline</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Client Sponsor</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Tech Stack</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Status</th>
                      <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.map((item) => (
                      <tr key={item.id}>
                        {/* Project Name & Domain */}
                        <td className="ps-4">
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="rounded-3 d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
                              style={{
                                width: "42px",
                                height: "42px",
                                background: "linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)",
                                fontSize: "16px",
                              }}
                            >
                              <FaGlobe />
                            </div>
                            <div>
                              <h6 className="fw-bold text-dark mb-0">{item.name}</h6>
                              {item.domain ? (
                                <a
                                  href={
                                    item.domain.startsWith("http")
                                      ? item.domain
                                      : `https://${item.domain}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-primary fs-1 text-decoration-none d-flex align-items-center gap-1 mt-1"
                                >
                                  {item.domain} <FaExternalLinkAlt className="fs-1" />
                                </a>
                              ) : (
                                <span className="text-muted fs-1">No domain assigned</span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Budget Amount */}
                        <td>
                          <span className="fw-bold text-dark fs-3 font-monospace">
                            ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                          </span>
                          <span className="badge bg-light text-secondary border ms-1 fs-1">
                            {item.currency || "INR"}
                          </span>
                        </td>

                        {/* Timeline */}
                        <td>
                          <div className="fs-1 text-muted">
                            <div>
                              <span className="fw-semibold text-dark">Start:</span>{" "}
                              {item.start_date || "-"}
                            </div>
                            <div>
                              <span className="fw-semibold text-dark">End:</span>{" "}
                              {item.end_date || "-"}
                            </div>
                          </div>
                        </td>

                        {/* Client / Sponsor */}
                        <td>
                          <span className="badge bg-light text-dark border px-2 py-1">
                            <FaBuilding className="text-muted me-1" />
                            {item.givenBy || "Direct Client"}
                          </span>
                        </td>

                        {/* Tech Stack */}
                        <td>
                          <span className="badge bg-primary-subtle text-primary border border-primary-subtle">
                            {item.technology || item.project_type || "Standard"}
                          </span>
                        </td>

                        {/* Status with Quick Toggle Dropdown */}
                        <td>
                          <div className="dropdown">
                            <button
                              className="btn btn-link p-0 border-0 text-decoration-none dropdown-toggle"
                              type="button"
                              data-bs-toggle="dropdown"
                              disabled={statusUpdatingId === item.id}
                            >
                              {getStatusBadge(item.status)}
                            </button>
                            <ul className="dropdown-menu shadow-sm border-0 rounded-3">
                              <li>
                                <button
                                  className="dropdown-item fs-2"
                                  onClick={() => handleStatusChange(item.id, "Open")}
                                >
                                  ⏳ Mark Open
                                </button>
                              </li>
                              <li>
                                <button
                                  className="dropdown-item fs-2 text-primary"
                                  onClick={() => handleStatusChange(item.id, "In Progress")}
                                >
                                  ⚙ Mark In Progress
                                </button>
                              </li>
                              <li>
                                <button
                                  className="dropdown-item fs-2 text-info"
                                  onClick={() => handleStatusChange(item.id, "Tested")}
                                >
                                  🔬 Mark Tested (QA)
                                </button>
                              </li>
                              <li>
                                <button
                                  className="dropdown-item fs-2 text-warning"
                                  onClick={() => handleStatusChange(item.id, "Given")}
                                >
                                  🚀 Mark Given (Client)
                                </button>
                              </li>
                              <li>
                                <button
                                  className="dropdown-item fs-2 text-success"
                                  onClick={() => handleStatusChange(item.id, "Completed")}
                                >
                                  ✓ Mark Completed
                                </button>
                              </li>
                              <li>
                                <button
                                  className="dropdown-item fs-2 text-danger"
                                  onClick={() => handleStatusChange(item.id, "Dumped")}
                                >
                                  ✕ Mark Dumped
                                </button>
                              </li>
                            </ul>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="pe-4 text-end">
                          <div className="d-inline-flex align-items-center gap-2">
                            {/* 360 Dossier Modal Trigger */}
                            <button
                              type="button"
                              onClick={() => openDossierModal(item)}
                              className="btn btn-sm btn-outline-primary rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                            >
                              <FaEye /> Dossier
                            </button>

                            {/* Edit Link */}
                            <Link
                              to={`/user/projects/edit-details/${item.id}`}
                              className="btn btn-sm btn-light border rounded-pill px-2"
                              title="Edit Project"
                            >
                              <FaEdit className="text-secondary" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Card Grid View */
            <div className="row g-3 mb-4">
              {filteredProjects.map((item) => (
                <div key={item.id} className="col-12 col-md-6 col-xl-4">
                  <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden bg-white">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-start justify-content-between mb-3">
                        <div>
                          <h5 className="fw-bold text-dark mb-1">{item.name}</h5>
                          {item.domain ? (
                            <a
                              href={
                                item.domain.startsWith("http")
                                  ? item.domain
                                  : `https://${item.domain}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary fs-2 text-decoration-none d-flex align-items-center gap-1"
                            >
                              <FaGlobe /> {item.domain}
                            </a>
                          ) : (
                            <span className="text-muted fs-2">No domain URL</span>
                          )}
                        </div>
                        <div>{getStatusBadge(item.status)}</div>
                      </div>

                      <div className="p-3 bg-light rounded-3 mb-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span className="text-muted fs-2">Commercial Budget:</span>
                          <span className="fw-bold text-dark font-monospace fs-3">
                            ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span className="text-muted fs-2">Client / Sponsor:</span>
                          <span className="fw-semibold text-dark fs-2">
                            {item.givenBy || "Direct"}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between">
                          <span className="text-muted fs-2">Tech Stack:</span>
                          <span className="badge bg-white text-primary border">
                            {item.technology || item.project_type || "PHP/React"}
                          </span>
                        </div>
                      </div>

                      <div className="d-flex align-items-center justify-content-between gap-2 pt-2 border-top">
                        <button
                          type="button"
                          onClick={() => openDossierModal(item)}
                          className="btn btn-sm btn-outline-primary rounded-pill w-100 d-flex align-items-center justify-content-center gap-1"
                        >
                          <FaEye /> View Dossier
                        </button>
                        <Link
                          to={`/user/projects/edit-details/${item.id}`}
                          className="btn btn-sm btn-light border rounded-pill px-3"
                          title="Edit Project"
                        >
                          <FaEdit />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 360° Project Dossier Modal */}
          {selectedProject && (
            <div
              className="modal fade show d-block"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.75)", zIndex: 1055 }}
              tabIndex="-1"
            >
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                  {/* Modal Header */}
                  <div
                    className="modal-header py-3 px-4 text-white border-0"
                    style={{
                      background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                    }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-3 d-flex align-items-center justify-content-center text-white fw-bold"
                        style={{
                          width: "48px",
                          height: "48px",
                          background: "linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)",
                          fontSize: "20px",
                        }}
                      >
                        <FaGlobe />
                      </div>
                      <div>
                        <h5 className="modal-title fw-bold text-white mb-0">
                          {selectedProject.name}
                        </h5>
                        <small className="text-light opacity-75">
                          {selectedProject.domain || "No domain"} | Client:{" "}
                          {selectedProject.givenBy || "Direct"}
                        </small>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-close btn-close-white"
                      onClick={() => setSelectedProject(null)}
                    ></button>
                  </div>

                  {/* Modal Body */}
                  <div className="modal-body p-4 bg-light">
                    {/* Status & Financial Overview Bar */}
                    <div className="card border-0 shadow-sm rounded-3 p-3 bg-white mb-4">
                      <div className="row g-3 align-items-center">
                        <div className="col-12 col-md-6">
                          <span className="text-muted fs-2 text-uppercase d-block fw-semibold">
                            Total Commercial Valuation
                          </span>
                          <h3 className="fw-bold text-primary mb-0 font-monospace">
                            ₹{Number(selectedProject.amount || 0).toLocaleString("en-IN")}
                          </h3>
                        </div>
                        <div className="col-12 col-md-6 text-md-end">
                          <span className="text-muted fs-2 text-uppercase d-block fw-semibold mb-1">
                            Current Lifecycle Status
                          </span>
                          {getStatusBadge(selectedProject.status)}
                        </div>
                      </div>
                    </div>

                    <div className="row g-3 mb-4">
                      {/* Technical Specs */}
                      <div className="col-12 col-md-6">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaCode className="text-primary" /> Technical & Stack Specs
                          </h6>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Project Type</span>
                            <span className="fw-semibold text-dark fs-2">
                              {selectedProject.project_type || "Website"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Technology</span>
                            <span className="badge bg-primary-subtle text-primary">
                              {selectedProject.technology || "PHP/React"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Authentication</span>
                            <span className="text-dark fs-2">
                              {selectedProject.auth_type || selectedProject.authentication || "Password"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between py-1">
                            <span className="text-muted fs-2">Theme Template</span>
                            <span className="text-dark fs-2">{selectedProject.theme || "Default"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Gateways & Milestones */}
                      <div className="col-12 col-md-6">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaCalendarAlt className="text-primary" /> Schedule & Gateways
                          </h6>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Start Schedule</span>
                            <span className="text-dark fs-2">{selectedProject.start_date || "-"}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Target Delivery</span>
                            <span className="text-dark fs-2">{selectedProject.end_date || "-"}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Deposit Gateway</span>
                            <span className="text-dark fs-2">{selectedProject.deposit_type || "Gateway Deposit"}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1">
                            <span className="text-muted fs-2">Withdrawal Gateway</span>
                            <span className="text-dark fs-2">{selectedProject.withdrawal_type || "Gateway Withdrawal"}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Payment Transactions Ledger */}
                    <div className="card border-0 shadow-sm rounded-3 p-3 bg-white">
                      <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                        <FaCreditCard className="text-primary" /> Payment Transactions & Installments
                      </h6>
                      {paymentLoading ? (
                        <div className="text-center py-3 text-muted fs-2">Loading transactions...</div>
                      ) : projectPayments.length === 0 ? (
                        <div className="text-center py-3 bg-light rounded-3 text-muted fs-2">
                          No payment installments recorded for this project yet.
                        </div>
                      ) : (
                        <div className="table-responsive">
                          <table className="table table-sm table-bordered align-middle mb-0">
                            <thead className="table-light">
                              <tr>
                                <th>#</th>
                                <th>Amount</th>
                                <th>Method / Bank</th>
                                <th>Transaction Date</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {projectPayments.map((p, idx) => (
                                <tr key={p.id || idx}>
                                  <td>{idx + 1}</td>
                                  <td className="fw-bold text-success font-monospace">
                                    ₹{Number(p.amount || 0).toLocaleString("en-IN")}
                                  </td>
                                  <td>{p.bank?.name || p.payment_method || "Direct Settlement"}</td>
                                  <td>{p.created_at ? p.created_at.split("T")[0] : "-"}</td>
                                  <td>
                                    <span className="badge bg-success-subtle text-success">
                                      {p.status || "Received"}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="modal-footer bg-white py-3 px-4 border-top d-flex justify-content-between">
                    <Link
                      to={`/user/projects/edit-details/${selectedProject.id}`}
                      className="btn btn-outline-primary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                    >
                      <FaEdit /> Full Edit Workspace
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm rounded-pill px-4"
                      onClick={() => setSelectedProject(null)}
                    >
                      Close Dossier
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

export default ProjectDetails;
