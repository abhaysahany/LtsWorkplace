import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import {
  getAllHostings,
  createHosting,
  updateHosting,
  deleteHosting,
  getStaffProfile,
} from "../../../services/AuthServices";
import { getStaffData, dateTemplate } from "../../../config";
import {
  FaServer,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrashAlt,
  FaEye,
  FaEyeSlash,
  FaCopy,
  FaExternalLinkAlt,
  FaShieldAlt,
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaLock,
  FaEnvelope,
  FaGlobe,
  FaSync,
  FaInfoCircle,
} from "react-icons/fa";
import { confirmDialog } from "primereact/confirmdialog";
import toast from "react-hot-toast";

const checkHostingManagePower = (staffObj) => {
  if (!staffObj) return false;
  return Boolean(
    staffObj.can_manage_hostings === 1 ||
      staffObj.can_manage_hostings === true ||
      staffObj.can_manage_hostings === "1" ||
      staffObj.permissions?.can_manage_hostings === 1 ||
      staffObj.permissions?.can_manage_hostings === true ||
      staffObj.permissions?.can_manage_hostings === "1" ||
      staffObj.department === "Admin" ||
      staffObj.department === "Management" ||
      staffObj.role === "admin" ||
      staffObj.is_admin
  );
};

const HostingDetails = () => {
  const [currentStaff, setCurrentStaff] = useState(() => {
    const raw = getStaffData();
    return raw?.data || raw || {};
  });

  const [canManage, setCanManage] = useState(() => {
    const raw = getStaffData();
    const obj = raw?.data || raw || {};
    return checkHostingManagePower(obj);
  });

  const [hostings, setHostings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [providerFilter, setProviderFilter] = useState("all");

  // Show/Hide password map for table rows
  const [visiblePasswords, setVisiblePasswords] = useState({});

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form State
  const initialFormState = {
    name: "",
    provider: "",
    login_type: "cPanel",
    url: "",
    email: "",
    password: "",
    ip_address: "",
    buy_date: "",
    expiry_date: "",
    cost: "",
    billing_cycle: "Yearly",
    status: "Active",
    notes: "",
  };
  const [formData, setFormData] = useState(initialFormState);
  const [modalShowPassword, setModalShowPassword] = useState(false);

  // Quick View Detail Modal
  const [selectedHosting, setSelectedHosting] = useState(null);

  const fetchHostings = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);
      const res = await getAllHostings();
      if (res.data && res.data.data) {
        setHostings(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching hostings:", err);
      toast.error("Failed to load hosting servers");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  const refreshProfilePermissions = async () => {
    try {
      const raw = getStaffData();
      const staffId = raw?.data?.id || raw?.id;
      if (staffId) {
        const profileRes = await getStaffProfile(staffId);
        if (profileRes.data && profileRes.data.data) {
          const freshStaff = profileRes.data.data;
          setCurrentStaff(freshStaff);
          setCanManage(checkHostingManagePower(freshStaff));
        }
      }
    } catch (e) {
      console.error("Error refreshing staff profile:", e);
    }
  };

  useEffect(() => {
    fetchHostings(true);
    refreshProfilePermissions();
  }, []);

  // Filtered Hostings
  const filteredHostings = useMemo(() => {
    return hostings.filter((h) => {
      const matchesSearch =
        (h.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (h.provider || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (h.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (h.url || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (h.ip_address || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        h.status?.toLowerCase() === statusFilter.toLowerCase();

      const matchesProvider =
        providerFilter === "all" ||
        h.provider?.toLowerCase() === providerFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesProvider;
    });
  }, [hostings, searchTerm, statusFilter, providerFilter]);

  // Unique Providers List
  const uniqueProviders = useMemo(() => {
    const list = hostings.map((h) => h.provider).filter(Boolean);
    return Array.from(new Set(list));
  }, [hostings]);

  // Metrics
  const metrics = useMemo(() => {
    const total = hostings.length;
    let active = 0;
    let expiringSoon = 0;
    let expired = 0;
    const now = new Date();

    hostings.forEach((h) => {
      if (h.status === "Active") active++;
      if (h.expiry_date) {
        const exp = new Date(h.expiry_date);
        const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
        if (diffDays < 0) {
          expired++;
        } else if (diffDays <= 30) {
          expiringSoon++;
        }
      }
    });

    return { total, active, expiringSoon, expired };
  }, [hostings]);

  // Toggle row password visibility
  const togglePasswordVisibility = (id) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Copy to clipboard helper
  const copyToClipboard = (text, label) => {
    if (!text) {
      toast.error("Nothing to copy");
      return;
    }
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    if (!canManage) {
      toast.error("You do not have permission to add hosting servers. Contact Admin.");
      return;
    }
    setFormData(initialFormState);
    setIsEditing(false);
    setCurrentId(null);
    setModalShowPassword(false);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (hosting) => {
    if (!canManage) {
      toast.error("You do not have permission to edit hosting servers. Contact Admin.");
      return;
    }
    setFormData({
      name: hosting.name || "",
      provider: hosting.provider || "",
      login_type: hosting.login_type || "cPanel",
      url: hosting.url || "",
      email: hosting.email || "",
      password: hosting.password || "",
      ip_address: hosting.ip_address || "",
      buy_date: hosting.buy_date ? hosting.buy_date.substring(0, 10) : "",
      expiry_date: hosting.expiry_date ? hosting.expiry_date.substring(0, 10) : "",
      cost: hosting.cost || "",
      billing_cycle: hosting.billing_cycle || "Yearly",
      status: hosting.status || "Active",
      notes: hosting.notes || "",
    });
    setIsEditing(true);
    setCurrentId(hosting.id);
    setModalShowPassword(false);
    setIsModalOpen(true);
  };

  // Submit Add / Edit
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Hosting Name is required");
      return;
    }

    try {
      setSubmitting(true);
      if (isEditing) {
        const res = await updateHosting(formData, currentId);
        if (res.status === 200 || res.status === 201 || res.data?.status === 200 || res.data?.status === 201) {
          setIsModalOpen(false);
          toast.success(res.data?.message || "Hosting server updated successfully");
          if (res.data?.data) {
            setHostings((prev) =>
              prev.map((item) => (item.id === currentId ? { ...item, ...res.data.data } : item))
            );
          }
        } else {
          toast.error(res.data?.message || "Failed to update hosting server");
        }
      } else {
        const res = await createHosting(formData);
        if (res.status === 200 || res.status === 201 || res.data?.status === 200 || res.data?.status === 201) {
          setIsModalOpen(false);
          toast.success(res.data?.message || "Hosting server created successfully");
          if (res.data?.data) {
            setHostings((prev) => [res.data.data, ...prev]);
          }
        } else {
          toast.error(res.data?.message || "Failed to create hosting server");
        }
      }
    } catch (err) {
      console.error("Error saving hosting:", err);
      const errMsg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(", ")
          : "Failed to save hosting");
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Action
  const handleDelete = (hosting) => {
    if (!canManage) {
      toast.error("You do not have permission to delete hosting servers.");
      return;
    }
    confirmDialog({
      message: `Are you sure you want to permanently delete hosting server "${hosting.name}"?`,
      header: "Confirm Server Deletion",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          const res = await deleteHosting(hosting.id);
          if (res.data && (res.data.status === 200 || res.data.status === 201 || res.status === 200 || res.status === 201)) {
            toast.success(res.data?.message || "Hosting server deleted successfully");
            fetchHostings(false);
          } else {
            toast.error(res.data?.message || "Failed to delete hosting");
          }
        } catch (err) {
          console.error("Error deleting hosting:", err);
          toast.error("Failed to delete hosting");
        }
      },
    });
  };

  // Calculate days remaining helper
  const getExpiryBadge = (expiryDate) => {
    if (!expiryDate) return <span className="badge bg-light text-muted border">No Expiry</span>;
    const exp = new Date(expiryDate);
    const now = new Date();
    const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return (
        <span className="badge bg-danger-subtle text-danger border border-danger-subtle d-inline-flex align-items-center gap-1">
          <FaTimesCircle /> Expired ({Math.abs(diffDays)}d ago)
        </span>
      );
    }
    if (diffDays <= 30) {
      return (
        <span className="badge bg-warning-subtle text-warning border border-warning-subtle d-inline-flex align-items-center gap-1">
          <FaExclamationTriangle /> {diffDays} days left
        </span>
      );
    }
    return (
      <span className="badge bg-success-subtle text-success border border-success-subtle d-inline-flex align-items-center gap-1">
        <FaCheckCircle /> {diffDays} days left
      </span>
    );
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Member Workspace Header */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)",
              color: "#fff",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12 col-md-7">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3 d-flex align-items-center justify-content-center"
                    style={{
                      background: "rgba(99, 102, 241, 0.2)",
                      border: "1px solid rgba(99, 102, 241, 0.4)",
                      width: "56px",
                      height: "56px",
                    }}
                  >
                    <FaServer className="text-white fs-4" />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Hosting Infrastructure</h4>
                      <span className="badge bg-primary px-2.5 py-1 fs-1 rounded-pill">
                        {canManage ? "Manage Mode" : "View-Only"}
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      View server environments, login credentials, IPs, and manage hosting allocations
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-5 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/project/domain-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1.5 rounded-pill px-3"
                  >
                    <FaGlobe /> Domain Details
                  </Link>
                  {canManage && (
                    <button
                      onClick={handleOpenCreateModal}
                      className="btn btn-sm btn-light d-flex align-items-center gap-1.5 rounded-pill px-3.5 fw-bold text-primary shadow-sm"
                    >
                      <FaPlus className="fs-2 text-primary" /> Add Hosting Server
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* KPI Metrics Cards */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                <div className="card-body p-3.5 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fw-semibold fs-2 d-block mb-1">
                      TOTAL SERVERS
                    </span>
                    <h3 className="fw-bold mb-0 text-dark">{metrics.total}</h3>
                    <small className="text-muted fs-1">Registered servers</small>
                  </div>
                  <div
                    className="rounded-3 p-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center"
                    style={{ width: "48px", height: "48px" }}
                  >
                    <FaServer className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                <div className="card-body p-3.5 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fw-semibold fs-2 d-block mb-1">
                      ACTIVE HOSTINGS
                    </span>
                    <h3 className="fw-bold mb-0 text-success">{metrics.active}</h3>
                    <small className="text-success fs-1">Operational</small>
                  </div>
                  <div
                    className="rounded-3 p-3 bg-success-subtle text-success d-flex align-items-center justify-content-center"
                    style={{ width: "48px", height: "48px" }}
                  >
                    <FaCheckCircle className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                <div className="card-body p-3.5 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fw-semibold fs-2 d-block mb-1">
                      EXPIRING SOON
                    </span>
                    <h3 className="fw-bold mb-0 text-warning">{metrics.expiringSoon}</h3>
                    <small className="text-warning fs-1">&le; 30 days renewal</small>
                  </div>
                  <div
                    className="rounded-3 p-3 bg-warning-subtle text-warning d-flex align-items-center justify-content-center"
                    style={{ width: "48px", height: "48px" }}
                  >
                    <FaExclamationTriangle className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                <div className="card-body p-3.5 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fw-semibold fs-2 d-block mb-1">
                      EXPIRED
                    </span>
                    <h3 className="fw-bold mb-0 text-danger">{metrics.expired}</h3>
                    <small className="text-danger fs-1">Attention needed</small>
                  </div>
                  <div
                    className="rounded-3 p-3 bg-danger-subtle text-danger d-flex align-items-center justify-content-center"
                    style={{ width: "48px", height: "48px" }}
                  >
                    <FaTimesCircle className="fs-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content & Table */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
            {/* Filter Toolbar */}
            <div className="card-header bg-white py-3.5 px-4 border-bottom">
              <div className="row g-3 align-items-center justify-content-between">
                <div className="col-12 col-md-4">
                  <div className="position-relative">
                    <input
                      type="text"
                      className="form-control bg-light border-0 ps-5 py-2 fs-2 rounded-pill"
                      placeholder="Search hostings by name, provider, email, url..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <FaSearch
                      className="position-absolute text-muted"
                      style={{ left: "16px", top: "50%", transform: "translateY(-50%)" }}
                    />
                  </div>
                </div>

                <div className="col-12 col-md-8">
                  <div className="d-flex flex-wrap align-items-center justify-content-md-end gap-2">
                    {/* Status Filter */}
                    <select
                      className="form-select form-select-sm rounded-pill w-auto bg-light border-0 fs-2 px-3 py-2"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="all">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Expiring Soon">Expiring Soon</option>
                      <option value="Expired">Expired</option>
                      <option value="Suspended">Suspended</option>
                    </select>

                    {/* Provider Filter */}
                    {uniqueProviders.length > 0 && (
                      <select
                        className="form-select form-select-sm rounded-pill w-auto bg-light border-0 fs-2 px-3 py-2"
                        value={providerFilter}
                        onChange={(e) => setProviderFilter(e.target.value)}
                      >
                        <option value="all">All Providers</option>
                        {uniqueProviders.map((prov) => (
                          <option key={prov} value={prov}>
                            {prov}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      onClick={fetchHostings}
                      className="btn btn-sm btn-outline-secondary rounded-pill px-3 py-2 d-flex align-items-center gap-1 fs-2"
                      title="Refresh"
                    >
                      <FaSync /> Refresh
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="card-body p-0">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                  <p className="text-muted mt-2 fs-2">Loading hosting servers...</p>
                </div>
              ) : filteredHostings.length === 0 ? (
                <div className="text-center py-5">
                  <div
                    className="rounded-circle bg-light d-inline-flex p-4 mb-3 text-muted"
                    style={{ fontSize: "32px" }}
                  >
                    <FaServer />
                  </div>
                  <h5 className="fw-bold text-dark">No Hosting Servers Found</h5>
                  <p className="text-muted fs-2 mb-3">
                    {searchTerm || statusFilter !== "all" || providerFilter !== "all"
                      ? "No records match your active search filters."
                      : "No hosting accounts are currently assigned or listed."}
                  </p>
                  {canManage && (
                    <button
                      onClick={handleOpenCreateModal}
                      className="btn btn-primary rounded-pill px-4 btn-sm"
                    >
                      <FaPlus className="me-1" /> Add New Hosting
                    </button>
                  )}
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr className="text-secondary fs-2 text-uppercase fw-semibold">
                        <th className="ps-4">Hosting Server</th>
                        <th>Provider & Type</th>
                        <th>Access Credentials</th>
                        <th>Server IP / URL</th>
                        <th>Buy Date</th>
                        <th>Expiry Date</th>
                        <th>Status</th>
                        <th>Domains</th>
                        <th className="text-end pe-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredHostings.map((h) => {
                        const isPassVisible = visiblePasswords[h.id];
                        return (
                          <tr key={h.id}>
                            {/* Hosting Name */}
                            <td className="ps-4">
                              <div className="d-flex align-items-center gap-2.5">
                                <div
                                  className="rounded-3 p-2 d-flex align-items-center justify-content-center bg-primary-subtle text-primary fw-bold"
                                  style={{ width: "36px", height: "36px", fontSize: "14px" }}
                                >
                                  <FaServer />
                                </div>
                                <div>
                                  <span
                                    className="fw-bold text-dark d-block fs-3 cursor-pointer"
                                    onClick={() => setSelectedHosting(h)}
                                    style={{ cursor: "pointer" }}
                                  >
                                    {h.name}
                                  </span>
                                  {h.billing_cycle && (
                                    <small className="text-muted fs-1">
                                      {h.billing_cycle} {h.cost ? `• ₹${h.cost}` : ""}
                                    </small>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Provider & Login Type */}
                            <td>
                              <div>
                                <span className="fw-semibold text-dark fs-2 d-block">
                                  {h.provider || "Self-Hosted / VPS"}
                                </span>
                                <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle fs-1 rounded-pill mt-0.5">
                                  {h.login_type || "cPanel"}
                                </span>
                              </div>
                            </td>

                            {/* Credentials */}
                            <td>
                              <div className="d-flex flex-column gap-1">
                                {h.email && (
                                  <div className="d-flex align-items-center gap-1.5 fs-2">
                                    <FaEnvelope className="text-muted" style={{ fontSize: "11px" }} />
                                    <span className="text-dark fw-medium font-monospace">{h.email}</span>
                                    <button
                                      onClick={() => copyToClipboard(h.email, "Email")}
                                      className="btn btn-link p-0 text-muted hover-primary"
                                      title="Copy Email"
                                    >
                                      <FaCopy style={{ fontSize: "11px" }} />
                                    </button>
                                  </div>
                                )}
                                {h.password && (
                                  <div className="d-flex align-items-center gap-1.5 fs-2">
                                    <FaLock className="text-muted" style={{ fontSize: "11px" }} />
                                    <span className="text-dark font-monospace">
                                      {isPassVisible ? h.password : "••••••••••••"}
                                    </span>
                                    <button
                                      onClick={() => togglePasswordVisibility(h.id)}
                                      className="btn btn-link p-0 text-muted"
                                      title={isPassVisible ? "Hide" : "Show"}
                                    >
                                      {isPassVisible ? (
                                        <FaEyeSlash style={{ fontSize: "11px" }} />
                                      ) : (
                                        <FaEye style={{ fontSize: "11px" }} />
                                      )}
                                    </button>
                                    <button
                                      onClick={() => copyToClipboard(h.password, "Password")}
                                      className="btn btn-link p-0 text-muted"
                                      title="Copy Password"
                                    >
                                      <FaCopy style={{ fontSize: "11px" }} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>

                            {/* IP / URL */}
                            <td>
                              <div>
                                {h.url ? (
                                  <a
                                    href={h.url.startsWith("http") ? h.url : `https://${h.url}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-primary text-decoration-none d-flex align-items-center gap-1 fs-2 fw-medium"
                                  >
                                    <FaExternalLinkAlt style={{ fontSize: "10px" }} />
                                    <span className="text-truncate" style={{ maxWidth: "160px" }}>
                                      {h.url.replace(/^https?:\/\//, "")}
                                    </span>
                                  </a>
                                ) : (
                                  <span className="text-muted fs-2">—</span>
                                )}
                                {h.ip_address && (
                                  <small className="text-muted font-monospace d-block fs-1 mt-0.5">
                                    IP: {h.ip_address}
                                  </small>
                                )}
                              </div>
                            </td>

                            {/* Buy Date */}
                            <td>
                              <span className="fs-2 text-muted">
                                {h.buy_date ? dateTemplate(h.buy_date) : "—"}
                              </span>
                            </td>

                            {/* Expiry Date */}
                            <td>
                              <div>
                                <span className="fs-2 fw-medium text-dark d-block">
                                  {h.expiry_date ? dateTemplate(h.expiry_date) : "—"}
                                </span>
                                {getExpiryBadge(h.expiry_date)}
                              </div>
                            </td>

                            {/* Status */}
                            <td>
                              <span
                                className={`badge rounded-pill px-2.5 py-1 fs-1 ${
                                  h.status === "Active"
                                    ? "bg-success-subtle text-success border border-success-subtle"
                                    : h.status === "Expiring Soon"
                                    ? "bg-warning-subtle text-warning border border-warning-subtle"
                                    : h.status === "Suspended"
                                    ? "bg-secondary-subtle text-secondary"
                                    : "bg-danger-subtle text-danger border border-danger-subtle"
                                }`}
                              >
                                {h.status || "Active"}
                              </span>
                            </td>

                            {/* Linked Domains count */}
                            <td>
                              <span className="badge bg-light text-dark border rounded-pill px-2.5 py-1 fs-1">
                                {h.domains?.length || 0} Domains
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="text-end pe-4">
                              <div className="d-flex align-items-center justify-content-end gap-1">
                                <button
                                  onClick={() => setSelectedHosting(h)}
                                  className="btn btn-sm btn-light text-secondary rounded-circle p-2"
                                  title="View Details"
                                >
                                  <FaInfoCircle />
                                </button>
                                {canManage && (
                                  <>
                                    <button
                                      onClick={() => handleOpenEditModal(h)}
                                      className="btn btn-sm btn-light text-primary rounded-circle p-2"
                                      title="Edit Server"
                                    >
                                      <FaEdit />
                                    </button>
                                    <button
                                      onClick={() => handleDelete(h)}
                                      className="btn btn-sm btn-light text-danger rounded-circle p-2"
                                      title="Delete Server"
                                    >
                                      <FaTrashAlt />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Hosting Modal */}
      {isModalOpen && canManage && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.7)", zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div
                className="modal-header py-3 px-4 text-white"
                style={{
                  background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                }}
              >
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 p-2 bg-primary text-white d-flex align-items-center justify-content-center"
                    style={{ width: "36px", height: "36px" }}
                  >
                    <FaServer />
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold text-white mb-0">
                      {isEditing ? "Edit Hosting Server" : "Add Hosting Server"}
                    </h5>
                    <small className="text-light opacity-75 fs-1">
                      {isEditing
                        ? "Update server credentials, login endpoints, and renewal dates"
                        : "Register new hosting infrastructure and credentials"}
                    </small>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setIsModalOpen(false)}
                ></button>
              </div>

              <form onSubmit={handleSubmitForm}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    {/* Hosting Name */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Hosting Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        className="form-control bg-light border"
                        placeholder="e.g. Hostinger VPS, AWS EC2 Instance"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>

                    {/* Provider */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Hosting Provider
                      </label>
                      <input
                        type="text"
                        className="form-control bg-light border"
                        placeholder="e.g. AWS, Hostinger, DigitalOcean, GoDaddy"
                        value={formData.provider}
                        onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                        list="providerList"
                      />
                      <datalist id="providerList">
                        <option value="AWS (Amazon Web Services)" />
                        <option value="Hostinger" />
                        <option value="DigitalOcean" />
                        <option value="GoDaddy" />
                        <option value="Namecheap" />
                        <option value="Google Cloud (GCP)" />
                        <option value="Hetzner" />
                        <option value="Contabo" />
                      </datalist>
                    </div>

                    {/* Login Type */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Login Type <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select bg-light border"
                        value={formData.login_type}
                        onChange={(e) => setFormData({ ...formData, login_type: e.target.value })}
                      >
                        <option value="Direct Login">Direct Login</option>
                        <option value="2FA Login">2FA Login</option>
                        <option value="Google Login">Google Login</option>
                        <option value="cPanel">cPanel</option>
                        <option value="Plesk">Plesk</option>
                        <option value="DirectAdmin">DirectAdmin</option>
                        <option value="Cloud Console">Cloud Console / Dashboard</option>
                        <option value="SSH / Root">SSH / Root Terminal</option>
                        <option value="FTP / SFTP">FTP / SFTP</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Login URL */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Login / Access URL
                      </label>
                      <input
                        type="text"
                        className="form-control bg-light border"
                        placeholder="e.g. https://cpanel.domain.com:2083"
                        value={formData.url}
                        onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      />
                    </div>

                    {/* Email / Username */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Email / Account Username
                      </label>
                      <input
                        type="text"
                        className="form-control bg-light border"
                        placeholder="e.g. root, admin@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>

                    {/* Password */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Access Password
                      </label>
                      <div className="input-group">
                        <input
                          type={modalShowPassword ? "text" : "password"}
                          className="form-control bg-light border"
                          placeholder="Enter password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary border bg-light"
                          onClick={() => setModalShowPassword(!modalShowPassword)}
                        >
                          {modalShowPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>

                    {/* Server IP Address */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Server IP Address
                      </label>
                      <input
                        type="text"
                        className="form-control bg-light border font-monospace"
                        placeholder="e.g. 192.168.1.1 or 13.234.12.98"
                        value={formData.ip_address}
                        onChange={(e) => setFormData({ ...formData, ip_address: e.target.value })}
                      />
                    </div>

                    {/* Status */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Hosting Status
                      </label>
                      <select
                        className="form-select bg-light border"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="Active">Active</option>
                        <option value="Expiring Soon">Expiring Soon</option>
                        <option value="Expired">Expired</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>

                    {/* Buy Date */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Hosting Buy Date
                      </label>
                      <input
                        type="date"
                        className="form-control bg-light border"
                        value={formData.buy_date}
                        onChange={(e) => setFormData({ ...formData, buy_date: e.target.value })}
                      />
                    </div>

                    {/* Expiry Date */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Hosting Expiry Date
                      </label>
                      <input
                        type="date"
                        className="form-control bg-light border"
                        value={formData.expiry_date}
                        onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                      />
                    </div>

                    {/* Cost & Cycle */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Billing Cost (₹)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control bg-light border"
                        placeholder="e.g. 4500"
                        value={formData.cost}
                        onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Billing Cycle
                      </label>
                      <select
                        className="form-select bg-light border"
                        value={formData.billing_cycle}
                        onChange={(e) => setFormData({ ...formData, billing_cycle: e.target.value })}
                      >
                        <option value="Monthly">Monthly</option>
                        <option value="Quarterly">Quarterly</option>
                        <option value="Semi-Annually">Semi-Annually</option>
                        <option value="Yearly">Yearly (1 Year)</option>
                        <option value="2 Years">2 Years</option>
                        <option value="3 Years">3 Years</option>
                        <option value="Lifetime">Lifetime</option>
                      </select>
                    </div>

                    {/* Notes */}
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Notes / Server Specs
                      </label>
                      <textarea
                        className="form-control bg-light border"
                        rows="3"
                        placeholder="Add server configuration, nameservers, ports, or backup details..."
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="modal-footer bg-light py-3 px-4 border-top">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4"
                    onClick={() => setIsModalOpen(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 shadow-sm"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-1.5"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <FaCheckCircle className="me-1.5" />
                        {isEditing ? "Update Server" : "Save Hosting Server"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Hosting 360 Dossier Modal */}
      {selectedHosting && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.7)", zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div
                className="modal-header py-3 px-4 text-white"
                style={{
                  background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
                }}
              >
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 p-2 bg-primary text-white d-flex align-items-center justify-content-center"
                    style={{ width: "38px", height: "38px" }}
                  >
                    <FaServer />
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold text-white mb-0">
                      {selectedHosting.name}
                    </h5>
                    <span className="badge bg-light text-dark border fs-1 rounded-pill mt-0.5">
                      {selectedHosting.provider || "Self-Hosted"} • {selectedHosting.login_type}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedHosting(null)}
                ></button>
              </div>

              <div className="modal-body p-4">
                <div className="row g-3">
                  {/* Left Column */}
                  <div className="col-12 col-md-6">
                    <div className="card bg-light border-0 rounded-3 p-3">
                      <h6 className="fw-bold text-dark fs-2 mb-3 d-flex align-items-center gap-1.5">
                        <FaShieldAlt className="text-primary" /> Credentials & Access
                      </h6>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Login URL</small>
                        {selectedHosting.url ? (
                          <a
                            href={selectedHosting.url.startsWith("http") ? selectedHosting.url : `https://${selectedHosting.url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary fw-medium text-break d-flex align-items-center gap-1 fs-2"
                          >
                            <FaExternalLinkAlt style={{ fontSize: "11px" }} /> {selectedHosting.url}
                          </a>
                        ) : (
                          <span className="text-muted fs-2">Not set</span>
                        )}
                      </div>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Email / Username</small>
                        <div className="d-flex align-items-center justify-content-between">
                          <span className="fw-semibold text-dark font-monospace fs-2">
                            {selectedHosting.email || "—"}
                          </span>
                          {selectedHosting.email && (
                            <button
                              onClick={() => copyToClipboard(selectedHosting.email, "Email")}
                              className="btn btn-sm btn-light p-1"
                              title="Copy"
                            >
                              <FaCopy />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Password</small>
                        <div className="d-flex align-items-center justify-content-between">
                          <span className="fw-semibold text-dark font-monospace fs-2">
                            {selectedHosting.password || "—"}
                          </span>
                          {selectedHosting.password && (
                            <button
                              onClick={() => copyToClipboard(selectedHosting.password, "Password")}
                              className="btn btn-sm btn-light p-1"
                              title="Copy"
                            >
                              <FaCopy />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <small className="text-muted d-block fs-1">Server IP Address</small>
                        <span className="fw-semibold text-dark font-monospace fs-2">
                          {selectedHosting.ip_address || "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="col-12 col-md-6">
                    <div className="card bg-light border-0 rounded-3 p-3">
                      <h6 className="fw-bold text-dark fs-2 mb-3 d-flex align-items-center gap-1.5">
                        <FaCalendarAlt className="text-primary" /> Lifecycle & Renewal
                      </h6>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Buy Date</small>
                        <span className="fw-semibold text-dark fs-2">
                          {selectedHosting.buy_date ? dateTemplate(selectedHosting.buy_date) : "—"}
                        </span>
                      </div>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Expiry Date</small>
                        <div className="d-flex align-items-center gap-2">
                          <span className="fw-semibold text-dark fs-2">
                            {selectedHosting.expiry_date ? dateTemplate(selectedHosting.expiry_date) : "—"}
                          </span>
                          {getExpiryBadge(selectedHosting.expiry_date)}
                        </div>
                      </div>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Billing</small>
                        <span className="fw-semibold text-dark fs-2">
                          {selectedHosting.billing_cycle || "Yearly"} {selectedHosting.cost ? `(₹${selectedHosting.cost})` : ""}
                        </span>
                      </div>

                      <div>
                        <small className="text-muted d-block fs-1">Status</small>
                        <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2.5 py-1 fs-1">
                          {selectedHosting.status || "Active"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Associated Domains */}
                  <div className="col-12">
                    <div className="card bg-light border-0 rounded-3 p-3">
                      <h6 className="fw-bold text-dark fs-2 mb-2 d-flex align-items-center gap-1.5">
                        <FaGlobe className="text-primary" /> Associated Hosted Domains ({selectedHosting.domains?.length || 0})
                      </h6>
                      {selectedHosting.domains && selectedHosting.domains.length > 0 ? (
                        <div className="d-flex flex-wrap gap-2 mt-1">
                          {selectedHosting.domains.map((dom) => (
                            <span
                              key={dom.id}
                              className="badge bg-white text-dark border px-2.5 py-1.5 fs-2 rounded-3 d-flex align-items-center gap-1.5"
                            >
                              <FaGlobe className="text-primary fs-1" />
                              {dom.domain_name}
                              {dom.project && (
                                <small className="text-muted">({dom.project.name})</small>
                              )}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted fs-2 mb-0">No domains currently mapped to this server.</p>
                      )}
                    </div>
                  </div>

                  {/* Notes */}
                  {selectedHosting.notes && (
                    <div className="col-12">
                      <div className="card bg-light border-0 rounded-3 p-3">
                        <h6 className="fw-bold text-dark fs-2 mb-1.5">Server Notes</h6>
                        <p className="text-dark fs-2 mb-0 whitespace-pre-line">
                          {selectedHosting.notes}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer bg-light py-2.5 px-4 border-top d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-3.5 btn-sm"
                  onClick={() => setSelectedHosting(null)}
                >
                  Close
                </button>
                {canManage && (
                  <button
                    type="button"
                    className="btn btn-primary rounded-pill px-3.5 btn-sm"
                    onClick={() => {
                      const h = selectedHosting;
                      setSelectedHosting(null);
                      handleOpenEditModal(h);
                    }}
                  >
                    <FaEdit className="me-1" /> Edit Server
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default HostingDetails;
