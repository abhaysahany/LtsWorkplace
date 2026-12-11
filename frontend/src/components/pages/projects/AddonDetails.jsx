import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { getAllAddons, updateAddonStatus } from "../../../services/AuthServices";
import { dateTemplate } from "../../../config";
import {
  FaPuzzlePiece,
  FaSearch,
  FaThList,
  FaThLarge,
  FaFileCsv,
  FaRupeeSign,
  FaCalendarAlt,
  FaEye,
  FaEdit,
  FaCheckCircle,
  FaClock,
  FaArrowLeft,
  FaProjectDiagram,
  FaListUl,
} from "react-icons/fa";
import toast from "react-hot-toast";

const AddonDetails = () => {
  const [addons, setAddons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'
  const [selectedAddon, setSelectedAddon] = useState(null); // For Scope Inspector Modal
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  const fetchAddons = async () => {
    try {
      setLoading(true);
      const response = await getAllAddons();
      if (response.data && response.data.data) {
        setAddons(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching addons:", error);
      toast.error("Failed to load addons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddons();
  }, []);

  // Quick Status change
  const handleStatusChange = async (addonId, newStatus) => {
    try {
      setStatusUpdatingId(addonId);
      const res = await updateAddonStatus(newStatus, addonId);
      if (res.data && res.data.status === 200) {
        toast.success(`Addon status updated to ${newStatus}`);
        setAddons((prev) =>
          prev.map((a) => (a.id === addonId ? { ...a, status: newStatus } : a))
        );
        if (selectedAddon && selectedAddon.id === addonId) {
          setSelectedAddon((prev) => ({ ...prev, status: newStatus }));
        }
      } else {
        toast.error("Failed to update addon status");
      }
    } catch (err) {
      toast.error("Error changing status");
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const total = addons.length;
    const completed = addons.filter(
      (a) => (a.status || "").toLowerCase() === "completed" || (a.status || "").toLowerCase() === "active"
    ).length;
    const pending = addons.filter(
      (a) => (a.status || "").toLowerCase() === "pending" || !a.status
    ).length;
    const totalRevenue = addons.reduce((acc, a) => acc + (Number(a.amount) || 0), 0);

    return { total, completed, pending, totalRevenue };
  }, [addons]);

  // Unique Projects list for filter
  const uniqueProjects = useMemo(() => {
    const names = new Set();
    addons.forEach((a) => {
      const name = a.project_name || a.project?.name;
      if (name && name.trim()) names.add(name.trim());
    });
    return Array.from(names);
  }, [addons]);

  // Filtered Addons
  const filteredAddons = useMemo(() => {
    return addons.filter((item) => {
      const projName = (item.project_name || item.project?.name || "").toLowerCase();
      const points = (item.addon_points || "").toLowerCase();
      const query = searchTerm.toLowerCase();
      const status = (item.status || "pending").toLowerCase();

      const matchesSearch = projName.includes(query) || points.includes(query);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "completed" && (status === "completed" || status === "active")) ||
        (statusFilter === "pending" && status === "pending");

      const itemProj = (item.project_name || item.project?.name || "").trim().toLowerCase();
      const matchesProject =
        projectFilter === "all" || itemProj === projectFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesProject;
    });
  }, [addons, searchTerm, statusFilter, projectFilter]);

  const exportToCSV = () => {
    if (!filteredAddons.length) {
      toast.error("No addon records to export");
      return;
    }
    const headers = [
      "Addon ID",
      "Parent Project",
      "Cost (INR)",
      "Start Date",
      "End Date",
      "Status",
    ];
    const rows = filteredAddons.map((item) => [
      `"${item.id}"`,
      `"${item.project_name || item.project?.name || "N/A"}"`,
      `"${item.amount || 0}"`,
      `"${item.start_date || "N/A"}"`,
      `"${item.end_date || "N/A"}"`,
      `"${item.status || "Pending"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Project_Addons_Ledger_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Addons ledger exported to CSV!");
  };

  const getStatusBadge = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "completed" || s === "active") {
      return (
        <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
          ✓ Completed
        </span>
      );
    }
    if (s === "cancelled" || s === "rejected") {
      return (
        <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill">
          ✕ Cancelled
        </span>
      );
    }
    return (
      <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill">
        ⏳ Pending
      </span>
    );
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
                    <FaPuzzlePiece className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Project Scope & Addons Management</h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">ERP Scope Master</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Scope alterations, additional commercial deliverables & timeline extensions
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/user/projects/create-addon"
                    className="btn btn-primary btn-sm rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                  >
                    <FaPuzzlePiece /> + New Addon
                  </Link>
                  <Link
                    to="/user/projects/project-details"
                    className="btn btn-outline-light btn-sm rounded-pill px-3"
                  >
                    Portfolio
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Ribbon */}
          <div className="row g-3 mb-4">
            {/* Total Valuation */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Total Addon Revenue
                    </span>
                    <h3 className="fw-bold text-primary mb-0 mt-1">
                      ₹{stats.totalRevenue.toLocaleString("en-IN")}
                    </h3>
                    <span className="text-muted fs-1">{stats.total} Total Addon Items</span>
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

            {/* Total Count */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Active Addons
                    </span>
                    <h3 className="fw-bold text-dark mb-0 mt-1">{stats.total}</h3>
                    <span className="badge bg-primary-subtle text-primary fs-1">Registered scope</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-info-subtle text-info"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaPuzzlePiece />
                  </div>
                </div>
              </div>
            </div>

            {/* Pending Addons */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Pending Scope
                    </span>
                    <h3 className="fw-bold text-warning mb-0 mt-1">{stats.pending}</h3>
                    <span className="badge bg-warning-subtle text-warning fs-1">In Execution</span>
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
                      Delivered Addons
                    </span>
                    <h3 className="fw-bold text-success mb-0 mt-1">{stats.completed}</h3>
                    <span className="badge bg-success-subtle text-success fs-1">Merged & Billed</span>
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

          {/* Control Toolbar */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-3">
              <div className="row g-3 align-items-center">
                {/* Status Tabs */}
                <div className="col-12 col-lg-5">
                  <div className="btn-group p-1 bg-light rounded-pill w-100">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${statusFilter === "all" ? "btn-primary shadow-sm" : "btn-light text-muted"}`}
                      onClick={() => setStatusFilter("all")}
                    >
                      All ({stats.total})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${statusFilter === "pending" ? "btn-warning text-dark shadow-sm" : "btn-light text-muted"}`}
                      onClick={() => setStatusFilter("pending")}
                    >
                      Pending ({stats.pending})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${statusFilter === "completed" ? "btn-success shadow-sm" : "btn-light text-muted"}`}
                      onClick={() => setStatusFilter("completed")}
                    >
                      Completed ({stats.completed})
                    </button>
                  </div>
                </div>

                {/* Search */}
                <div className="col-12 col-md-5 col-lg-3">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 ps-0"
                      placeholder="Search project, points..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* Project Filter */}
                <div className="col-12 col-md-3 col-lg-2">
                  <select
                    className="form-select bg-light border"
                    value={projectFilter}
                    onChange={(e) => setProjectFilter(e.target.value)}
                  >
                    <option value="all">All Projects</option>
                    {uniqueProjects.map((name, i) => (
                      <option key={i} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Switcher & CSV */}
                <div className="col-12 col-md-4 col-lg-2 text-md-end d-flex align-items-center justify-content-md-end gap-2">
                  <div className="btn-group bg-light p-1 rounded-pill">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill ${viewMode === "table" ? "btn-white shadow-sm fw-bold text-primary" : "btn-light text-muted"}`}
                      onClick={() => setViewMode("table")}
                    >
                      <FaThList />
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill ${viewMode === "grid" ? "btn-white shadow-sm fw-bold text-primary" : "btn-light text-muted"}`}
                      onClick={() => setViewMode("grid")}
                    >
                      <FaThLarge />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={exportToCSV}
                    className="btn btn-outline-secondary btn-sm rounded-pill d-flex align-items-center gap-1 px-3"
                  >
                    <FaFileCsv className="text-success" /> CSV
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Area */}
          {loading ? (
            <div className="card border-0 shadow-sm rounded-4 py-5 text-center bg-white">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <p className="text-muted mb-0">Loading addons ledger...</p>
            </div>
          ) : filteredAddons.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 py-5 text-center bg-white">
              <div
                className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center bg-light text-muted"
                style={{ width: "64px", height: "64px", fontSize: "24px" }}
              >
                <FaPuzzlePiece />
              </div>
              <h5 className="fw-bold text-dark">No Addons Found</h5>
              <p className="text-muted fs-2 mb-3">No addon scope items matched your filter.</p>
              <div>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    setProjectFilter("all");
                  }}
                  className="btn btn-sm btn-outline-primary rounded-pill px-4"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          ) : viewMode === "table" ? (
            /* Table View */
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">Parent Project</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Addon Cost</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Start Date</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">End Date</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Status</th>
                      <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAddons.map((item) => {
                      const projName = item.project_name || item.project?.name || "Unassigned Project";
                      return (
                        <tr key={item.id}>
                          <td className="ps-4">
                            <div className="d-flex align-items-center gap-3">
                              <div
                                className="rounded-3 d-flex align-items-center justify-content-center bg-primary-subtle text-primary fw-bold"
                                style={{ width: "38px", height: "38px", fontSize: "16px" }}
                              >
                                <FaPuzzlePiece />
                              </div>
                              <div>
                                <h6 className="fw-bold text-dark mb-0">{projName}</h6>
                                <span className="text-muted fs-1">Addon Ref #{item.id}</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="fw-bold text-dark font-monospace fs-3">
                              ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                            </span>
                          </td>

                          <td>
                            <span className="text-muted fs-2">{item.start_date || "-"}</span>
                          </td>

                          <td>
                            <span className="text-muted fs-2">{item.end_date || "-"}</span>
                          </td>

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
                                    className="dropdown-item fs-2 text-warning"
                                    onClick={() => handleStatusChange(item.id, "Pending")}
                                  >
                                    ⏳ Mark Pending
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
                                    onClick={() => handleStatusChange(item.id, "Cancelled")}
                                  >
                                    ✕ Mark Cancelled
                                  </button>
                                </li>
                              </ul>
                            </div>
                          </td>

                          <td className="pe-4 text-end">
                            <div className="d-inline-flex align-items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedAddon(item)}
                                className="btn btn-sm btn-outline-primary rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                              >
                                <FaEye /> Scope Specs
                              </button>
                              <Link
                                to={`/user/projects/edit-addon/${item.id}`}
                                className="btn btn-sm btn-light border rounded-pill px-2"
                                title="Edit Addon"
                              >
                                <FaEdit className="text-secondary" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Card Grid View */
            <div className="row g-3 mb-4">
              {filteredAddons.map((item) => {
                const projName = item.project_name || item.project?.name || "Unassigned Project";
                return (
                  <div key={item.id} className="col-12 col-md-6 col-xl-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                      <div className="card-body p-4">
                        <div className="d-flex align-items-start justify-content-between mb-3">
                          <div>
                            <h6 className="fw-bold text-dark mb-1">{projName}</h6>
                            <span className="badge bg-light text-secondary border">
                              Addon #{item.id}
                            </span>
                          </div>
                          <div>{getStatusBadge(item.status)}</div>
                        </div>

                        <div className="p-3 bg-light rounded-3 mb-3">
                          <div className="d-flex justify-content-between mb-2">
                            <span className="text-muted fs-2">Addon Valuation:</span>
                            <span className="fw-bold text-dark font-monospace fs-3">
                              ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span className="text-muted fs-2">Delivery Schedule:</span>
                            <span className="text-dark fs-2">{item.end_date || "Open Target"}</span>
                          </div>
                        </div>

                        <div className="d-flex align-items-center justify-content-between gap-2 pt-2 border-top">
                          <button
                            type="button"
                            onClick={() => setSelectedAddon(item)}
                            className="btn btn-sm btn-outline-primary rounded-pill w-100 d-flex align-items-center justify-content-center gap-1"
                          >
                            <FaEye /> View Scope
                          </button>
                          <Link
                            to={`/user/projects/edit-addon/${item.id}`}
                            className="btn btn-sm btn-light border rounded-pill px-3"
                          >
                            <FaEdit />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Scope Inspector Modal */}
          {selectedAddon && (
            <div
              className="modal fade show d-block"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.75)", zIndex: 1055 }}
              tabIndex="-1"
            >
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                  <div
                    className="modal-header py-3 px-4 text-white border-0"
                    style={{ background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)" }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center text-white"
                        style={{ width: "42px", height: "42px", backgroundColor: "#4f46e5" }}
                      >
                        <FaPuzzlePiece />
                      </div>
                      <div>
                        <h5 className="modal-title fw-bold text-white mb-0">
                          {selectedAddon.project_name || selectedAddon.project?.name || "Addon Scope Specs"}
                        </h5>
                        <small className="text-light opacity-75">
                          Commercial Value: ₹{Number(selectedAddon.amount || 0).toLocaleString("en-IN")} | Schedule: {selectedAddon.start_date || "-"} to {selectedAddon.end_date || "-"}
                        </small>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-close btn-close-white"
                      onClick={() => setSelectedAddon(null)}
                    ></button>
                  </div>

                  <div className="modal-body p-4 bg-light">
                    {/* Status Bar */}
                    <div className="card border-0 shadow-sm rounded-3 p-3 bg-white mb-4 d-flex flex-row align-items-center justify-content-between">
                      <div>
                        <span className="text-muted fs-2 d-block">Current State</span>
                        {getStatusBadge(selectedAddon.status)}
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-success rounded-pill px-3"
                          onClick={() => handleStatusChange(selectedAddon.id, "Completed")}
                        >
                          ✓ Mark Completed
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-warning rounded-pill px-3 text-dark"
                          onClick={() => handleStatusChange(selectedAddon.id, "Pending")}
                        >
                          ⏳ Mark Pending
                        </button>
                      </div>
                    </div>

                    {/* Scope Deliverables Content */}
                    <div className="card border-0 shadow-sm rounded-3 p-4 bg-white">
                      <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                        <FaListUl className="text-primary" /> Scope Specifications & Deliverable Points
                      </h6>
                      {selectedAddon.addon_points ? (
                        <div
                          className="p-3 bg-light rounded-3 text-dark fs-3 lh-base"
                          dangerouslySetInnerHTML={{ __html: selectedAddon.addon_points }}
                        />
                      ) : (
                        <div className="p-3 bg-light rounded-3 text-muted fs-2">
                          No detailed scope points specified for this addon.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="modal-footer bg-white py-3 px-4 border-top d-flex justify-content-between">
                    <Link
                      to={`/user/projects/edit-addon/${selectedAddon.id}`}
                      className="btn btn-outline-primary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                    >
                      <FaEdit /> Edit Scope Specs
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm rounded-pill px-4"
                      onClick={() => setSelectedAddon(null)}
                    >
                      Close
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

export default AddonDetails;
