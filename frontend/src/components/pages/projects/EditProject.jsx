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
} from "../../../services/AuthServices";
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
} from "react-icons/fa";
import toast from "react-hot-toast";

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

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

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
    loadProjectData();
    loadThemes();
    loadPaymentData();
  }, [proid]);

  const changeProjectStatus = async (status) => {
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
                    to="/user/projects/project-details"
                    className="btn btn-sm btn-light rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaArrowLeft className="fs-1 me-1" /> Portfolio
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Tab Navigation Ribbon */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-2">
              <ul className="nav nav-pills nav-fill gap-2" role="tablist">
                <li className="nav-item">
                  <button
                    className={`nav-link rounded-pill fw-semibold py-2 ${activeTab === "general" ? "active bg-primary shadow-sm" : "text-muted"}`}
                    onClick={() => setActiveTab("general")}
                  >
                    <FaGlobe className="me-1" /> General & Scope
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link rounded-pill fw-semibold py-2 ${activeTab === "financials" ? "active bg-primary shadow-sm" : "text-muted"}`}
                    onClick={() => setActiveTab("financials")}
                  >
                    <FaRupeeSign className="me-1" /> Client & Financials
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link rounded-pill fw-semibold py-2 ${activeTab === "architecture" ? "active bg-primary shadow-sm" : "text-muted"}`}
                    onClick={() => setActiveTab("architecture")}
                  >
                    <FaShieldAlt className="me-1" /> Architecture & Gateways
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link rounded-pill fw-semibold py-2 ${activeTab === "payments" ? "active bg-primary shadow-sm" : "text-muted"}`}
                    onClick={() => setActiveTab("payments")}
                  >
                    <FaCreditCard className="me-1" /> Payment Transactions
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Tab 1: General & Scope */}
            {activeTab === "general" && (
              <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">
                  <h6 className="fw-bold text-dark mb-3">Project Specifications & Technology</h6>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Project Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        {...register("name", { required: "Name is required" })}
                        className={`form-control bg-light border ${errors.name ? "is-invalid" : ""}`}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Domain URL</label>
                      <input type="text" {...register("domain")} className="form-control bg-light border" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Project Classification</label>
                      <select className="form-select bg-light border" {...register("project_type")}>
                        <option value="Website">Website Platform</option>
                        <option value="Mobile App">Mobile Application</option>
                        <option value="API / Backend">API / Backend</option>
                        <option value="CRM / ERP">Enterprise CRM / ERP</option>
                        <option value="E-Commerce">E-Commerce</option>
                        <option value="Custom Solution">Custom Solution</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Technology Stack</label>
                      <input type="text" {...register("technology")} className="form-control bg-light border" />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Scope & Particulars</label>
                      <textarea rows="3" {...register("perticular")} className="form-control bg-light border"></textarea>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Client & Financials */}
            {activeTab === "financials" && (
              <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">
                  <h6 className="fw-bold text-dark mb-3">Commercial Budget & Milestones Schedule</h6>
                  <div className="row g-3">
                    <div className="col-12 col-md-4">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Budget Cost Amount <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        step="any"
                        {...register("amount", { required: "Amount is required" })}
                        className="form-control bg-light border"
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Currency</label>
                      <select className="form-select bg-light border" {...register("currency")}>
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="USDT">USDT</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Client / Sponsored By</label>
                      <input type="text" {...register("sponsored")} className="form-control bg-light border" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Project Start Date</label>
                      <input type="date" {...register("start_date")} className="form-control bg-light border" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Target End Date</label>
                      <input type="date" {...register("end_date")} className="form-control bg-light border" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Architecture & Gateways */}
            {activeTab === "architecture" && (
              <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">
                  <h6 className="fw-bold text-dark mb-3">Technical Architecture & Gateway Protocols</h6>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Authentication Mechanism</label>
                      <select className="form-select bg-light border" {...register("authentication")}>
                        <option value="Password">Standard Password</option>
                        <option value="OTP / SMS">Mobile OTP / SMS</option>
                        <option value="OAuth / Google">OAuth 2.0 / Google Auth</option>
                        <option value="2FA Security">2FA Authenticator</option>
                        <option value="Web3 Wallet">Web3 / Crypto Wallet</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Theme / UI Template</label>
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
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Deposit Gateway</label>
                      <select className="form-select bg-light border" {...register("deposit_type")}>
                        <option value="Gateway Deposit">Gateway Deposit (Automated)</option>
                        <option value="Manual UPI / QR">Manual UPI / QR Code</option>
                        <option value="Bank Transfer (NEFT/RTGS)">Bank Transfer (NEFT/RTGS)</option>
                        <option value="Crypto USDT Deposit">Crypto USDT Deposit</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Withdrawal Mechanism</label>
                      <select className="form-select bg-light border" {...register("withdrawal_type")}>
                        <option value="Gateway Withdrawal">Gateway Withdrawal (Auto Payout)</option>
                        <option value="Manual Payout">Manual Payout (Admin Approval)</option>
                        <option value="Crypto Withdrawal">Crypto Withdrawal</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Payment Transactions */}
            {activeTab === "payments" && (
              <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">
                  <h6 className="fw-bold text-dark mb-3">Installment Payment History</h6>
                  {payments.length === 0 ? (
                    <div className="text-center py-4 bg-light rounded-3 text-muted">
                      No payment transaction entries registered for this project.
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>#</th>
                            <th>Amount</th>
                            <th>Method / Bank</th>
                            <th>Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.map((p, idx) => (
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
            )}

            {/* Action Bar */}
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center justify-content-between">
              <Link to="/user/projects/project-details" className="btn btn-outline-secondary px-4 rounded-pill">
                Back to Portfolio
              </Link>
              <button
                type="submit"
                className="btn btn-primary px-4 rounded-pill shadow-sm d-flex align-items-center gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <FaSave /> Save Project Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default EditProject;
