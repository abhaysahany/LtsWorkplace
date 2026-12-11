import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FaKey,
  FaArrowLeft,
  FaSave,
  FaServer,
  FaCreditCard,
  FaWallet,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaCheck,
  FaSyncAlt,
  FaLayerGroup,
} from "react-icons/fa";
import {
  loadCredentials,
  updateCredentialData,
} from "../../../services/AuthServices";

const EditCredentails = () => {
  const params = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [credentialId, setCredentialId] = useState("");

  // Password visibility toggles
  const [showEmailPass, setShowEmailPass] = useState(false);
  const [showHostingPass, setShowHostingPass] = useState(false);
  const [showGatewayPass, setShowGatewayPass] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      email_password: "",
      hosting_password: "",
      login_type: "",
      hosting: "",
      gateway: "",
      gateway_email: "",
      gateway_password: "",
      wallet_address: "",
    },
  });

  const loadCreadsData = async (id) => {
    setLoading(true);
    try {
      const response = await loadCredentials(id);
      if (response?.data?.status == 200 && response.data.cread) {
        const c = response.data.cread;
        setProjectName(c.project?.name || "Project");
        setCredentialId(c.id);
        reset({
          name: c.project?.name || "",
          email: c.email || "",
          email_password: c.email_password || "",
          hosting_password: c.hosting_password || "",
          login_type: c.login_type || "",
          hosting: c.hosting || "",
          gateway: c.gateway || "",
          gateway_email: c.gateway_email || "",
          gateway_password: c.gateway_password || "",
          wallet_address: c.wallet_address || "",
        });
      } else {
        toast.error(response?.data?.message || "Failed to load credentials");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.message || "Error loading credentials");
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const response = await updateCredentialData(data, params.id);
      if (response?.data?.status == 201 || response?.data?.status == 200) {
        toast.success(response.data.message || "Credentials successfully updated in vault!");
        setTimeout(() => {
          navigate("/project/projects-credentials");
        }, 1000);
      } else {
        toast.error(response?.data?.message || "Failed to update credentials");
      }
      setSubmitting(false);
    } catch (error) {
      setSubmitting(false);
      toast.error(error.response?.data?.message || "Failed to update credentials");
    }
  };

  useEffect(() => {
    if (params.id) {
      loadCreadsData(params.id);
    }
  }, [params.id]);

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Header Banner */}
          <div className="card shadow-sm border-0 mb-4 overflow-hidden" style={{ background: "linear-gradient(135deg, #0d6efd 0%, #0a3622 100%)" }}>
            <div className="card-body p-4 text-white">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-3">
                  <Link
                    to="/project/projects-credentials"
                    className="btn btn-light bg-white bg-opacity-20 text-white border-0 rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm"
                    style={{ width: "42px", height: "42px" }}
                    title="Back to Vault"
                  >
                    <FaArrowLeft size={16} />
                  </Link>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h3 className="text-white mb-0 fw-bold">Edit Credentials Dossier</h3>
                      <span className="badge bg-white bg-opacity-25 text-white fw-semibold rounded-pill px-3 py-1 fs-2">
                        ID: #{credentialId || params.id}
                      </span>
                    </div>
                    <p className="text-white text-opacity-75 mb-0 fs-3 mt-1">
                      Updating security parameters & encrypted keys for <strong className="text-white">{projectName || "Loading..."}</strong>
                    </p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <Link
                    to="/project/projects-credentials"
                    className="btn btn-outline-light btn-sm fw-semibold d-flex align-items-center gap-2"
                  >
                    <FaShieldAlt /> View All Vaults
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="card shadow-sm border-0 p-5 text-center">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <h5 className="text-dark">Loading Security Configuration...</h5>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="row g-4">
                {/* Section 1: Authentication & Access Matrix */}
                <div className="col-12 col-lg-6">
                  <div className="card shadow-sm border-0 h-100 rounded-3">
                    <div className="card-header bg-white border-bottom p-3 d-flex align-items-center gap-2">
                      <div className="p-2 bg-primary-subtle text-primary rounded-2">
                        <FaEnvelope size={18} />
                      </div>
                      <div>
                        <h5 className="mb-0 fw-bold text-dark fs-3">Primary Authentication & Access</h5>
                        <span className="text-muted fs-1">Login credentials and account access mode</span>
                      </div>
                    </div>

                    <div className="card-body p-4">
                      {/* Project Name (Readonly / Linked) */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">
                          Project Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("name", { required: "Project name is required" })}
                          className={`form-control ${errors.name ? "is-invalid" : ""}`}
                          placeholder="Project Name"
                        />
                        {errors.name && <div className="invalid-feedback">{errors.name.message}</div>}
                        <small className="text-muted fs-1">Project identifier associated with these keys.</small>
                      </div>

                      {/* Login Type */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">Authentication Method</label>
                        <select
                          className={`form-select ${errors.login_type ? "is-invalid" : ""}`}
                          {...register("login_type")}
                        >
                          <option value="">Select Authentication Method</option>
                          <option value="Direct Login">Direct Login</option>
                          <option value="2FA Login">2FA Login</option>
                          <option value="Google Login">Google Login</option>
                          <option value="By Email">By Email</option>
                          <option value="By Password">By Password</option>
                          <option value="SSO / OAuth">SSO / OAuth</option>
                          <option value="API Key">API Key / Token</option>
                        </select>
                      </div>

                      {/* Email Address */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">Primary Login Email</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted">
                            <FaEnvelope />
                          </span>
                          <input
                            type="email"
                            {...register("email")}
                            className={`form-control ${errors.email ? "is-invalid" : ""}`}
                            placeholder="admin@project-domain.com"
                          />
                        </div>
                      </div>

                      {/* Email Password with Eye toggle */}
                      <div className="mb-2">
                        <label className="form-label fw-semibold text-dark fs-2">Login Password / Key</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted">
                            <FaLock />
                          </span>
                          <input
                            type={showEmailPass ? "text" : "password"}
                            {...register("email_password")}
                            className={`form-control ${errors.email_password ? "is-invalid" : ""}`}
                            placeholder="••••••••••••"
                          />
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            onClick={() => setShowEmailPass(!showEmailPass)}
                            title={showEmailPass ? "Hide" : "Show"}
                          >
                            {showEmailPass ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Hosting & Infrastructure */}
                <div className="col-12 col-lg-6">
                  <div className="card shadow-sm border-0 h-100 rounded-3">
                    <div className="card-header bg-white border-bottom p-3 d-flex align-items-center gap-2">
                      <div className="p-2 bg-info-subtle text-info rounded-2">
                        <FaServer size={18} />
                      </div>
                      <div>
                        <h5 className="mb-0 fw-bold text-dark fs-3">Web Hosting & Server Architecture</h5>
                        <span className="text-muted fs-1">Server endpoints, cPanel, cloud VMs and root passes</span>
                      </div>
                    </div>

                    <div className="card-body p-4">
                      {/* Hosting Provider */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">Hosting Provider / Endpoint</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted">
                            <FaServer />
                          </span>
                          <input
                            type="text"
                            {...register("hosting")}
                            className="form-control"
                            placeholder="e.g. AWS EC2, Hostinger, cPanel (192.168.1.1)"
                          />
                        </div>
                        <small className="text-muted fs-1">Server host address, domain registrar or panel link.</small>
                      </div>

                      {/* Hosting Password with Eye toggle */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">Hosting / SSH / Control Panel Password</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted">
                            <FaLock />
                          </span>
                          <input
                            type={showHostingPass ? "text" : "password"}
                            {...register("hosting_password")}
                            className="form-control"
                            placeholder="••••••••••••"
                          />
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            onClick={() => setShowHostingPass(!showHostingPass)}
                            title={showHostingPass ? "Hide" : "Show"}
                          >
                            {showHostingPass ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: Payment Gateway & Merchant Configuration */}
                <div className="col-12 col-lg-6">
                  <div className="card shadow-sm border-0 h-100 rounded-3">
                    <div className="card-header bg-white border-bottom p-3 d-flex align-items-center gap-2">
                      <div className="p-2 bg-success-subtle text-success rounded-2">
                        <FaCreditCard size={18} />
                      </div>
                      <div>
                        <h5 className="mb-0 fw-bold text-dark fs-3">Payment Gateway & Financial API</h5>
                        <span className="text-muted fs-1">Merchant accounts, payment processors and API keys</span>
                      </div>
                    </div>

                    <div className="card-body p-4">
                      {/* Gateway Name */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">Payment Gateway Name</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted">
                            <FaCreditCard />
                          </span>
                          <input
                            type="text"
                            {...register("gateway")}
                            className="form-control"
                            placeholder="e.g. Stripe, Razorpay, PayPal, PhonePe, Cashfree"
                          />
                        </div>
                      </div>

                      {/* Gateway Email */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">Merchant Account Email</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted">
                            <FaEnvelope />
                          </span>
                          <input
                            type="email"
                            {...register("gateway_email")}
                            className="form-control"
                            placeholder="payments@project.com"
                          />
                        </div>
                      </div>

                      {/* Gateway Password / Secret Key with Eye toggle */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">Merchant Key / Secret Password</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted">
                            <FaKey />
                          </span>
                          <input
                            type={showGatewayPass ? "text" : "password"}
                            {...register("gateway_password")}
                            className="form-control"
                            placeholder="••••••••••••"
                          />
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            onClick={() => setShowGatewayPass(!showGatewayPass)}
                            title={showGatewayPass ? "Hide" : "Show"}
                          >
                            {showGatewayPass ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 4: Web3 Crypto Wallet */}
                <div className="col-12 col-lg-6">
                  <div className="card shadow-sm border-0 h-100 rounded-3">
                    <div className="card-header bg-white border-bottom p-3 d-flex align-items-center gap-2">
                      <div className="p-2 bg-warning-subtle text-warning rounded-2">
                        <FaWallet size={18} />
                      </div>
                      <div>
                        <h5 className="mb-0 fw-bold text-dark fs-3">Decentralized Web3 Wallet</h5>
                        <span className="text-muted fs-1">Blockchain address for crypto payouts & smart contracts</span>
                      </div>
                    </div>

                    <div className="card-body p-4">
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark fs-2">Public Wallet / Contract Address</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted">
                            <FaWallet />
                          </span>
                          <textarea
                            rows={3}
                            {...register("wallet_address")}
                            className="form-control font-monospace fs-2"
                            placeholder="0x71C...9B3 or USDT/TRX wallet address"
                          />
                        </div>
                        <small className="text-muted fs-1 mt-1 d-block">
                          Enter Ethereum (ERC-20), Tron (TRC-20), Bitcoin or Solana network address.
                        </small>
                      </div>

                      <div className="alert alert-warning border-0 p-3 rounded-3 d-flex align-items-start gap-2 mb-0">
                        <FaShieldAlt className="text-warning mt-1 flex-shrink-0" size={16} />
                        <div className="fs-1 text-dark">
                          <strong>Security Notice:</strong> Only input public addresses here. Never store raw private keys or seed phrases in project general credentials.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className="col-12">
                  <div className="card shadow-sm border-0 rounded-3 bg-light">
                    <div className="card-body p-3 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
                      <div className="text-muted fs-2">
                        Changes will immediately synchronize across enterprise member & administrative dashboards.
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <Link
                          to="/project/projects-credentials"
                          className="btn btn-outline-secondary px-4 fw-semibold"
                        >
                          Cancel
                        </Link>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="btn btn-primary px-4 fw-semibold shadow-sm d-flex align-items-center gap-2"
                        >
                          {submitting ? (
                            <>
                              <span className="spinner-border spinner-border-sm" role="status"></span> Saving...
                            </>
                          ) : (
                            <>
                              <FaSave /> Update Credentials
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default EditCredentails;
