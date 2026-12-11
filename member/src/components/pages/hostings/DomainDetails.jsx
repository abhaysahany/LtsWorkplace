import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import {
  getAllDomains,
  getAllHostings,
  getAllProjects,
  createDomain,
  updateDomain,
  deleteDomain,
  getStaffProfile,
} from "../../../services/AuthServices";
import { getStaffData, dateTemplate } from "../../../config";
import {
  FaGlobe,
  FaServer,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrashAlt,
  FaExternalLinkAlt,
  FaCopy,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaCalendarAlt,
  FaSync,
  FaFolder,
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

const DomainDetails = () => {
  const [currentStaff, setCurrentStaff] = useState(() => {
    const raw = getStaffData();
    return raw?.data || raw || {};
  });

  const [canManage, setCanManage] = useState(() => {
    const raw = getStaffData();
    const obj = raw?.data || raw || {};
    return checkHostingManagePower(obj);
  });

  const [domains, setDomains] = useState([]);
  const [hostings, setHostings] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [registrarFilter, setRegistrarFilter] = useState("all");
  const [hostingFilter, setHostingFilter] = useState("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form State
  const initialFormState = {
    domain_name: "",
    hosting_id: "",
    project_id: "",
    registrar: "",
    buy_date: "",
    expiry_date: "",
    auto_renew: false,
    dns_provider: "",
    status: "Active",
    notes: "",
  };
  const [formData, setFormData] = useState(initialFormState);

  // Quick View Detail Modal
  const [selectedDomain, setSelectedDomain] = useState(null);

  const fetchData = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);
      const [domRes, hostRes, projRes] = await Promise.all([
        getAllDomains(),
        getAllHostings(),
        getAllProjects(),
      ]);

      if (domRes.data && domRes.data.data) {
        setDomains(domRes.data.data);
      }
      if (hostRes.data && hostRes.data.data) {
        setHostings(hostRes.data.data);
      }
      if (projRes.data && projRes.data.data) {
        setProjects(projRes.data.data);
      }
    } catch (err) {
      console.error("Error fetching domain data:", err);
      toast.error("Failed to load domain portfolio");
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
    fetchData(true);
    refreshProfilePermissions();
  }, []);

  // Filtered Domains
  const filteredDomains = useMemo(() => {
    return domains.filter((d) => {
      const hostingName = d.hosting?.name || "";
      const projectName = d.project?.name || "";

      const matchesSearch =
        ((d.domain_name || d.name || "").toLowerCase().includes(searchTerm.toLowerCase())) ||
        (d.registrar || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        hostingName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        projectName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        d.status?.toLowerCase() === statusFilter.toLowerCase();

      const matchesRegistrar =
        registrarFilter === "all" ||
        d.registrar?.toLowerCase() === registrarFilter.toLowerCase();

      const matchesHosting =
        hostingFilter === "all" ||
        String(d.hosting_id) === String(hostingFilter);

      return matchesSearch && matchesStatus && matchesRegistrar && matchesHosting;
    });
  }, [domains, searchTerm, statusFilter, registrarFilter, hostingFilter]);

  // Unique Registrars List
  const uniqueRegistrars = useMemo(() => {
    const list = domains.map((d) => d.registrar).filter(Boolean);
    return Array.from(new Set(list));
  }, [domains]);

  // Metrics
  const metrics = useMemo(() => {
    const total = domains.length;
    let active = 0;
    let expiringSoon = 0;
    let expired = 0;
    const now = new Date();

    domains.forEach((d) => {
      if (d.status === "Active") active++;
      if (d.expiry_date) {
        const exp = new Date(d.expiry_date);
        const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
        if (diffDays < 0) {
          expired++;
        } else if (diffDays <= 30) {
          expiringSoon++;
        }
      }
    });

    return { total, active, expiringSoon, expired };
  }, [domains]);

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
      toast.error("You do not have permission to add domains. Contact Admin.");
      return;
    }
    setFormData(initialFormState);
    setIsEditing(false);
    setCurrentId(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (domain) => {
    if (!canManage) {
      toast.error("You do not have permission to edit domains. Contact Admin.");
      return;
    }
    setFormData({
      domain_name: domain.domain_name || domain.name || "",
      hosting_id: domain.hosting_id || "",
      project_id: domain.project_id || "",
      registrar: domain.registrar || "",
      buy_date: domain.buy_date ? domain.buy_date.substring(0, 10) : "",
      expiry_date: domain.expiry_date ? domain.expiry_date.substring(0, 10) : "",
      auto_renew: Boolean(domain.auto_renew),
      dns_provider: domain.dns_provider || "",
      status: domain.status || "Active",
      notes: domain.notes || "",
    });
    setIsEditing(true);
    setCurrentId(domain.id);
    setIsModalOpen(true);
  };

  // Submit Add / Edit
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    const domainNameValue = (formData.domain_name || "").trim();
    if (!domainNameValue) {
      toast.error("Domain Name is required");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        name: domainNameValue,
        domain_name: domainNameValue,
      };

      if (isEditing) {
        const res = await updateDomain(payload, currentId);
        if (res.status === 200 || res.status === 201 || res.data?.status === 200 || res.data?.status === 201) {
          setIsModalOpen(false);
          toast.success(res.data?.message || "Domain record updated successfully");
          if (res.data?.data) {
            setDomains((prev) =>
              prev.map((item) => (item.id === currentId ? { ...item, ...res.data.data } : item))
            );
          }
        } else {
          toast.error(res.data?.message || "Failed to update domain record");
        }
      } else {
        const res = await createDomain(payload);
        if (res.status === 200 || res.status === 201 || res.data?.status === 200 || res.data?.status === 201) {
          setIsModalOpen(false);
          toast.success(res.data?.message || "Domain registered successfully");
          if (res.data?.data) {
            setDomains((prev) => [res.data.data, ...prev]);
          }
        } else {
          toast.error(res.data?.message || "Failed to register domain");
        }
      }
    } catch (err) {
      console.error("Error saving domain:", err);
      const errMsg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(", ")
          : "Failed to save domain");
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Action
  const handleDelete = (domain) => {
    if (!canManage) {
      toast.error("You do not have permission to delete domains.");
      return;
    }
    const domainLabel = domain.domain_name || domain.name || "this domain";
    confirmDialog({
      message: `Are you sure you want to permanently delete domain "${domainLabel}"?`,
      header: "Confirm Domain Deletion",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          const res = await deleteDomain(domain.id);
          if (res.status === 200 || res.status === 201 || res.data?.status === 200 || res.data?.status === 201) {
            toast.success(res.data?.message || "Domain deleted successfully");
            fetchData(false);
          } else {
            toast.error(res.data?.message || "Failed to delete domain");
          }
        } catch (err) {
          console.error("Error deleting domain:", err);
          toast.error("Failed to delete domain");
        }
      },
    });
  };

  // Expiry badge helper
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
          {/* Member Header */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #022c22 0%, #064e3b 50%, #047857 100%)",
              color: "#fff",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12 col-md-7">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3 d-flex align-items-center justify-content-center"
                    style={{
                      background: "rgba(16, 185, 129, 0.2)",
                      border: "1px solid rgba(16, 185, 129, 0.4)",
                      width: "56px",
                      height: "56px",
                    }}
                  >
                    <FaGlobe className="text-white fs-4" />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Domain Management</h4>
                      <span className="badge bg-success px-2.5 py-1 fs-1 rounded-pill">
                        {canManage ? "Manage Mode" : "View-Only"}
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      View and manage registered domain records, mapped servers & project attachments
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-5 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/project/hosting-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1.5 rounded-pill px-3"
                  >
                    <FaServer /> Hosting Servers
                  </Link>
                  {canManage && (
                    <button
                      onClick={handleOpenCreateModal}
                      className="btn btn-sm btn-light d-flex align-items-center gap-1.5 rounded-pill px-3.5 fw-bold text-success shadow-sm"
                    >
                      <FaPlus className="fs-2 text-success" /> Add Domain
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
                      TOTAL DOMAINS
                    </span>
                    <h3 className="fw-bold mb-0 text-dark">{metrics.total}</h3>
                    <small className="text-muted fs-1">Portfolio count</small>
                  </div>
                  <div
                    className="rounded-3 p-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center"
                    style={{ width: "48px", height: "48px" }}
                  >
                    <FaGlobe className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                <div className="card-body p-3.5 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fw-semibold fs-2 d-block mb-1">
                      ACTIVE DOMAINS
                    </span>
                    <h3 className="fw-bold mb-0 text-success">{metrics.active}</h3>
                    <small className="text-success fs-1">Resolving online</small>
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
                      EXPIRED / DUE
                    </span>
                    <h3 className="fw-bold mb-0 text-danger">{metrics.expired}</h3>
                    <small className="text-danger fs-1">Overdue</small>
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
                      placeholder="Search domains, registrar, hosting, project..."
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
                      <option value="Pending Transfer">Pending Transfer</option>
                    </select>

                    {/* Hosting Filter */}
                    {hostings.length > 0 && (
                      <select
                        className="form-select form-select-sm rounded-pill w-auto bg-light border-0 fs-2 px-3 py-2"
                        value={hostingFilter}
                        onChange={(e) => setHostingFilter(e.target.value)}
                      >
                        <option value="all">All Hostings</option>
                        {hostings.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name}
                          </option>
                        ))}
                      </select>
                    )}

                    {/* Registrar Filter */}
                    {uniqueRegistrars.length > 0 && (
                      <select
                        className="form-select form-select-sm rounded-pill w-auto bg-light border-0 fs-2 px-3 py-2"
                        value={registrarFilter}
                        onChange={(e) => setRegistrarFilter(e.target.value)}
                      >
                        <option value="all">All Registrars</option>
                        {uniqueRegistrars.map((reg) => (
                          <option key={reg} value={reg}>
                            {reg}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      onClick={fetchData}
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
                  <div className="spinner-border text-success" role="status"></div>
                  <p className="text-muted mt-2 fs-2">Loading domain portfolio...</p>
                </div>
              ) : filteredDomains.length === 0 ? (
                <div className="text-center py-5">
                  <div
                    className="rounded-circle bg-light d-inline-flex p-4 mb-3 text-muted"
                    style={{ fontSize: "32px" }}
                  >
                    <FaGlobe />
                  </div>
                  <h5 className="fw-bold text-dark">No Domains Found</h5>
                  <p className="text-muted fs-2 mb-3">
                    {searchTerm || statusFilter !== "all" || registrarFilter !== "all"
                      ? "No records match your active search filters."
                      : "No domains are currently registered or mapped."}
                  </p>
                  {canManage && (
                    <button
                      onClick={handleOpenCreateModal}
                      className="btn btn-success rounded-pill px-4 btn-sm"
                    >
                      <FaPlus className="me-1" /> Add New Domain
                    </button>
                  )}
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr className="text-secondary fs-2 text-uppercase fw-semibold">
                        <th className="ps-4">Domain Name</th>
                        <th>Associated Hosting</th>
                        <th>Domain Project Name</th>
                        <th>Registrar</th>
                        <th>Buy Date</th>
                        <th>Expiry Date</th>
                        <th>Auto-Renew</th>
                        <th>Status</th>
                        <th className="text-end pe-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDomains.map((d) => (
                        <tr key={d.id}>
                          {/* Domain Name */}
                          <td className="ps-4">
                            <div className="d-flex align-items-center gap-2.5">
                              <div
                                className="rounded-3 p-2 d-flex align-items-center justify-content-center bg-success-subtle text-success fw-bold"
                                style={{ width: "36px", height: "36px", fontSize: "14px" }}
                              >
                                <FaGlobe />
                              </div>
                              <div>
                                <div className="d-flex align-items-center gap-1.5">
                                  <span
                                    className="fw-bold text-dark fs-3 cursor-pointer"
                                    onClick={() => setSelectedDomain(d)}
                                    style={{ cursor: "pointer" }}
                                  >
                                    {d.domain_name || d.name}
                                  </span>
                                  {(d.domain_name || d.name) && (
                                    <a
                                      href={
                                        (d.domain_name || d.name).startsWith("http")
                                          ? (d.domain_name || d.name)
                                          : `https://${d.domain_name || d.name}`
                                      }
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-muted hover-primary"
                                      title="Open website"
                                    >
                                      <FaExternalLinkAlt style={{ fontSize: "10px" }} />
                                    </a>
                                  )}
                                  <button
                                    onClick={() => copyToClipboard(d.domain_name || d.name, "Domain")}
                                    className="btn btn-link p-0 text-muted"
                                    title="Copy domain name"
                                  >
                                    <FaCopy style={{ fontSize: "10px" }} />
                                  </button>
                                </div>
                                {d.dns_provider && (
                                  <small className="text-muted fs-1 font-monospace">
                                    DNS: {d.dns_provider}
                                  </small>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Associated Hosting */}
                          <td>
                            {d.hosting ? (
                              <div className="d-flex align-items-center gap-1.5">
                                <FaServer className="text-primary fs-1" />
                                <div>
                                  <span className="fw-semibold text-dark fs-2 d-block">
                                    {d.hosting.name}
                                  </span>
                                  <small className="text-muted fs-1">
                                    {d.hosting.provider || "Hosting"} ({d.hosting.login_type})
                                  </small>
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">— Not linked —</span>
                            )}
                          </td>

                          {/* Project Name */}
                          <td>
                            {d.project ? (
                              <div className="d-flex align-items-center gap-1.5">
                                <FaFolder className="text-warning fs-1" />
                                <span className="fw-semibold text-dark fs-2">
                                  {d.project.name}
                                </span>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">—</span>
                            )}
                          </td>

                          {/* Registrar */}
                          <td>
                            <span className="fw-semibold text-dark fs-2">
                              {d.registrar || "—"}
                            </span>
                          </td>

                          {/* Buy Date */}
                          <td>
                            <span className="fs-2 text-muted">
                              {d.buy_date ? dateTemplate(d.buy_date) : "—"}
                            </span>
                          </td>

                          {/* Expiry Date */}
                          <td>
                            <div>
                              <span className="fs-2 fw-medium text-dark d-block">
                                {d.expiry_date ? dateTemplate(d.expiry_date) : "—"}
                              </span>
                              {getExpiryBadge(d.expiry_date)}
                            </div>
                          </td>

                          {/* Auto-Renew */}
                          <td>
                            {d.auto_renew ? (
                              <span className="badge bg-info-subtle text-info border border-info-subtle rounded-pill px-2.5 py-1 fs-1">
                                Enabled
                              </span>
                            ) : (
                              <span className="badge bg-light text-muted border rounded-pill px-2 py-0.5 fs-1">
                                Manual
                              </span>
                            )}
                          </td>

                          {/* Status */}
                          <td>
                            <span
                              className={`badge rounded-pill px-2.5 py-1 fs-1 ${
                                d.status === "Active"
                                  ? "bg-success-subtle text-success border border-success-subtle"
                                  : d.status === "Expiring Soon"
                                  ? "bg-warning-subtle text-warning border border-warning-subtle"
                                  : "bg-danger-subtle text-danger border border-danger-subtle"
                              }`}
                            >
                              {d.status || "Active"}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="text-end pe-4">
                            <div className="d-flex align-items-center justify-content-end gap-1">
                              <button
                                onClick={() => setSelectedDomain(d)}
                                className="btn btn-sm btn-light text-secondary rounded-circle p-2"
                                title="View Details"
                              >
                                <FaInfoCircle />
                              </button>
                              {canManage && (
                                <>
                                  <button
                                    onClick={() => handleOpenEditModal(d)}
                                    className="btn btn-sm btn-light text-primary rounded-circle p-2"
                                    title="Edit Domain"
                                  >
                                    <FaEdit />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(d)}
                                    className="btn btn-sm btn-light text-danger rounded-circle p-2"
                                    title="Delete Domain"
                                  >
                                    <FaTrashAlt />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Domain Modal */}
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
                  background: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
                }}
              >
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 p-2 bg-white text-success d-flex align-items-center justify-content-center"
                    style={{ width: "36px", height: "36px" }}
                  >
                    <FaGlobe />
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold text-white mb-0">
                      {isEditing ? "Edit Domain Record" : "Register New Domain"}
                    </h5>
                    <small className="text-light opacity-75 fs-1">
                      {isEditing
                        ? "Update domain registrar, associated hosting, and renewal dates"
                        : "Add domain to portfolio and link with hosting server & project"}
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
                    {/* Domain Name */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Domain Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        className="form-control bg-light border"
                        placeholder="e.g. myproject.com, app.example.org"
                        value={formData.domain_name}
                        onChange={(e) => setFormData({ ...formData, domain_name: e.target.value })}
                      />
                    </div>

                    {/* Registrar */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Domain Registrar
                      </label>
                      <input
                        type="text"
                        className="form-control bg-light border"
                        placeholder="e.g. GoDaddy, Namecheap, Cloudflare"
                        value={formData.registrar}
                        onChange={(e) => setFormData({ ...formData, registrar: e.target.value })}
                        list="registrarList"
                      />
                      <datalist id="registrarList">
                        <option value="GoDaddy" />
                        <option value="Namecheap" />
                        <option value="Cloudflare" />
                        <option value="BigRock" />
                        <option value="Google Domains / Squarespace" />
                        <option value="Hostinger" />
                        <option value="Porkbun" />
                      </datalist>
                    </div>

                    {/* Associated Hosting */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Associated Hosting Server
                      </label>
                      <select
                        className="form-select bg-light border"
                        value={formData.hosting_id}
                        onChange={(e) => setFormData({ ...formData, hosting_id: e.target.value })}
                      >
                        <option value="">-- No Hosting Server Linked --</option>
                        {hostings.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} ({h.provider || "Hosting"} • {h.login_type})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Associated Project */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Domain Project Name
                      </label>
                      <select
                        className="form-select bg-light border"
                        value={formData.project_id}
                        onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                      >
                        <option value="">-- No Project Linked --</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.project_type || "Project"})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Buy Date */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Domain Buy Date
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
                        Domain Expiry Date
                      </label>
                      <input
                        type="date"
                        className="form-control bg-light border"
                        value={formData.expiry_date}
                        onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                      />
                    </div>

                    {/* Status */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Domain Status
                      </label>
                      <select
                        className="form-select bg-light border"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="Active">Active</option>
                        <option value="Expiring Soon">Expiring Soon</option>
                        <option value="Expired">Expired</option>
                        <option value="Pending Transfer">Pending Transfer</option>
                      </select>
                    </div>

                    {/* Auto-renew Switch */}
                    <div className="col-12 col-md-6 d-flex align-items-center">
                      <div className="form-check form-switch pt-3">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          id="autoRenewSwitch"
                          checked={formData.auto_renew}
                          onChange={(e) => setFormData({ ...formData, auto_renew: e.target.checked })}
                          style={{ cursor: "pointer", width: "2.5rem", height: "1.25rem" }}
                        />
                        <label
                          className="form-check-label fw-bold text-dark mb-0 ms-2"
                          htmlFor="autoRenewSwitch"
                          style={{ cursor: "pointer" }}
                        >
                          Auto-Renewal Enabled
                        </label>
                      </div>
                    </div>

                    {/* DNS / Nameservers */}
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        DNS Provider / Nameservers
                      </label>
                      <input
                        type="text"
                        className="form-control bg-light border"
                        placeholder="e.g. Cloudflare (ns1.cloudflare.com, ns2.cloudflare.com)"
                        value={formData.dns_provider}
                        onChange={(e) => setFormData({ ...formData, dns_provider: e.target.value })}
                      />
                    </div>

                    {/* Notes */}
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Notes
                      </label>
                      <textarea
                        className="form-control bg-light border"
                        rows="3"
                        placeholder="Add domain purchase notes, auth code / EPP details, SSL info..."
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
                    className="btn btn-success rounded-pill px-4 shadow-sm"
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
                        {isEditing ? "Update Domain" : "Register Domain"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Domain 360 Dossier Modal */}
      {selectedDomain && (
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
                  background: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
                }}
              >
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 p-2 bg-white text-success d-flex align-items-center justify-content-center"
                    style={{ width: "38px", height: "38px" }}
                  >
                    <FaGlobe />
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold text-white mb-0">
                      {selectedDomain.domain_name || selectedDomain.name}
                    </h5>
                    <span className="badge bg-light text-dark border fs-1 rounded-pill mt-0.5">
                      {selectedDomain.registrar || "Registrar"} • {selectedDomain.status}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedDomain(null)}
                ></button>
              </div>

              <div className="modal-body p-4">
                <div className="row g-3">
                  {/* Left Column */}
                  <div className="col-12 col-md-6">
                    <div className="card bg-light border-0 rounded-3 p-3">
                      <h6 className="fw-bold text-dark fs-2 mb-3 d-flex align-items-center gap-1.5">
                        <FaGlobe className="text-success" /> Domain Properties
                      </h6>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Domain Name</small>
                        <div className="d-flex align-items-center justify-content-between">
                          <span className="fw-semibold text-dark fs-2">
                            {selectedDomain.domain_name || selectedDomain.name}
                          </span>
                          <div className="d-flex gap-1">
                            <a
                              href={(selectedDomain.domain_name || selectedDomain.name || "").startsWith("http") ? (selectedDomain.domain_name || selectedDomain.name) : `https://${selectedDomain.domain_name || selectedDomain.name}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-sm btn-light p-1"
                              title="Visit"
                            >
                              <FaExternalLinkAlt />
                            </a>
                            <button
                              onClick={() => copyToClipboard(selectedDomain.domain_name || selectedDomain.name, "Domain")}
                              className="btn btn-sm btn-light p-1"
                              title="Copy"
                            >
                              <FaCopy />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Registrar</small>
                        <span className="fw-semibold text-dark fs-2">
                          {selectedDomain.registrar || "—"}
                        </span>
                      </div>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">DNS Provider / Nameservers</small>
                        <span className="fw-semibold text-dark font-monospace fs-2">
                          {selectedDomain.dns_provider || "—"}
                        </span>
                      </div>

                      <div>
                        <small className="text-muted d-block fs-1">Auto Renewal</small>
                        <span className="badge bg-info-subtle text-info border border-info-subtle rounded-pill px-2.5 py-1 fs-1">
                          {selectedDomain.auto_renew ? "Enabled" : "Manual Renewal"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="col-12 col-md-6">
                    <div className="card bg-light border-0 rounded-3 p-3">
                      <h6 className="fw-bold text-dark fs-2 mb-3 d-flex align-items-center gap-1.5">
                        <FaCalendarAlt className="text-success" /> Lifecycle & Associations
                      </h6>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Buy Date</small>
                        <span className="fw-semibold text-dark fs-2">
                          {selectedDomain.buy_date ? dateTemplate(selectedDomain.buy_date) : "—"}
                        </span>
                      </div>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Expiry Date</small>
                        <div className="d-flex align-items-center gap-2">
                          <span className="fw-semibold text-dark fs-2">
                            {selectedDomain.expiry_date ? dateTemplate(selectedDomain.expiry_date) : "—"}
                          </span>
                          {getExpiryBadge(selectedDomain.expiry_date)}
                        </div>
                      </div>

                      <div className="mb-2.5">
                        <small className="text-muted d-block fs-1">Associated Hosting</small>
                        {selectedDomain.hosting ? (
                          <span className="fw-semibold text-dark fs-2 d-flex align-items-center gap-1">
                            <FaServer className="text-primary fs-1" />
                            {selectedDomain.hosting.name} ({selectedDomain.hosting.provider || "Hosting"})
                          </span>
                        ) : (
                          <span className="text-muted fs-2">— Not mapped —</span>
                        )}
                      </div>

                      <div>
                        <small className="text-muted d-block fs-1">Domain Project Name</small>
                        {selectedDomain.project ? (
                          <span className="fw-semibold text-dark fs-2 d-flex align-items-center gap-1">
                            <FaFolder className="text-warning fs-1" />
                            {selectedDomain.project.name}
                          </span>
                        ) : (
                          <span className="text-muted fs-2">— Not mapped —</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  {selectedDomain.notes && (
                    <div className="col-12">
                      <div className="card bg-light border-0 rounded-3 p-3">
                        <h6 className="fw-bold text-dark fs-2 mb-1.5">Domain Notes</h6>
                        <p className="text-dark fs-2 mb-0 whitespace-pre-line">
                          {selectedDomain.notes}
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
                  onClick={() => setSelectedDomain(null)}
                >
                  Close
                </button>
                {canManage && (
                  <button
                    type="button"
                    className="btn btn-success rounded-pill px-3.5 btn-sm"
                    onClick={() => {
                      const d = selectedDomain;
                      setSelectedDomain(null);
                      handleOpenEditModal(d);
                    }}
                  >
                    <FaEdit className="me-1" /> Edit Domain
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

export default DomainDetails;
