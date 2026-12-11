import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import {
  FaRegEdit,
  FaKey,
  FaSearch,
  FaCopy,
  FaCheck,
  FaEye,
  FaEyeSlash,
  FaServer,
  FaCreditCard,
  FaWallet,
  FaEnvelope,
  FaThLarge,
  FaList,
  FaSyncAlt,
  FaFilter,
  FaShieldAlt,
  FaExternalLinkAlt,
  FaLock,
  FaFileExport,
  FaLayerGroup,
} from "react-icons/fa";
import toast from "react-hot-toast";
import { getAllCredentials } from "../../../services/AuthServices";

const ProjectCredetails = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loginTypeFilter, setLoginTypeFilter] = useState("All");
  const [gatewayFilter, setGatewayFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'
  
  // Password visibility map (key: `${rowId}_${field}`)
  const [visiblePasswords, setVisiblePasswords] = useState({});
  // Copied state tracker (key: string)
  const [copiedKey, setCopiedKey] = useState(null);
  
  // Quick View Modal
  const [dossierItem, setDossierItem] = useState(null);
  const [showDossierModal, setShowDossierModal] = useState(false);

  const fetchCredentials = async () => {
    try {
      setLoading(true);
      const response = await getAllCredentials();
      if (response?.data?.creads) {
        setProjects(response.data.creads);
      } else if (Array.isArray(response.data)) {
        setProjects(response.data);
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load project credentials");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCredentials();
  }, []);

  const togglePasswordVisibility = (id, field) => {
    const key = `${id}_${field}`;
    setVisiblePasswords((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const copyToClipboard = (text, keyName, label = "Value") => {
    if (!text || text === "-") {
      toast.error("No data to copy");
      return;
    }
    navigator.clipboard.writeText(text);
    setCopiedKey(keyName);
    toast.success(`${label} copied to clipboard!`);
    setTimeout(() => {
      setCopiedKey(null);
    }, 2000);
  };

  const copyAllBundle = (item) => {
    const pName = item.project?.name || "Project";
    const bundle = `=== ${pName.toUpperCase()} CREDENTIALS ===
Project: ${pName}
Login Type: ${item.login_type || "N/A"}
Email: ${item.email || "N/A"}
Email Password: ${item.email_password || "N/A"}
Hosting: ${item.hosting || "N/A"}
Hosting Password: ${item.hosting_password || "N/A"}
Gateway: ${item.gateway || "N/A"}
Gateway Email: ${item.gateway_email || "N/A"}
Gateway Password: ${item.gateway_password || "N/A"}
Wallet Address: ${item.wallet_address || "N/A"}
======================================`;
    navigator.clipboard.writeText(bundle);
    toast.success(`Full credentials dossier for ${pName} copied!`);
  };

  // Export CSV
  const exportCSV = () => {
    if (!filteredProjects.length) {
      toast.error("No records to export");
      return;
    }
    const headers = [
      "ID",
      "Project Name",
      "Login Type",
      "Email",
      "Email Password",
      "Hosting",
      "Hosting Password",
      "Gateway",
      "Gateway Email",
      "Gateway Password",
      "Wallet Address",
    ];
    const rows = filteredProjects.map((p) => [
      p.id,
      `"${(p.project?.name || "").replace(/"/g, '""')}"`,
      `"${(p.login_type || "").replace(/"/g, '""')}"`,
      `"${(p.email || "").replace(/"/g, '""')}"`,
      `"${(p.email_password || "").replace(/"/g, '""')}"`,
      `"${(p.hosting || "").replace(/"/g, '""')}"`,
      `"${(p.hosting_password || "").replace(/"/g, '""')}"`,
      `"${(p.gateway || "").replace(/"/g, '""')}"`,
      `"${(p.gateway_email || "").replace(/"/g, '""')}"`,
      `"${(p.gateway_password || "").replace(/"/g, '""')}"`,
      `"${(p.wallet_address || "").replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ERP_Project_Credentials_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Credentials CSV exported successfully!");
  };

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return projects.filter((item) => {
      const q = searchTerm.toLowerCase().trim();
      const matchSearch =
        !q ||
        (item.project?.name && item.project.name.toLowerCase().includes(q)) ||
        (item.email && item.email.toLowerCase().includes(q)) ||
        (item.hosting && item.hosting.toLowerCase().includes(q)) ||
        (item.gateway && item.gateway.toLowerCase().includes(q)) ||
        (item.wallet_address && item.wallet_address.toLowerCase().includes(q));

      const matchLoginType =
        loginTypeFilter === "All" || item.login_type === loginTypeFilter;

      const matchGateway =
        gatewayFilter === "All" ||
        (item.gateway &&
          item.gateway.toLowerCase() === gatewayFilter.toLowerCase());

      return matchSearch && matchLoginType && matchGateway;
    });
  }, [projects, searchTerm, loginTypeFilter, gatewayFilter]);

  // Unique Gateways list for filter
  const uniqueGateways = useMemo(() => {
    const set = new Set();
    projects.forEach((p) => {
      if (p.gateway) set.add(p.gateway);
    });
    return Array.from(set);
  }, [projects]);

  // Unique Login Types list for filter
  const uniqueLoginTypes = useMemo(() => {
    const defaultTypes = ["Direct Login", "2FA Login", "Google Login", "By Email", "By Password"];
    const foundTypes = projects.map((p) => p.login_type).filter(Boolean);
    return Array.from(new Set([...defaultTypes, ...foundTypes]));
  }, [projects]);

  // KPI Metrics
  const metrics = useMemo(() => {
    const total = projects.length;
    const withEmail = projects.filter((p) => p.email).length;
    const withHosting = projects.filter((p) => p.hosting).length;
    const withGateway = projects.filter((p) => p.gateway).length;
    const withWallet = projects.filter((p) => p.wallet_address).length;
    return { total, withEmail, withHosting, withGateway, withWallet };
  }, [projects]);

  // Render masked or visible password with toggle & copy
  const renderSecureField = (rowData, fieldKey, label) => {
    const val = rowData[fieldKey];
    if (!val || val === "-") {
      return <span className="text-muted fs-2 fst-italic">Not Set</span>;
    }
    const isVisible = visiblePasswords[`${rowData.id}_${fieldKey}`];
    const copyId = `${rowData.id}_${fieldKey}`;
    const isCopied = copiedKey === copyId;

    return (
      <div className="d-inline-flex align-items-center bg-light border rounded px-2 py-1 gap-1" style={{ maxWidth: "100%" }}>
        <span
          className="font-monospace fs-2 text-dark text-truncate"
          style={{ maxWidth: "120px", letterSpacing: isVisible ? "0.5px" : "2px" }}
          title={isVisible ? val : "Hidden password"}
        >
          {isVisible ? val : "••••••••"}
        </span>
        <button
          type="button"
          className="btn btn-sm btn-link p-0 text-muted ms-1"
          onClick={() => togglePasswordVisibility(rowData.id, fieldKey)}
          title={isVisible ? "Hide" : "Show"}
        >
          {isVisible ? <FaEyeSlash size={13} /> : <FaEye size={13} />}
        </button>
        <button
          type="button"
          className="btn btn-sm btn-link p-0 text-primary ms-1"
          onClick={() => copyToClipboard(val, copyId, label)}
          title="Copy"
        >
          {isCopied ? <FaCheck size={12} className="text-success" /> : <FaCopy size={12} />}
        </button>
      </div>
    );
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* ERP Top Header Banner */}
          <div className="card shadow-sm border-0 mb-4 overflow-hidden" style={{ background: "linear-gradient(135deg, #0d6efd 0%, #004085 100%)" }}>
            <div className="card-body p-4 text-white">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center bg-white bg-opacity-20 rounded-3 p-3 shadow-sm"
                    style={{ backdropFilter: "blur(10px)", width: "54px", height: "54px" }}
                  >
                    <FaKey size={26} className="text-white" />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h3 className="text-white mb-0 fw-bold">Project Credentials Vault</h3>
                      <span className="badge bg-white bg-opacity-25 text-white fw-semibold rounded-pill px-3 py-1 fs-2">
                        ERP Security Layer
                      </span>
                    </div>
                    <p className="text-white text-opacity-75 mb-0 fs-3 mt-1">
                      Centralized encrypted authentication matrix, web server profiles, payment gateways & wallet configurations.
                    </p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <button
                    onClick={exportCSV}
                    className="btn btn-light btn-sm fw-semibold shadow-sm d-flex align-items-center gap-2"
                  >
                    <FaFileExport /> Export CSV
                  </button>
                  <button
                    onClick={fetchCredentials}
                    className="btn btn-outline-light btn-sm fw-semibold d-flex align-items-center gap-2"
                  >
                    <FaSyncAlt className={loading ? "fa-spin" : ""} /> Refresh
                  </button>
                  <Link
                    to="/project/projects-details"
                    className="btn btn-warning btn-sm fw-semibold text-dark shadow-sm d-flex align-items-center gap-2"
                  >
                    <FaExternalLinkAlt /> Project Directory
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* ERP KPI Metric Stats Row */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-3 h-100 border-start border-4 border-primary">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted fs-2 text-uppercase fw-semibold tracking-wider">Total Vaults</span>
                      <h4 className="fw-bold mb-0 text-dark mt-1">{metrics.total}</h4>
                      <span className="fs-1 text-primary fw-medium">Active Project Profiles</span>
                    </div>
                    <div className="p-3 bg-primary-subtle text-primary rounded-circle">
                      <FaShieldAlt size={22} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-3 h-100 border-start border-4 border-info">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted fs-2 text-uppercase fw-semibold tracking-wider">Server / Hosting</span>
                      <h4 className="fw-bold mb-0 text-dark mt-1">{metrics.withHosting}</h4>
                      <span className="fs-1 text-info fw-medium">Configured Endpoints</span>
                    </div>
                    <div className="p-3 bg-info-subtle text-info rounded-circle">
                      <FaServer size={22} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-3 h-100 border-start border-4 border-success">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted fs-2 text-uppercase fw-semibold tracking-wider">Gateways Active</span>
                      <h4 className="fw-bold mb-0 text-dark mt-1">{metrics.withGateway}</h4>
                      <span className="fs-1 text-success fw-medium">Payment Pipelines</span>
                    </div>
                    <div className="p-3 bg-success-subtle text-success rounded-circle">
                      <FaCreditCard size={22} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-3 h-100 border-start border-4 border-warning">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted fs-2 text-uppercase fw-semibold tracking-wider">Crypto Wallets</span>
                      <h4 className="fw-bold mb-0 text-dark mt-1">{metrics.withWallet}</h4>
                      <span className="fs-1 text-warning fw-medium">Web3 Vaults Linked</span>
                    </div>
                    <div className="p-3 bg-warning-subtle text-warning rounded-circle">
                      <FaWallet size={22} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ERP Filter & Search Bar */}
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-body p-3">
              <div className="row g-3 align-items-center">
                <div className="col-12 col-md-5">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 ps-0"
                      placeholder="Search by project, email, hosting, gateway, wallet..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button
                        className="btn btn-light border"
                        type="button"
                        onClick={() => setSearchTerm("")}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                <div className="col-6 col-md-3">
                  <div className="d-flex align-items-center gap-2">
                    <FaFilter className="text-muted fs-2 d-none d-sm-block" />
                    <select
                      className="form-select form-select-sm bg-light"
                      value={loginTypeFilter}
                      onChange={(e) => setLoginTypeFilter(e.target.value)}
                    >
                      <option value="All">All Login Types</option>
                      {uniqueLoginTypes.map((type, idx) => (
                        <option key={idx} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-6 col-md-2">
                  <select
                    className="form-select form-select-sm bg-light"
                    value={gatewayFilter}
                    onChange={(e) => setGatewayFilter(e.target.value)}
                  >
                    <option value="All">All Gateways</option>
                    {uniqueGateways.map((g, idx) => (
                      <option key={idx} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12 col-md-2 d-flex justify-content-end align-items-center gap-2">
                  <div className="btn-group btn-group-sm p-1 bg-light rounded-pill border">
                    <button
                      className={`btn rounded-pill px-3 py-1 ${viewMode === "table" ? "btn-primary" : "btn-light text-muted"}`}
                      onClick={() => setViewMode("table")}
                      title="Table View"
                    >
                      <FaList size={13} />
                    </button>
                    <button
                      className={`btn rounded-pill px-3 py-1 ${viewMode === "grid" ? "btn-primary" : "btn-light text-muted"}`}
                      onClick={() => setViewMode("grid")}
                      title="Security Cards Grid"
                    >
                      <FaThLarge size={13} />
                    </button>
                  </div>
                  <span className="badge bg-primary-subtle text-primary fs-2 px-2 py-1 rounded">
                    {filteredProjects.length} Records
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content: Table View or Grid View */}
          {viewMode === "table" ? (
            <div className="card shadow-sm border-0">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <DataTable
                    value={filteredProjects}
                    loading={loading}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[10, 25, 50, 100]}
                    dataKey="id"
                    stripedRows
                    emptyMessage="No project credentials found matching criteria."
                    className="erp-custom-table"
                    tableStyle={{ minWidth: "85rem" }}
                  >
                    <Column
                      header="S.No"
                      style={{ width: "60px", textAlign: "center" }}
                      body={(rowData, { rowIndex }) => (
                        <span className="badge bg-light text-muted fw-bold border">
                          {rowIndex + 1}
                        </span>
                      )}
                    />

                    {/* Project Name Column */}
                    <Column
                      header="Project Profile"
                      style={{ minWidth: "200px" }}
                      body={(rowData) => (
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm"
                            style={{ width: "36px", height: "36px", fontSize: "14px", flexShrink: 0 }}
                          >
                            {(rowData.project?.name || "P").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="fw-bold text-dark fs-3">
                              {rowData.project?.name || "Unnamed Project"}
                            </div>
                            <div className="d-flex align-items-center gap-2 mt-1">
                              <span className="badge bg-secondary-subtle text-secondary fs-1 px-2 py-0 rounded">
                                ID: #{rowData.id}
                              </span>
                              {rowData.login_type && (
                                <span className="badge bg-info-subtle text-info fs-1 px-2 py-0 rounded">
                                  {rowData.login_type}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    />

                    {/* Email & Credentials Column */}
                    <Column
                      header="Auth / Email Account"
                      style={{ minWidth: "220px" }}
                      body={(rowData) => {
                        const copyEmailId = `${rowData.id}_email`;
                        const isCopied = copiedKey === copyEmailId;
                        return (
                          <div>
                            {rowData.email ? (
                              <div className="d-flex align-items-center gap-1 mb-1">
                                <FaEnvelope className="text-primary flex-shrink-0" size={12} />
                                <span className="fw-semibold text-dark fs-2 text-truncate" style={{ maxWidth: "160px" }}>
                                  {rowData.email}
                                </span>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-link p-0 text-muted"
                                  onClick={() => copyToClipboard(rowData.email, copyEmailId, "Email")}
                                  title="Copy Email"
                                >
                                  {isCopied ? <FaCheck size={12} className="text-success" /> : <FaCopy size={12} />}
                                </button>
                              </div>
                            ) : (
                              <span className="text-muted fs-2 fst-italic mb-1 d-block">No Email Configured</span>
                            )}
                            <div>
                              {renderSecureField(rowData, "email_password", "Email Password")}
                            </div>
                          </div>
                        );
                      }}
                    />

                    {/* Hosting & Server Column */}
                    <Column
                      header="Hosting & Server"
                      style={{ minWidth: "200px" }}
                      body={(rowData) => {
                        return (
                          <div>
                            {rowData.hosting ? (
                              <div className="d-flex align-items-center gap-1 mb-1">
                                <FaServer className="text-info flex-shrink-0" size={12} />
                                <span className="badge bg-info-subtle text-info fw-semibold fs-2">
                                  {rowData.hosting}
                                </span>
                              </div>
                            ) : (
                              <span className="text-muted fs-2 fst-italic mb-1 d-block">No Hosting Set</span>
                            )}
                            <div>
                              {renderSecureField(rowData, "hosting_password", "Hosting Password")}
                            </div>
                          </div>
                        );
                      }}
                    />

                    {/* Payment Gateway Column */}
                    <Column
                      header="Payment Gateway"
                      style={{ minWidth: "220px" }}
                      body={(rowData) => {
                        return (
                          <div>
                            {rowData.gateway ? (
                              <div className="d-flex align-items-center gap-2 mb-1">
                                <span className="badge bg-success-subtle text-success fw-bold fs-2">
                                  <FaCreditCard className="me-1" size={11} /> {rowData.gateway}
                                </span>
                                {rowData.gateway_email && (
                                  <span className="text-muted fs-1 text-truncate" style={{ maxWidth: "110px" }} title={rowData.gateway_email}>
                                    {rowData.gateway_email}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted fs-2 fst-italic mb-1 d-block">No Gateway Set</span>
                            )}
                            <div>
                              {renderSecureField(rowData, "gateway_password", "Gateway Password")}
                            </div>
                          </div>
                        );
                      }}
                    />

                    {/* Crypto & Wallet Address */}
                    <Column
                      header="Wallet / Digital Asset"
                      style={{ minWidth: "180px" }}
                      body={(rowData) => {
                        const val = rowData.wallet_address;
                        if (!val) {
                          return <span className="text-muted fs-2 fst-italic">No Wallet</span>;
                        }
                        const copyId = `${rowData.id}_wallet`;
                        const isCopied = copiedKey === copyId;
                        const truncated =
                          val.length > 14
                            ? `${val.substring(0, 6)}...${val.substring(val.length - 4)}`
                            : val;

                        return (
                          <div className="d-flex align-items-center gap-1 bg-light border rounded px-2 py-1" style={{ width: "fit-content" }}>
                            <FaWallet size={12} className="text-warning flex-shrink-0" />
                            <span className="font-monospace fs-2 text-dark" title={val}>
                              {truncated}
                            </span>
                            <button
                              type="button"
                              className="btn btn-sm btn-link p-0 text-primary ms-1"
                              onClick={() => copyToClipboard(val, copyId, "Wallet Address")}
                              title="Copy Full Address"
                            >
                              {isCopied ? <FaCheck size={12} className="text-success" /> : <FaCopy size={12} />}
                            </button>
                          </div>
                        );
                      }}
                    />

                    {/* ERP Actions Column */}
                    <Column
                      header="Actions"
                      style={{ minWidth: "150px", textAlign: "center" }}
                      body={(rowData) => (
                        <div className="d-flex align-items-center justify-content-center gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-info p-1 px-2 d-flex align-items-center gap-1"
                            onClick={() => {
                              setDossierItem(rowData);
                              setShowDossierModal(true);
                            }}
                            title="Quick Dossier Sheet"
                          >
                            <FaEye size={12} />
                            <span className="fs-1 fw-semibold">View</span>
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary p-1 px-2 d-flex align-items-center gap-1"
                            onClick={() => copyAllBundle(rowData)}
                            title="Copy Full Credentials Bundle"
                          >
                            <FaCopy size={12} />
                          </button>

                          <Link
                            to={`/staff/projects/edit-credentials/${rowData.id}`}
                            className="btn btn-sm btn-primary p-1 px-2 d-flex align-items-center gap-1 shadow-sm"
                            title="Edit Credentials"
                          >
                            <FaRegEdit size={12} />
                            <span className="fs-1 fw-semibold">Edit</span>
                          </Link>
                        </div>
                      )}
                    />
                  </DataTable>
                </div>
              </div>
            </div>
          ) : (
            /* ERP Security Cards Matrix Grid View */
            <div className="row g-3">
              {filteredProjects.length === 0 ? (
                <div className="col-12">
                  <div className="card border-0 shadow-sm p-5 text-center">
                    <FaShieldAlt size={48} className="text-muted mx-auto mb-3 opacity-50" />
                    <h5 className="text-dark">No Credentials Found</h5>
                    <p className="text-muted mb-0">Try changing your search query or filters.</p>
                  </div>
                </div>
              ) : (
                filteredProjects.map((item) => (
                  <div key={item.id} className="col-12 col-md-6 col-xl-4">
                    <div className="card border-0 shadow-sm rounded-3 h-100 hover-shadow transition-all">
                      {/* Card Header */}
                      <div className="card-header bg-white border-bottom p-3 d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="bg-primary text-white rounded-3 d-flex align-items-center justify-content-center fw-bold shadow-sm"
                            style={{ width: "36px", height: "36px" }}
                          >
                            {(item.project?.name || "P").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h5 className="mb-0 fw-bold text-dark fs-3 text-truncate" style={{ maxWidth: "180px" }}>
                              {item.project?.name || "Unnamed Project"}
                            </h5>
                            <span className="badge bg-light text-muted border fs-1">ID #{item.id}</span>
                          </div>
                        </div>

                        <div className="dropdown">
                          <button
                            className="btn btn-sm btn-light border rounded-circle p-1"
                            onClick={() => copyAllBundle(item)}
                            title="Copy Bundle"
                          >
                            <FaCopy size={13} className="text-muted" />
                          </button>
                        </div>
                      </div>

                      {/* Card Body with Partitioned ERP Security Modules */}
                      <div className="card-body p-3">
                        {/* Section 1: Authentication */}
                        <div className="mb-3 p-2 bg-light rounded-2 border">
                          <div className="d-flex align-items-center justify-content-between mb-1">
                            <span className="fs-1 text-uppercase fw-bold text-muted d-flex align-items-center gap-1">
                              <FaEnvelope className="text-primary" /> Auth Account
                            </span>
                            {item.login_type && (
                              <span className="badge bg-primary-subtle text-primary fs-1">{item.login_type}</span>
                            )}
                          </div>
                          <div className="fs-2 text-dark text-truncate fw-semibold mb-1">
                            {item.email || <span className="text-muted fst-italic">No Email</span>}
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <span className="fs-1 text-muted">Passcode:</span>
                            {renderSecureField(item, "email_password", "Email Password")}
                          </div>
                        </div>

                        {/* Section 2: Hosting & Gateway */}
                        <div className="row g-2 mb-3">
                          <div className="col-6">
                            <div className="p-2 border rounded-2 bg-light h-100">
                              <span className="fs-1 text-uppercase fw-bold text-muted d-flex align-items-center gap-1 mb-1">
                                <FaServer className="text-info" /> Hosting
                              </span>
                              <div className="fw-semibold fs-2 text-truncate text-dark mb-1">
                                {item.hosting || "-"}
                              </div>
                              {renderSecureField(item, "hosting_password", "Hosting Password")}
                            </div>
                          </div>

                          <div className="col-6">
                            <div className="p-2 border rounded-2 bg-light h-100">
                              <span className="fs-1 text-uppercase fw-bold text-muted d-flex align-items-center gap-1 mb-1">
                                <FaCreditCard className="text-success" /> Gateway
                              </span>
                              <div className="fw-semibold fs-2 text-truncate text-dark mb-1">
                                {item.gateway || "-"}
                              </div>
                              {renderSecureField(item, "gateway_password", "Gateway Password")}
                            </div>
                          </div>
                        </div>

                        {/* Section 3: Web3 Wallet */}
                        {item.wallet_address && (
                          <div className="p-2 border rounded-2 bg-light mb-3">
                            <div className="d-flex align-items-center justify-content-between">
                              <span className="fs-1 text-uppercase fw-bold text-muted d-flex align-items-center gap-1">
                                <FaWallet className="text-warning" /> Crypto Wallet
                              </span>
                              <button
                                className="btn btn-link p-0 text-primary fs-1"
                                onClick={() => copyToClipboard(item.wallet_address, `${item.id}_w`, "Wallet")}
                              >
                                Copy
                              </button>
                            </div>
                            <span className="font-monospace fs-1 text-dark text-truncate d-block mt-1">
                              {item.wallet_address}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Card Footer Actions */}
                      <div className="card-footer bg-white border-top p-3 d-flex align-items-center justify-content-between">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-info d-flex align-items-center gap-1 px-3"
                          onClick={() => {
                            setDossierItem(item);
                            setShowDossierModal(true);
                          }}
                        >
                          <FaEye size={12} /> Dossier
                        </button>
                        <Link
                          to={`/staff/projects/edit-credentials/${item.id}`}
                          className="btn btn-sm btn-primary d-flex align-items-center gap-1 px-3"
                        >
                          <FaRegEdit size={12} /> Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Quick Dossier Modal Dialog */}
          <Dialog
            visible={showDossierModal}
            onHide={() => setShowDossierModal(false)}
            header={
              <div className="d-flex align-items-center gap-2">
                <FaShieldAlt className="text-primary" size={20} />
                <span className="fw-bold fs-4">
                  {dossierItem?.project?.name || "Project"} — Security Dossier
                </span>
              </div>
            }
            style={{ width: "95vw", maxWidth: "650px" }}
            breakpoints={{ "960px": "75vw", "640px": "95vw" }}
            modal
          >
            {dossierItem && (
              <div className="pt-2">
                <div className="alert alert-primary d-flex align-items-center justify-content-between p-3 mb-4 rounded-3 border-0 bg-primary-subtle">
                  <div>
                    <span className="badge bg-primary text-white mb-1">System Profile ID #{dossierItem.id}</span>
                    <h5 className="mb-0 fw-bold text-primary">{dossierItem.project?.name}</h5>
                  </div>
                  <button
                    className="btn btn-primary btn-sm fw-semibold d-flex align-items-center gap-2 shadow-sm"
                    onClick={() => copyAllBundle(dossierItem)}
                  >
                    <FaCopy /> Copy Full Dossier
                  </button>
                </div>

                <div className="row g-3">
                  {/* Account Access */}
                  <div className="col-12">
                    <div className="border rounded-3 p-3 bg-light">
                      <h6 className="fw-bold text-dark d-flex align-items-center gap-2 mb-3">
                        <FaEnvelope className="text-primary" /> Primary Authentication
                      </h6>
                      <div className="row g-2">
                        <div className="col-sm-6">
                          <label className="text-muted fs-1 text-uppercase fw-semibold">Login Email</label>
                          <div className="d-flex align-items-center justify-content-between bg-white border rounded p-2 mt-1">
                            <span className="fw-semibold text-dark fs-2 text-truncate">{dossierItem.email || "-"}</span>
                            {dossierItem.email && (
                              <button
                                className="btn btn-link p-0 text-primary"
                                onClick={() => copyToClipboard(dossierItem.email, "m_email", "Email")}
                              >
                                <FaCopy size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="col-sm-6">
                          <label className="text-muted fs-1 text-uppercase fw-semibold">Email Password</label>
                          <div className="mt-1">
                            {renderSecureField(dossierItem, "email_password", "Email Password")}
                          </div>
                        </div>
                        <div className="col-12">
                          <label className="text-muted fs-1 text-uppercase fw-semibold">Login Type</label>
                          <div className="mt-1">
                            <span className="badge bg-info-subtle text-info fw-bold fs-2">{dossierItem.login_type || "Standard"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hosting Details */}
                  <div className="col-12 col-md-6">
                    <div className="border rounded-3 p-3 bg-light h-100">
                      <h6 className="fw-bold text-dark d-flex align-items-center gap-2 mb-3">
                        <FaServer className="text-info" /> Web Hosting & Server
                      </h6>
                      <div className="mb-2">
                        <label className="text-muted fs-1 text-uppercase fw-semibold">Hosting Provider</label>
                        <div className="fw-bold text-dark fs-3 mt-1">{dossierItem.hosting || "Not Configured"}</div>
                      </div>
                      <div>
                        <label className="text-muted fs-1 text-uppercase fw-semibold">Hosting Password</label>
                        <div className="mt-1">
                          {renderSecureField(dossierItem, "hosting_password", "Hosting Password")}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Gateway */}
                  <div className="col-12 col-md-6">
                    <div className="border rounded-3 p-3 bg-light h-100">
                      <h6 className="fw-bold text-dark d-flex align-items-center gap-2 mb-3">
                        <FaCreditCard className="text-success" /> Payment Gateway
                      </h6>
                      <div className="mb-2">
                        <label className="text-muted fs-1 text-uppercase fw-semibold">Gateway Name</label>
                        <div className="fw-bold text-dark fs-3 mt-1">{dossierItem.gateway || "Not Configured"}</div>
                      </div>
                      {dossierItem.gateway_email && (
                        <div className="mb-2">
                          <label className="text-muted fs-1 text-uppercase fw-semibold">Merchant Email</label>
                          <div className="text-dark fs-2 text-truncate">{dossierItem.gateway_email}</div>
                        </div>
                      )}
                      <div>
                        <label className="text-muted fs-1 text-uppercase fw-semibold">Gateway Key / Secret</label>
                        <div className="mt-1">
                          {renderSecureField(dossierItem, "gateway_password", "Gateway Password")}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Crypto Wallet */}
                  {dossierItem.wallet_address && (
                    <div className="col-12">
                      <div className="border rounded-3 p-3 bg-light">
                        <h6 className="fw-bold text-dark d-flex align-items-center gap-2 mb-2">
                          <FaWallet className="text-warning" /> Web3 Digital Wallet
                        </h6>
                        <div className="d-flex align-items-center justify-content-between bg-white border rounded p-2">
                          <span className="font-monospace text-dark fs-2 text-break">{dossierItem.wallet_address}</span>
                          <button
                            className="btn btn-link p-0 text-primary ms-2"
                            onClick={() => copyToClipboard(dossierItem.wallet_address, "m_wall", "Wallet")}
                          >
                            <FaCopy size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={() => setShowDossierModal(false)}
                  >
                    Close
                  </button>
                  <Link
                    to={`/staff/projects/edit-credentials/${dossierItem.id}`}
                    className="btn btn-primary px-4 d-flex align-items-center gap-2"
                  >
                    <FaRegEdit /> Edit Settings
                  </Link>
                </div>
              </div>
            )}
          </Dialog>
        </div>
      </div>
    </MainLayout>
  );
};

export default ProjectCredetails;
