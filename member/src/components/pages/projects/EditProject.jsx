import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  getAllThemes,
  getProjectPayment,
  loadProject,
  updateProjectData,
  updateProjectStatus,
  getStaffProfile,
} from "../../../services/AuthServices";
import { getStaffData } from "../../../config";
import {
  FaFolder,
  FaArrowLeft,
  FaGlobe,
  FaCode,
  FaRupeeSign,
  FaCalendarAlt,
  FaShieldAlt,
  FaCreditCard,
  FaCheckCircle,
  FaEdit,
  FaSave,
  FaBuilding,
  FaExchangeAlt,
  FaLock,
} from "react-icons/fa";
import toast from "react-hot-toast";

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

const EditProject = () => {
  const { proid } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("general");
  const [project, setProject] = useState(null);
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [projectStatus, setProjectStatus] = useState("Open");
  const [savingStatus, setSavingStatus] = useState(false);
  const [canManage, setCanManage] = useState(() => {
    const raw = getStaffData();
    const obj = raw?.data || raw || {};
    return checkManagePower(obj);
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const syncPermissions = async () => {
    const raw = getStaffData();
    const staffId = raw?.data?.id || raw?.id;
    if (staffId) {
      try {
        const res = await getStaffProfile(staffId);
        if (res.data && res.data.staff) {
          const freshStaff = res.data.staff;
          setCanManage(checkManagePower(freshStaff));
          const updatedRaw = { ...raw, data: freshStaff, ...freshStaff };
          localStorage.setItem("staffData", JSON.stringify(updatedRaw));
        }
      } catch (e) {
        console.log("Sync profile error:", e);
      }
    }
  };

  const loadProjectData = async () => {
    try {
      setLoading(true);
      const res = await loadProject(proid);
      if (res.data && res.data.status === 200) {
        const p = res.data.project;
        setProject(p);
        setProjectStatus(p.status || "Open");
        reset({
          name: p.name || "",
          amount: p.amount || "",
          start_date: p.start_date || "",
          end_date: p.end_date || "",
          domain: p.domain || "",
          theme: p.theme || "",
          sponsored: p.givenBy || "",
          authentication: p.auth_type || p.authentication || "Password",
          deposit_type: p.deposit_type || "Gateway Deposit",
          withdrawal_type: p.withdrawal_type || "Gateway Withdrawal",
          currency: p.currency || "INR",
          admin_theme: p.admin_theme || "",
          project_type: p.project_type || "Website",
          technology: p.technology || "PHP/React",
          perticular: p.perticular || "",
        });
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load project details");
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentData = async () => {
    try {
      const res = await getProjectPayment(proid);
      if (res.data && res.data.entries) {
        setPayments(res.data.entries);
      } else if (res.data && res.data.payment) {
        setPayments(Array.isArray(res.data.payment) ? res.data.payment : [res.data.payment]);
      }
    } catch (err) {
      console.log("Payments error:", err);
    }
  };

  const loadThemes = async () => {
    try {
      const res = await getAllThemes();
      if (res.data && res.data.themes) {
        setThemes(res.data.themes);
      }
    } catch (err) {
      console.log("Themes error:", err);
    }
  };

  useEffect(() => {
    syncPermissions();
    loadProjectData();
    loadThemes();
    loadPaymentData();
  }, [proid]);

  const changeProjectStatus = async (status) => {
    if (!canManage) {
      toast.error("Permission denied");
      return;
    }
    try {
      setSavingStatus(true);
      const res = await updateProjectStatus(status, proid);
      if (res.data && res.data.status === 200) {
        setProjectStatus(status);
        toast.success(`Project status updated to ${status}`);
      }
    } catch (err) {
      toast.error("Failed to update status");
    } finally {
      setSavingStatus(false);
    }
  };

  const onSubmit = async (data) => {
    if (!canManage) {
      toast.error("You do not have administrative permission to modify projects.");
      return;
    }
    try {
      const payload = {
        ...data,
        status: projectStatus,
        givenBy: data.sponsored,
        auth_type: data.authentication,
      };
      const response = await updateProjectData(payload, proid);
      if (response.data && (response.data.status === 200 || response.data.status === 201)) {
        toast.success("Project updated successfully!");
        loadProjectData();
      } else {
        toast.error("Failed to update project");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating project data");
    }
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
      return <span className="badge bg-info text-white px-2 py-1 rounded-pill">🔬 Tested</span>;
    }
    if (s === "given") {
      return <span className="badge bg-warning text-dark px-2 py-1 rounded-pill">🚀 Given</span>;
    }
    if (s === "dumped") {
      return <span className="badge bg-dark text-white px-2 py-1 rounded-pill">✕ Dumped</span>;
    }
    return <span className="badge bg-secondary text-white px-2 py-1 rounded-pill">⏳ Open</span>;
  };

  if (!canManage) {
    return (
      <MainLayout>
        <div className="body-wrapper">
          <div className="container-fluid py-5">
            <div className="card border-0 shadow-sm rounded-4 text-center p-5 mx-auto" style={{ maxWidth: "600px" }}>
              <div className="rounded-circle bg-warning-subtle text-warning p-4 d-inline-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: "70px", height: "70px" }}>
                <FaLock className="fs-1" />
              </div>
              <h4 className="fw-bold text-dark mb-2">Access Restricted</h4>
              <p className="text-muted fs-3 mb-4">
                You have read-only access. Project editing permissions are assigned by administrator.
              </p>
              <div>
                <Link to="/project/projects-details" className="btn btn-primary rounded-pill px-4">
                  <FaArrowLeft className="me-2" /> Back to Project Portfolio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="body-wrapper">
          <div className="container-fluid py-5 text-center">
            <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
            <p className="text-muted">Loading project details...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header Banner */}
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
                    <FaEdit className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">
                        {project?.name || "Edit Project"}
                      </h4>
                      {getStatusBadge(projectStatus)}
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Domain: {project?.domain || "None"} | Client: {project?.givenBy || "Direct"} | Valuation: ₹{Number(project?.amount || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  {/* Status Dropdown */}
                  <div className="dropdown">
                    <button
                      className="btn btn-sm btn-outline-light dropdown-toggle rounded-pill px-3"
                      type="button"
                      data-bs-toggle="dropdown"
                      disabled={savingStatus}
                    >
                      Status: {projectStatus}
                    </button>
                    <ul className="dropdown-menu shadow border-0 rounded-3">
                      <li><button className="dropdown-item fs-2" onClick={() => changeProjectStatus("Open")}>⏳ Open</button></li>
                      <li><button className="dropdown-item fs-2 text-primary" onClick={() => changeProjectStatus("In Progress")}>⚙ In Progress</button></li>
                      <li><button className="dropdown-item fs-2 text-info" onClick={() => changeProjectStatus("Tested")}>🔬 Tested (QA)</button></li>
                      <li><button className="dropdown-item fs-2 text-warning" onClick={() => changeProjectStatus("Given")}>🚀 Given (Client)</button></li>
                      <li><button className="dropdown-item fs-2 text-success" onClick={() => changeProjectStatus("Completed")}>✓ Completed</button></li>
                      <li><button className="dropdown-item fs-2 text-danger" onClick={() => changeProjectStatus("Dumped")}>✕ Dumped</button></li>
                    </ul>
                  </div>

                  <Link
                    to="/project/projects-details"
                    className="btn btn-sm btn-light rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaArrowLeft className="fs-1 me-1" /> Portfolio
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* ERP Form Tabs */}
          <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
            <div className="card-header bg-white border-bottom px-4 pt-3 pb-0">
              <ul className="nav nav-tabs border-0 gap-2">
                <li className="nav-item">
                  <button
                    className={`nav-link border-0 px-3 py-2 fw-semibold fs-2 ${
                      activeTab === "general"
                        ? "active border-bottom border-primary border-3 text-primary bg-light rounded-top"
                        : "text-muted"
                    }`}
                    onClick={() => setActiveTab("general")}
                    type="button"
                  >
                    <FaGlobe className="me-2" /> General & Scope
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link border-0 px-3 py-2 fw-semibold fs-2 ${
                      activeTab === "financials"
                        ? "active border-bottom border-primary border-3 text-primary bg-light rounded-top"
                        : "text-muted"
                    }`}
                    onClick={() => setActiveTab("financials")}
                    type="button"
                  >
                    <FaRupeeSign className="me-2" /> Client & Financials
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link border-0 px-3 py-2 fw-semibold fs-2 ${
                      activeTab === "architecture"
                        ? "active border-bottom border-primary border-3 text-primary bg-light rounded-top"
                        : "text-muted"
                    }`}
                    onClick={() => setActiveTab("architecture")}
                    type="button"
                  >
                    <FaShieldAlt className="me-2" /> Architecture & Gateways
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link border-0 px-3 py-2 fw-semibold fs-2 ${
                      activeTab === "payments"
                        ? "active border-bottom border-primary border-3 text-primary bg-light rounded-top"
                        : "text-muted"
                    }`}
                    onClick={() => setActiveTab("payments")}
                    type="button"
                  >
                    <FaCreditCard className="me-2" /> Payment Transactions ({payments.length})
                  </button>
                </li>
              </ul>
            </div>

            <div className="card-body p-4">
              {activeTab !== "payments" ? (
                <form onSubmit={handleSubmit(onSubmit)}>
                  {/* Tab 1: General & Scope */}
                  {activeTab === "general" && (
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Project Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("name", { required: "Project name is required" })}
                          className={`form-control bg-light border ${errors.name ? "is-invalid" : ""}`}
                        />
                        {errors.name && (
                          <div className="text-danger fs-1 mt-1">{errors.name.message}</div>
                        )}
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Domain / URL
                        </label>
                        <input
                          type="text"
                          {...register("domain")}
                          className="form-control bg-light border"
                          placeholder="https://..."
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Project Classification
                        </label>
                        <select className="form-select bg-light border" {...register("project_type")}>
                          <option value="Website">Website Platform</option>
                          <option value="Mobile App">Mobile Application</option>
                          <option value="API / Backend">API Service / Backend</option>
                          <option value="CRM / ERP">Enterprise CRM / ERP</option>
                          <option value="E-Commerce">E-Commerce Portal</option>
                          <option value="Custom Solution">Custom Solution</option>
                        </select>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Technology Stack
                        </label>
                        <input
                          type="text"
                          {...register("technology")}
                          className="form-control bg-light border"
                          placeholder="e.g. PHP, React, Laravel"
                        />
                      </div>

                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Project Scope & Core Deliverables
                        </label>
                        <textarea
                          rows="4"
                          {...register("perticular")}
                          className="form-control bg-light border"
                          placeholder="Detailed deliverables, modules and scope description..."
                        ></textarea>
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Client & Financials */}
                  {activeTab === "financials" && (
                    <div className="row g-3">
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Contract Value / Budget <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">₹</span>
                          <input
                            type="number"
                            step="any"
                            {...register("amount", { required: "Cost is required" })}
                            className={`form-control border-start-0 ps-0 ${errors.amount ? "is-invalid" : ""}`}
                          />
                        </div>
                      </div>

                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Currency
                        </label>
                        <select className="form-select bg-light border" {...register("currency")}>
                          <option value="INR">INR (₹)</option>
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                          <option value="USDT">USDT (Crypto)</option>
                        </select>
                      </div>

                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Client / Sponsor
                        </label>
                        <input
                          type="text"
                          {...register("sponsored")}
                          className="form-control bg-light border"
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Start Date
                        </label>
                        <input
                          type="date"
                          {...register("start_date")}
                          className="form-control bg-light border"
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Target End Date
                        </label>
                        <input
                          type="date"
                          {...register("end_date")}
                          className="form-control bg-light border"
                        />
                      </div>
                    </div>
                  )}

                  {/* Tab 3: Architecture & Gateways */}
                  {activeTab === "architecture" && (
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Authentication Type
                        </label>
                        <select className="form-select bg-light border" {...register("authentication")}>
                          <option value="Password">Standard Password</option>
                          <option value="OTP / SMS">Mobile OTP / SMS</option>
                          <option value="OAuth / Google">OAuth 2.0 / Google Auth</option>
                          <option value="2FA Security">2FA Authenticator</option>
                          <option value="Web3 Wallet">Web3 / Crypto Wallet</option>
                        </select>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Theme / UI Template
                        </label>
                        <select className="form-select bg-light border" {...register("theme")}>
                          <option value="">Default Theme</option>
                          {themes.map((t, i) => (
                            <option key={t.id || i} value={t.name}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Deposit Mechanism
                        </label>
                        <select className="form-select bg-light border" {...register("deposit_type")}>
                          <option value="Gateway Deposit">Gateway Deposit (Automated)</option>
                          <option value="Manual UPI / QR">Manual UPI / QR Code</option>
                          <option value="Bank Transfer (NEFT/RTGS)">Bank Transfer (NEFT/RTGS)</option>
                          <option value="Crypto USDT Deposit">Crypto USDT Deposit</option>
                        </select>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Withdrawal Mechanism
                        </label>
                        <select className="form-select bg-light border" {...register("withdrawal_type")}>
                          <option value="Gateway Withdrawal">Gateway Withdrawal (Auto Payout)</option>
                          <option value="Manual Payout">Manual Payout (Admin Approval)</option>
                          <option value="Crypto Withdrawal">Crypto Withdrawal</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-top d-flex align-items-center justify-content-end gap-2">
                    <Link
                      to="/project/projects-details"
                      className="btn btn-outline-secondary rounded-pill px-4"
                    >
                      Cancel
                    </Link>
                    <button
                      type="submit"
                      className="btn btn-primary rounded-pill px-4 shadow-sm d-flex align-items-center gap-2"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status"></span> Saving...
                        </>
                      ) : (
                        <>
                          <FaSave /> Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                /* Tab 4: Payments Ledger */
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div>
                      <h6 className="fw-bold mb-0 text-dark">Payment Transactions History</h6>
                      <small className="text-muted">Recorded client installments and gateway receipts</small>
                    </div>
                    <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2">
                      {payments.length} Transaction{payments.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {payments.length === 0 ? (
                    <div className="text-center py-5 bg-light rounded-3">
                      <FaCreditCard className="text-muted fs-8 mb-2" />
                      <p className="text-muted mb-0">No payment transaction records found for this project.</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle border">
                        <thead className="table-light">
                          <tr>
                            <th>#</th>
                            <th>Amount</th>
                            <th>Payment Mode</th>
                            <th>Transaction Ref</th>
                            <th>Date & Time</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.map((p, idx) => (
                            <tr key={p.id || idx}>
                              <td>{idx + 1}</td>
                              <td className="fw-bold text-success">
                                ₹{Number(p.amount || 0).toLocaleString("en-IN")}
                              </td>
                              <td>{p.payment_type || p.mode || "Gateway"}</td>
                              <td>
                                <span className="font-monospace fs-1 text-muted">
                                  {p.txn_id || p.reference_id || `TXN-${p.id || idx + 100}`}
                                </span>
                              </td>
                              <td>{p.created_at ? new Date(p.created_at).toLocaleDateString("en-IN") : "N/A"}</td>
                              <td>
                                <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1">
                                  Success
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default EditProject;
