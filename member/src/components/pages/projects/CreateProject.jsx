import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  createNewProject,
  getAllThemes,
  getStaffProfile,
} from "../../../services/AuthServices";
import { getStaffData } from "../../../config";
import {
  FaFolderPlus,
  FaArrowLeft,
  FaGlobe,
  FaCode,
  FaRupeeSign,
  FaCalendarAlt,
  FaShieldAlt,
  FaCreditCard,
  FaLayerGroup,
  FaCheckCircle,
  FaInfoCircle,
  FaFileInvoiceDollar,
  FaServer,
  FaKey,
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

const CreateProject = () => {
  const [themes, setThemes] = useState([]);
  const [canManage, setCanManage] = useState(() => {
    const raw = getStaffData();
    const obj = raw?.data || raw || {};
    return checkManagePower(obj);
  });
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    setError,
    reset,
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

  // Watch fields for live preview card
  const watchedName = watch("name");
  const watchedDomain = watch("domain");
  const watchedAmount = watch("amount");
  const watchedType = watch("project_type");
  const watchedTech = watch("technology");
  const watchedStartDate = watch("start_date");
  const watchedEndDate = watch("end_date");
  const watchedSponsored = watch("sponsored");
  const watchedStatus = watch("status");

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

  const fetchThemes = async () => {
    try {
      const response = await getAllThemes();
      if (response.data && response.data.themes) {
        setThemes(response.data.themes);
      }
    } catch (error) {
      console.log("Could not load themes:", error);
    }
  };

  useEffect(() => {
    syncPermissions();
    fetchThemes();
  }, []);

  const onSubmit = async (data) => {
    if (!canManage) {
      toast.error("You do not have administrative permission to provision projects.");
      return;
    }
    try {
      const response = await createNewProject(data);
      if (
        response.data &&
        (response.data.status === 201 || response.data.status === 200)
      ) {
        toast.success(
          response.data.message || "Project provisioned successfully!"
        );
        reset();
        navigate("/project/projects-details");
      } else {
        toast.error("Project creation failed");
      }
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setError(field, { message: errs[field][0] });
        });
        toast.error("Please resolve the validation errors");
      } else {
        toast.error(error.response?.data?.message || "Failed to create project");
      }
    }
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
                You currently have read-only access. Project creation and provisioning privileges are managed by the administrator.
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
                      <h4 className="mb-0 fw-bold text-white">Project Provisioning & Setup</h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">ERP Master</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Configure corporate project identity, commercial milestones, tech stack & settlement gateways
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/project/projects-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaArrowLeft className="fs-1" /> Portfolio
                  </Link>
                  <Link
                    to="/project/projects-credentials"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaKey className="fs-1 text-primary" /> Credentials Vault
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Left Column: Form Panels */}
            <div className="col-12 col-xl-8">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* 1. Project Identification & Scope */}
                <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center bg-primary-subtle text-primary"
                        style={{ width: "32px", height: "32px", fontSize: "14px" }}
                      >
                        <FaGlobe />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 text-dark">Project Identity & Scope</h6>
                        <small className="text-muted">Domain specifications, naming & technology stack</small>
                      </div>
                    </div>
                    <span className="badge bg-light text-secondary border">Section 1</span>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      {/* Project Name */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Project Name <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaFolderPlus />
                          </span>
                          <input
                            type="text"
                            {...register("name", {
                              required: "Project name is required",
                            })}
                            className={`form-control border-start-0 ps-0 ${errors.name ? "is-invalid" : ""}`}
                            placeholder="e.g. LifeLeads Enterprise ERP"
                          />
                        </div>
                        {errors.name && (
                          <div className="text-danger fs-1 mt-1">{errors.name.message}</div>
                        )}
                      </div>

                      {/* Domain URL */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Domain / Web URL
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaGlobe />
                          </span>
                          <input
                            type="text"
                            {...register("domain")}
                            className="form-control border-start-0 ps-0"
                            placeholder="e.g. https://crm.domain.com"
                          />
                        </div>
                      </div>

                      {/* Project Type */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Project Classification / Type
                        </label>
                        <select className="form-select bg-light border" {...register("project_type")}>
                          <option value="Website">Website Platform</option>
                          <option value="Mobile App">Mobile Application (iOS/Android)</option>
                          <option value="API / Backend">API Service / Backend</option>
                          <option value="CRM / ERP">Enterprise CRM / ERP</option>
                          <option value="E-Commerce">E-Commerce Portal</option>
                          <option value="Custom Solution">Custom Solution</option>
                        </select>
                      </div>

                      {/* Technology Stack */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Technology Stack
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaCode />
                          </span>
                          <input
                            type="text"
                            {...register("technology")}
                            className="form-control border-start-0 ps-0"
                            placeholder="e.g. React, Node.js, Laravel, PostgreSQL"
                          />
                        </div>
                      </div>

                      {/* Project Particulars / Summary */}
                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Project Scope & Core Deliverables
                        </label>
                        <textarea
                          rows="2"
                          {...register("perticular")}
                          className="form-control bg-light border"
                          placeholder="Brief technical summary, core modules, requirements..."
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Commercials & Financial Terms */}
                <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center bg-success-subtle text-success"
                        style={{ width: "32px", height: "32px", fontSize: "14px" }}
                      >
                        <FaFileInvoiceDollar />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 text-dark">Commercial Terms & Client Details</h6>
                        <small className="text-muted">Total budget valuation, client sponsor & settlement</small>
                      </div>
                    </div>
                    <span className="badge bg-light text-secondary border">Section 2</span>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      {/* Budget Amount */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Total Budget Cost <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaRupeeSign />
                          </span>
                          <input
                            type="number"
                            step="any"
                            {...register("amount", {
                              required: "Project cost amount is required",
                              min: { value: 0, message: "Must be positive amount" },
                            })}
                            className={`form-control border-start-0 ps-0 ${errors.amount ? "is-invalid" : ""}`}
                            placeholder="e.g. 50000"
                          />
                        </div>
                        {errors.amount && (
                          <div className="text-danger fs-1 mt-1">{errors.amount.message}</div>
                        )}
                      </div>

                      {/* Currency */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Billing Currency
                        </label>
                        <select className="form-select bg-light border" {...register("currency")}>
                          <option value="INR">INR (₹)</option>
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                          <option value="USDT">USDT (Crypto)</option>
                        </select>
                      </div>

                      {/* Sponsored / Client */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Client / Sponsored By
                        </label>
                        <input
                          type="text"
                          {...register("sponsored")}
                          className="form-control bg-light border"
                          placeholder="e.g. N2N Solutions / Client Name"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Timeline & Lifecycle Schedule */}
                <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center bg-warning-subtle text-warning"
                        style={{ width: "32px", height: "32px", fontSize: "14px" }}
                      >
                        <FaCalendarAlt />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 text-dark">Schedule & Milestones Timeline</h6>
                        <small className="text-muted">Start schedule, delivery target & status</small>
                      </div>
                    </div>
                    <span className="badge bg-light text-secondary border">Section 3</span>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      {/* Start Date */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Project Start Date <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          {...register("start_date", {
                            required: "Start date is required",
                          })}
                          className={`form-control bg-light border ${errors.start_date ? "is-invalid" : ""}`}
                        />
                        {errors.start_date && (
                          <div className="text-danger fs-1 mt-1">{errors.start_date.message}</div>
                        )}
                      </div>

                      {/* Target End Date */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Target End Date <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          {...register("end_date", {
                            required: "Target end date is required",
                          })}
                          className={`form-control bg-light border ${errors.end_date ? "is-invalid" : ""}`}
                        />
                        {errors.end_date && (
                          <div className="text-danger fs-1 mt-1">{errors.end_date.message}</div>
                        )}
                      </div>

                      {/* Initial Status */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Initial Lifecycle Status
                        </label>
                        <select className="form-select bg-light border" {...register("status")}>
                          <option value="Open">Open (Planning)</option>
                          <option value="In Progress">In Progress (Execution)</option>
                          <option value="Tested">Tested (QA Ready)</option>
                          <option value="Given">Given (Client Review)</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Architecture & Settlement Gateways */}
                <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center bg-info-subtle text-info"
                        style={{ width: "32px", height: "32px", fontSize: "14px" }}
                      >
                        <FaShieldAlt />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 text-dark">Technical Architecture & Gateways</h6>
                        <small className="text-muted">Authentication protocol, payment gateways & theme engine</small>
                      </div>
                    </div>
                    <span className="badge bg-light text-secondary border">Section 4</span>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      {/* Auth Type */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Authentication Mechanism
                        </label>
                        <select className="form-select bg-light border" {...register("authentication")}>
                          <option value="Password">Standard Password</option>
                          <option value="OTP / SMS">Mobile OTP / SMS</option>
                          <option value="OAuth / Google">OAuth 2.0 / Google Auth</option>
                          <option value="2FA Security">2FA Authenticator</option>
                          <option value="Web3 Wallet">Web3 / Crypto Wallet</option>
                        </select>
                      </div>

                      {/* Theme Template */}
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

                      {/* Deposit Gateway */}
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

                      {/* Withdrawal Gateway */}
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
                  </div>
                </div>

                {/* Form Action Controls */}
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center justify-content-between">
                  <button
                    type="button"
                    onClick={() => reset()}
                    className="btn btn-light text-muted px-3 rounded-pill"
                  >
                    Clear Form
                  </button>

                  <div className="d-flex align-items-center gap-2">
                    <Link
                      to="/project/projects-details"
                      className="btn btn-outline-secondary px-4 rounded-pill"
                    >
                      Cancel
                    </Link>
                    <button
                      type="submit"
                      className="btn btn-primary px-4 rounded-pill shadow-sm d-flex align-items-center gap-2"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                          Provisioning...
                        </>
                      ) : (
                        <>
                          <FaCheckCircle /> Provision Project
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Right Column: Live Preview & Guidelines */}
            <div className="col-12 col-xl-4">
              {/* Live Project Dossier Preview Card */}
              <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                <div
                  className="p-4 text-white"
                  style={{
                    background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="badge bg-primary px-3 py-1 rounded-pill fw-semibold">
                      {watchedType}
                    </span>
                    <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1">
                      {watchedStatus}
                    </span>
                  </div>

                  <h5 className="fw-bold text-white mb-1">
                    {watchedName || "Untitled Project"}
                  </h5>
                  <p className="text-white-50 fs-2 mb-3">
                    {watchedDomain || "https://domain-preview.com"}
                  </p>

                  <div className="d-flex align-items-center justify-content-between p-3 rounded-3" style={{ background: "rgba(255, 255, 255, 0.1)" }}>
                    <div>
                      <small className="text-white-50 d-block fs-1">Commercial Value</small>
                      <h4 className="fw-bold text-white mb-0">
                        ₹{Number(watchedAmount || 0).toLocaleString("en-IN")}
                      </h4>
                    </div>
                    <span className="badge bg-white text-dark rounded-pill px-2 py-1 fs-1">
                      {watchedSponsored || "Direct Client"}
                    </span>
                  </div>
                </div>

                <div className="card-body p-4 bg-white">
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Tech Stack</span>
                    <span className="fw-semibold text-dark fs-2">{watchedTech || "N/A"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Start Schedule</span>
                    <span className="fw-semibold text-dark fs-2">{watchedStartDate || "Immediate"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Delivery Target</span>
                    <span className="fw-semibold text-dark fs-2">{watchedEndDate || "Open Milestone"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2">
                    <span className="text-muted fs-2">Client Sponsor</span>
                    <span className="text-dark fs-2">{watchedSponsored}</span>
                  </div>
                </div>
              </div>

              {/* ERP Lifecycle Guideline */}
              <div
                className="card border-0 shadow-sm rounded-4 p-4 mb-4"
                style={{
                  background: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                }}
              >
                <div className="d-flex align-items-start gap-3">
                  <div
                    className="rounded-3 p-2 d-flex align-items-center justify-content-center bg-primary-subtle text-primary mt-1"
                    style={{ minWidth: "36px", height: "36px" }}
                  >
                    <FaInfoCircle className="fs-4" />
                  </div>
                  <div>
                    <h6 className="fw-bold text-dark mb-1">ERP Project Governance</h6>
                    <p className="text-muted fs-2 mb-3">
                      Projects created here sync directly with the master database. You can manage project details, deliverables, and credentials with proper authorization.
                    </p>
                    <div className="d-flex flex-column gap-2">
                      <Link
                        to="/project/addon-details"
                        className="btn btn-sm btn-outline-secondary rounded-pill d-inline-flex align-items-center gap-1"
                      >
                        <FaLayerGroup /> Addons & Extensions
                      </Link>
                      <Link
                        to="/project/projects-credentials"
                        className="btn btn-sm btn-outline-secondary rounded-pill d-inline-flex align-items-center gap-1"
                      >
                        <FaKey /> Access Credentials Vault
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default CreateProject;
