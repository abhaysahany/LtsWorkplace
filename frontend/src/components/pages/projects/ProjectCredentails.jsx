import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { getAllCredentials } from "../../../services/AuthServices";
import {
  FaKey,
  FaSearch,
  FaThList,
  FaThLarge,
  FaFileCsv,
  FaServer,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaCopy,
  FaEdit,
  FaShieldAlt,
  FaCreditCard,
  FaWallet,
  FaEnvelope,
  FaArrowLeft,
  FaGlobe,
} from "react-icons/fa";
import toast from "react-hot-toast";

const ProjectCredentails = () => {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'
  const [selectedVault, setSelectedVault] = useState(null); // For Quick Inspect Modal
  const [visibleSecrets, setVisibleSecrets] = useState({}); // { [rowId_field]: boolean }

  const fetchCredentials = async () => {
    try {
      setLoading(true);
      const response = await getAllCredentials();
      if (response.data && response.data.creads) {
        setCredentials(response.data.creads);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load project credentials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCredentials();
  }, []);

  const toggleSecret = (id, field) => {
    const key = `${id}_${field}`;
    setVisibleSecrets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const copyToClipboard = (text, label) => {
    if (!text || text === "-") return;
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  // Filtered credentials
  const filteredCredentials = useMemo(() => {
    return credentials.filter((item) => {
      const projName = (item.project?.name || item.name || "").toLowerCase();
      const email = (item.email || "").toLowerCase();
      const hosting = (item.hosting || "").toLowerCase();
      const gateway = (item.gateway || "").toLowerCase();
      const wallet = (item.wallet_address || "").toLowerCase();
      const query = searchTerm.toLowerCase();

      return (
        projName.includes(query) ||
        email.includes(query) ||
        hosting.includes(query) ||
        gateway.includes(query) ||
        wallet.includes(query)
      );
    });
  }, [credentials, searchTerm]);

  const stats = useMemo(() => {
    const total = credentials.length;
    const hostingCount = credentials.filter((c) => c.hosting).length;
    const gatewayCount = credentials.filter((c) => c.gateway).length;
    const walletCount = credentials.filter((c) => c.wallet_address).length;
    return { total, hostingCount, gatewayCount, walletCount };
  }, [credentials]);

  const exportToCSV = () => {
    if (!filteredCredentials.length) {
      toast.error("No vault records to export");
      return;
    }
    const headers = [
      "Project Name",
      "Login Email",
      "Login Type",
      "Hosting Server",
      "Gateway",
      "Gateway Email",
      "Crypto Wallet Address",
    ];
    const rows = filteredCredentials.map((item) => [
      `"${item.project?.name || item.name || "N/A"}"`,
      `"${item.email || "N/A"}"`,
      `"${item.login_type || "N/A"}"`,
      `"${item.hosting || "N/A"}"`,
      `"${item.gateway || "N/A"}"`,
      `"${item.gateway_email || "N/A"}"`,
      `"${item.wallet_address || "N/A"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Project_Credentials_Vault_Audit_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Security Vault audit log exported!");
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Security Header */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #090d16 0%, #172033 100%)",
              color: "#fff",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12 col-md-8">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3 d-flex align-items-center justify-content-center"
                    style={{
                      background: "rgba(16, 185, 129, 0.2)",
                      border: "1px solid rgba(16, 185, 129, 0.4)",
                      width: "54px",
                      height: "54px",
                    }}
                  >
                    <FaKey className="text-success fs-5" />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Project Credentials & Security Vault</h4>
                      <span className="badge bg-success px-2 py-1 fs-1 rounded-pill">Encrypted Keyring</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Centralized secret keys, server hosting, payment merchant gateways & crypto settlement ledgers
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/user/projects/project-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaArrowLeft className="fs-1" /> Portfolio
                  </Link>
                  <Link
                    to="/user/projects/create-project"
                    className="btn btn-sm btn-primary d-flex align-items-center gap-1 rounded-pill px-3 shadow-sm"
                  >
                    + New Project
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Security KPI Ribbon */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">Secured Projects</span>
                    <h3 className="fw-bold text-dark mb-0 mt-1">{stats.total}</h3>
                    <span className="text-success fs-1">Active vault records</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-primary-subtle text-primary"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaShieldAlt />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">Hosting Accounts</span>
                    <h3 className="fw-bold text-dark mb-0 mt-1">{stats.hostingCount}</h3>
                    <span className="text-muted fs-1">Server infrastructure</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-info-subtle text-info"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaServer />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">Payment Gateways</span>
                    <h3 className="fw-bold text-dark mb-0 mt-1">{stats.gatewayCount}</h3>
                    <span className="text-muted fs-1">API merchant keys</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-warning-subtle text-warning"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaCreditCard />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">Crypto Settlement</span>
                    <h3 className="fw-bold text-dark mb-0 mt-1">{stats.walletCount}</h3>
                    <span className="text-muted fs-1">USDT/Web3 addresses</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-success-subtle text-success"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaWallet />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Search & Action Bar */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-3">
              <div className="row g-3 align-items-center justify-content-between">
                <div className="col-12 col-md-6 col-lg-4">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 ps-0"
                      placeholder="Search project, email, server, gateway..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-12 col-md-6 text-md-end d-flex align-items-center justify-content-md-end gap-2">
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
                    <FaFileCsv className="text-success" /> Export Vault Audit
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Vault Content */}
          {loading ? (
            <div className="card border-0 shadow-sm rounded-4 py-5 text-center bg-white">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <p className="text-muted mb-0">Decryption & loading security vault...</p>
            </div>
          ) : filteredCredentials.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 py-5 text-center bg-white">
              <div
                className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center bg-light text-muted"
                style={{ width: "64px", height: "64px", fontSize: "24px" }}
              >
                <FaKey />
              </div>
              <h5 className="fw-bold text-dark">No Vault Records Found</h5>
              <p className="text-muted fs-2 mb-0">No project access keys matched your filter.</p>
            </div>
          ) : viewMode === "table" ? (
            /* Table View */
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">Project</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">System Login</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Server & Hosting</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Payment Gateway</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Crypto Settlement</th>
                      <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCredentials.map((item) => {
                      const projName = item.project?.name || item.name || "Unassigned";
                      const isEmailPassVisible = visibleSecrets[`${item.id}_email`];
                      const isHostPassVisible = visibleSecrets[`${item.id}_host`];
                      const isGatewayPassVisible = visibleSecrets[`${item.id}_gateway`];

                      return (
                        <tr key={item.id}>
                          {/* Project */}
                          <td className="ps-4">
                            <div className="d-flex align-items-center gap-3">
                              <div
                                className="rounded-3 d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
                                style={{
                                  width: "38px",
                                  height: "38px",
                                  backgroundColor: "#1e293b",
                                  fontSize: "14px",
                                }}
                              >
                                <FaGlobe />
                              </div>
                              <div>
                                <h6 className="fw-bold text-dark mb-0">{projName}</h6>
                                <span className="badge bg-light text-secondary border fs-1">
                                  {item.login_type || "Standard Auth"}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Email Credentials */}
                          <td>
                            {item.email ? (
                              <div>
                                <div className="d-flex align-items-center gap-1 text-dark fs-2">
                                  <FaEnvelope className="text-muted" />
                                  <span className="font-monospace">{item.email}</span>
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(item.email, "Login Email")}
                                    className="btn btn-sm btn-link p-0 text-muted ms-1"
                                  >
                                    <FaCopy className="fs-1" />
                                  </button>
                                </div>
                                <div className="d-flex align-items-center gap-1 mt-1">
                                  <span className="font-monospace text-muted fs-1">
                                    {isEmailPassVisible ? item.email_password || "-" : "••••••••"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toggleSecret(item.id, "email")}
                                    className="btn btn-sm btn-link p-0 text-primary ms-1"
                                  >
                                    {isEmailPassVisible ? <FaEyeSlash className="fs-1" /> : <FaEye className="fs-1" />}
                                  </button>
                                  {isEmailPassVisible && (
                                    <button
                                      type="button"
                                      onClick={() => copyToClipboard(item.email_password, "Email Password")}
                                      className="btn btn-sm btn-link p-0 text-muted ms-1"
                                    >
                                      <FaCopy className="fs-1" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">-</span>
                            )}
                          </td>

                          {/* Hosting Credentials */}
                          <td>
                            {item.hosting ? (
                              <div>
                                <div className="d-flex align-items-center gap-1 text-dark fs-2">
                                  <FaServer className="text-info" />
                                  <span>{item.hosting}</span>
                                </div>
                                <div className="d-flex align-items-center gap-1 mt-1">
                                  <span className="font-monospace text-muted fs-1">
                                    {isHostPassVisible ? item.hosting_password || "-" : "••••••••"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toggleSecret(item.id, "host")}
                                    className="btn btn-sm btn-link p-0 text-primary ms-1"
                                  >
                                    {isHostPassVisible ? <FaEyeSlash className="fs-1" /> : <FaEye className="fs-1" />}
                                  </button>
                                  {isHostPassVisible && (
                                    <button
                                      type="button"
                                      onClick={() => copyToClipboard(item.hosting_password, "Hosting Password")}
                                      className="btn btn-sm btn-link p-0 text-muted ms-1"
                                    >
                                      <FaCopy className="fs-1" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">-</span>
                            )}
                          </td>

                          {/* Gateway */}
                          <td>
                            {item.gateway ? (
                              <div>
                                <span className="badge bg-warning-subtle text-dark border">
                                  {item.gateway}
                                </span>
                                <div className="text-muted fs-1 font-monospace mt-1">
                                  {item.gateway_email || "-"}
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">-</span>
                            )}
                          </td>

                          {/* Crypto Wallet */}
                          <td>
                            {item.wallet_address ? (
                              <div className="d-flex align-items-center gap-1">
                                <span className="badge bg-light text-dark border font-monospace text-truncate" style={{ maxWidth: "160px" }}>
                                  {item.wallet_address}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(item.wallet_address, "Wallet Address")}
                                  className="btn btn-sm btn-link p-0 text-muted"
                                >
                                  <FaCopy className="fs-1" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">-</span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="pe-4 text-end">
                            <div className="d-inline-flex align-items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedVault(item)}
                                className="btn btn-sm btn-outline-primary rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                              >
                                <FaEye /> Inspect
                              </button>
                              <Link
                                to={`/user/projects/edit-credentials/${item.id}`}
                                className="btn btn-sm btn-light border rounded-pill px-2"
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
            /* Grid View */
            <div className="row g-3 mb-4">
              {filteredCredentials.map((item) => (
                <div key={item.id} className="col-12 col-md-6 col-xl-4">
                  <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-start justify-content-between mb-3">
                        <div>
                          <h6 className="fw-bold text-dark mb-1">
                            {item.project?.name || item.name || "Vault Entry"}
                          </h6>
                          <span className="badge bg-light text-secondary border">
                            {item.login_type || "Standard"}
                          </span>
                        </div>
                        <span className="badge bg-success-subtle text-success border">Secured</span>
                      </div>

                      <div className="p-3 bg-light rounded-3 mb-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span className="text-muted fs-2">Login:</span>
                          <span className="font-monospace text-dark fs-2 text-truncate" style={{ maxWidth: "160px" }}>
                            {item.email || "-"}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span className="text-muted fs-2">Hosting:</span>
                          <span className="fw-semibold text-dark fs-2">{item.hosting || "-"}</span>
                        </div>
                        <div className="d-flex justify-content-between">
                          <span className="text-muted fs-2">Gateway:</span>
                          <span className="badge bg-white text-dark border">{item.gateway || "-"}</span>
                        </div>
                      </div>

                      <div className="d-flex align-items-center justify-content-between gap-2 pt-2 border-top">
                        <button
                          type="button"
                          onClick={() => setSelectedVault(item)}
                          className="btn btn-sm btn-outline-primary rounded-pill w-100 d-flex align-items-center justify-content-center gap-1"
                        >
                          <FaEye /> View Keys
                        </button>
                        <Link
                          to={`/user/projects/edit-credentials/${item.id}`}
                          className="btn btn-sm btn-light border rounded-pill px-3"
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

          {/* Quick Inspect Vault Modal */}
          {selectedVault && (
            <div
              className="modal fade show d-block"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.75)", zIndex: 1055 }}
              tabIndex="-1"
            >
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                  <div
                    className="modal-header py-3 px-4 text-white border-0"
                    style={{ background: "linear-gradient(135deg, #090d16 0%, #172033 100%)" }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center text-success"
                        style={{ width: "42px", height: "42px", backgroundColor: "rgba(16, 185, 129, 0.2)" }}
                      >
                        <FaKey />
                      </div>
                      <div>
                        <h5 className="modal-title fw-bold text-white mb-0">
                          {selectedVault.project?.name || selectedVault.name || "Project Keys Vault"}
                        </h5>
                        <small className="text-light opacity-75">
                          Authentication Type: {selectedVault.login_type || "Standard Password"}
                        </small>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-close btn-close-white"
                      onClick={() => setSelectedVault(null)}
                    ></button>
                  </div>

                  <div className="modal-body p-4 bg-light">
                    <div className="row g-3">
                      {/* System Login */}
                      <div className="col-12 col-md-6">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaEnvelope className="text-primary" /> Application Login Credentials
                          </h6>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Login Email</span>
                            <span className="font-monospace text-dark fs-2">{selectedVault.email || "-"}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1">
                            <span className="text-muted fs-2">Password</span>
                            <div className="d-flex align-items-center gap-2">
                              <span className="font-monospace text-dark fs-2">
                                {selectedVault.email_password || "-"}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(selectedVault.email_password, "Password")}
                                className="btn btn-sm btn-link p-0 text-muted"
                              >
                                <FaCopy />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Server Hosting */}
                      <div className="col-12 col-md-6">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaServer className="text-info" /> Server & Hosting Infrastructure
                          </h6>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Hosting Provider</span>
                            <span className="text-dark fs-2">{selectedVault.hosting || "-"}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1">
                            <span className="text-muted fs-2">Server Password</span>
                            <div className="d-flex align-items-center gap-2">
                              <span className="font-monospace text-dark fs-2">
                                {selectedVault.hosting_password || "-"}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(selectedVault.hosting_password, "Hosting Password")}
                                className="btn btn-sm btn-link p-0 text-muted"
                              >
                                <FaCopy />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Payment Gateway */}
                      <div className="col-12 col-md-6">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaCreditCard className="text-warning" /> Payment Gateway Keys
                          </h6>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Gateway Name</span>
                            <span className="badge bg-light text-dark border">{selectedVault.gateway || "-"}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Merchant Email</span>
                            <span className="font-monospace text-dark fs-2">{selectedVault.gateway_email || "-"}</span>
                          </div>
                          <div className="d-flex justify-content-between py-1">
                            <span className="text-muted fs-2">Secret Key</span>
                            <div className="d-flex align-items-center gap-2">
                              <span className="font-monospace text-dark fs-2">
                                {selectedVault.gateway_password || "-"}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(selectedVault.gateway_password, "Gateway Password")}
                                className="btn btn-sm btn-link p-0 text-muted"
                              >
                                <FaCopy />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Crypto Settlement */}
                      <div className="col-12 col-md-6">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaWallet className="text-success" /> Crypto Settlement Address
                          </h6>
                          <div className="p-3 bg-light rounded-3 mt-2">
                            <span className="text-muted fs-1 d-block mb-1">Public Deposit Address:</span>
                            <div className="d-flex align-items-center justify-content-between">
                              <span className="font-monospace text-dark fs-2 text-break">
                                {selectedVault.wallet_address || "No wallet configured"}
                              </span>
                              {selectedVault.wallet_address && (
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(selectedVault.wallet_address, "Wallet Address")}
                                  className="btn btn-sm btn-outline-secondary rounded-pill px-2 ms-2"
                                >
                                  <FaCopy />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="modal-footer bg-white py-3 px-4 border-top d-flex justify-content-between">
                    <Link
                      to={`/user/projects/edit-credentials/${selectedVault.id}`}
                      className="btn btn-outline-primary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                    >
                      <FaEdit /> Edit Vault Keys
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm rounded-pill px-4"
                      onClick={() => setSelectedVault(null)}
                    >
                      Close Vault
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

export default ProjectCredentails;
