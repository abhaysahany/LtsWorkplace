import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { loadCredentials, updateCredentialData } from "../../../services/AuthServices";
import {
  FaKey,
  FaArrowLeft,
  FaServer,
  FaCreditCard,
  FaWallet,
  FaEnvelope,
  FaLock,
  FaSave,
  FaShieldAlt,
  FaGlobe,
} from "react-icons/fa";
import toast from "react-hot-toast";

const EditCredentails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [creads, setCreads] = useState(null);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const loadCreadsData = async (vaultId) => {
    try {
      setLoading(true);
      const response = await loadCredentials(vaultId);
      if (response.data && response.data.status === 200) {
        const c = response.data.cread;
        setCreads(c);
        reset({
          name: c.project?.name || c.name || "",
          email: c.email || "",
          email_password: c.email_password || "",
          hosting_password: c.hosting_password || "",
          login_type: c.login_type || "Standard",
          hosting: c.hosting || "",
          gateway: c.gateway || "",
          gateway_email: c.gateway_email || "",
          gateway_password: c.gateway_password || "",
          wallet_address: c.wallet_address || "",
        });
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load credentials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCreadsData(id);
  }, [id]);

  const onSubmit = async (data) => {
    try {
      const response = await updateCredentialData(data, id);
      if (response.data && (response.data.status === 200 || response.data.status === 201)) {
        toast.success(response.data.message || "Security vault keys updated successfully!");
        loadCreadsData(id);
      } else {
        toast.error("Failed to update vault credentials");
      }
    } catch (error) {
      toast.error("Error saving credentials");
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="body-wrapper">
          <div className="container-fluid py-5 text-center">
            <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
            <p className="text-muted">Loading vault records...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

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
                      <h4 className="mb-0 fw-bold text-white">
                        Edit Security Vault — {creads?.project?.name || creads?.name || `Ref #${id}`}
                      </h4>
                      <span className="badge bg-success px-2 py-1 fs-1 rounded-pill">Encrypted</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Update system credentials, server logins, payment gateway tokens & crypto settlement wallets
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/user/projects/project-credentials"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaArrowLeft className="fs-1" /> Vault Keyring
                  </Link>
                  <Link
                    to="/user/projects/project-details"
                    className="btn btn-sm btn-light rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaGlobe className="fs-1 text-primary me-1" /> Portfolio
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="row g-4 mb-4">
              {/* 1. System Login Credentials */}
              <div className="col-12 col-lg-6">
                <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                  <div className="card-header bg-white py-3 px-4 border-bottom">
                    <h6 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                      <FaEnvelope className="text-primary" /> Application Login Credentials
                    </h6>
                    <small className="text-muted">Master administrative access credentials</small>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">Project Name</label>
                        <input
                          type="text"
                          {...register("name")}
                          disabled
                          className="form-control bg-light border"
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">Login Email</label>
                        <input
                          type="text"
                          {...register("email")}
                          className="form-control bg-light border"
                          placeholder="admin@domain.com"
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">Login Password</label>
                        <input
                          type="text"
                          {...register("email_password")}
                          className="form-control bg-light border font-monospace"
                          placeholder="Password"
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">Authentication Mode</label>
                        <select className="form-select bg-light border" {...register("login_type")}>
                          <option value="Direct Login">Direct Login</option>
                          <option value="2FA Login">2FA Login</option>
                          <option value="Google Login">Google Login</option>
                          <option value="Password">Standard Password</option>
                          <option value="OTP">Mobile OTP</option>
                          <option value="OAuth">OAuth 2.0</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Server & Hosting Infrastructure */}
              <div className="col-12 col-lg-6">
                <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                  <div className="card-header bg-white py-3 px-4 border-bottom">
                    <h6 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                      <FaServer className="text-info" /> Server & Hosting Infrastructure
                    </h6>
                    <small className="text-muted">cPanel, AWS, VPS, SSH or cloud console credentials</small>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">Hosting Provider / Server IP</label>
                        <input
                          type="text"
                          {...register("hosting")}
                          className="form-control bg-light border"
                          placeholder="e.g. AWS EC2 / DigitalOcean / 192.168.1.1"
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">Hosting / Root Password</label>
                        <input
                          type="text"
                          {...register("hosting_password")}
                          className="form-control bg-light border font-monospace"
                          placeholder="Server access password / SSH key"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Payment Gateway Credentials */}
              <div className="col-12 col-lg-6">
                <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                  <div className="card-header bg-white py-3 px-4 border-bottom">
                    <h6 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                      <FaCreditCard className="text-warning" /> Payment Gateway & API Tokens
                    </h6>
                    <small className="text-muted">Merchant IDs, API secrets, and webhook credentials</small>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">Gateway Provider</label>
                        <input
                          type="text"
                          {...register("gateway")}
                          className="form-control bg-light border"
                          placeholder="e.g. Razorpay, Stripe, Cashfree, PayPal"
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">Merchant Email</label>
                        <input
                          type="text"
                          {...register("gateway_email")}
                          className="form-control bg-light border"
                          placeholder="merchant@domain.com"
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">API Secret / Password</label>
                        <input
                          type="text"
                          {...register("gateway_password")}
                          className="form-control bg-light border font-monospace"
                          placeholder="Secret Key"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Crypto Settlement Wallets */}
              <div className="col-12 col-lg-6">
                <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                  <div className="card-header bg-white py-3 px-4 border-bottom">
                    <h6 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                      <FaWallet className="text-success" /> Crypto Settlement Addresses
                    </h6>
                    <small className="text-muted">USDT TRC20/ERC20, BTC or Web3 public payout addresses</small>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">Public Wallet Deposit Address</label>
                      <textarea
                        rows="3"
                        {...register("wallet_address")}
                        className="form-control bg-light border font-monospace fs-2"
                        placeholder="e.g. 0x71C... or TXYZ..."
                      ></textarea>
                      <small className="text-muted fs-1 d-block mt-1">
                        Ensure correct network chain (TRC-20 / ERC-20 / BEP-20) is verified before transactions.
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Bar */}
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center justify-content-between">
              <Link to="/user/projects/project-credentials" className="btn btn-outline-secondary px-4 rounded-pill">
                Back to Vault
              </Link>
              <button
                type="submit"
                className="btn btn-primary px-4 rounded-pill shadow-sm d-flex align-items-center gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                    Saving Vault...
                  </>
                ) : (
                  <>
                    <FaSave /> Save Security Keys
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

export default EditCredentails;
