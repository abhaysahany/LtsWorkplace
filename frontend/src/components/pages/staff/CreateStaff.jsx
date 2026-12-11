import React, { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { addNewStaff } from "../../../services/AuthServices";
import {
  FaUserPlus,
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaBuilding,
  FaMapMarkerAlt,
  FaBriefcase,
  FaCalendarAlt,
  FaShieldAlt,
  FaCheckCircle,
  FaIdBadge,
} from "react-icons/fa";
import toast from "react-hot-toast";

const CreateStaff = () => {
  const [showPassword, setShowPassword] = useState(false);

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
      mobile: "",
      email: "",
      password: "",
      hire_date: new Date().toISOString().split("T")[0],
      department: "Website Development",
      place: "Meerut",
      type: "Full Time",
      address: "",
    },
  });

  const navigate = useNavigate();

  // Watch fields for live profile preview card
  const watchedName = watch("name");
  const watchedEmail = watch("email");
  const watchedDept = watch("department");
  const watchedPlace = watch("place");
  const watchedType = watch("type");
  const watchedDate = watch("hire_date");

  const getInitials = (name) => {
    if (!name) return "EMP";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const onSubmit = async (data) => {
    try {
      const response = await addNewStaff(data);
      if (response.data && response.data.status === 200) {
        toast.success("Staff member created successfully!");
        reset();
        navigate("/staff/staff-details");
      } else {
        toast.error("Failed to create staff member");
      }
    } catch (error) {
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setError(field, { message: errs[field][0] });
        });
        toast.error("Please resolve the validation errors");
      } else {
        toast.error(error.response?.data?.message || "Error creating staff");
      }
    }
  };

  const generateRandomPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$";
    let pass = "";
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    reset((prev) => ({ ...prev, password: pass }));
    toast.success("Random password generated!");
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* ERP Executive Command Header */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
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
                    <FaUserPlus className="text-primary fs-5" style={{ color: "#818cf8" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Onboarding & Provisioning</h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">HR ERP</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Register employee profile, configure corporate placement, credentials, and identity credentials
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/staff/staff-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaArrowLeft className="fs-1" /> Directory
                  </Link>
                  <Link
                    to="/staff/permissions"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaShieldAlt className="fs-1 text-primary" /> Permission Center
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Main Form Column (Left) */}
            <div className="col-12 col-xl-8">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* 1. Account & Personal Identity */}
                <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center bg-primary-subtle text-primary"
                        style={{ width: "32px", height: "32px", fontSize: "14px" }}
                      >
                        <FaUser />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 text-dark">Personal Identity & Login Credentials</h6>
                        <small className="text-muted">Basic profile details and authentication access</small>
                      </div>
                    </div>
                    <span className="badge bg-light text-secondary border">Step 1 of 2</span>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      {/* Name */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Full Name <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaUser />
                          </span>
                          <input
                            type="text"
                            {...register("name", {
                              required: "Full name is required",
                            })}
                            className={`form-control border-start-0 ps-0 ${errors.name ? "is-invalid" : ""}`}
                            placeholder="e.g. Johnathan Doe"
                          />
                        </div>
                        {errors.name && (
                          <div className="text-danger fs-1 mt-1">{errors.name.message}</div>
                        )}
                      </div>

                      {/* Mobile */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Mobile Number <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaPhone />
                          </span>
                          <input
                            type="tel"
                            {...register("mobile", {
                              required: "Mobile number is required",
                              minLength: {
                                value: 10,
                                message: "Must be at least 10 digits",
                              },
                            })}
                            className={`form-control border-start-0 ps-0 ${errors.mobile ? "is-invalid" : ""}`}
                            placeholder="e.g. 9876543210"
                          />
                        </div>
                        {errors.mobile && (
                          <div className="text-danger fs-1 mt-1">{errors.mobile.message}</div>
                        )}
                      </div>

                      {/* Email */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Work Email (Login ID) <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaEnvelope />
                          </span>
                          <input
                            type="email"
                            {...register("email", {
                              required: "Email is required",
                              pattern: {
                                value: /^\S+@\S+$/i,
                                message: "Please enter a valid email address",
                              },
                            })}
                            className={`form-control border-start-0 ps-0 ${errors.email ? "is-invalid" : ""}`}
                            placeholder="e.g. john.doe@company.com"
                          />
                        </div>
                        {errors.email && (
                          <div className="text-danger fs-1 mt-1">{errors.email.message}</div>
                        )}
                      </div>

                      {/* Password */}
                      <div className="col-12 col-md-6">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <label className="form-label fw-semibold text-dark fs-2 mb-0">
                            Account Password <span className="text-danger">*</span>
                          </label>
                          <button
                            type="button"
                            onClick={generateRandomPassword}
                            className="btn btn-link p-0 text-primary fs-1 text-decoration-none"
                          >
                            ⚡ Auto-Generate
                          </button>
                        </div>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaLock />
                          </span>
                          <input
                            type={showPassword ? "text" : "password"}
                            {...register("password", {
                              required: "Password is required",
                              minLength: {
                                value: 6,
                                message: "Password must be at least 6 characters",
                              },
                            })}
                            className={`form-control border-start-0 border-end-0 ps-0 ${errors.password ? "is-invalid" : ""}`}
                            placeholder="Create secure access key"
                          />
                          <button
                            type="button"
                            className="input-group-text bg-light border-start-0 text-muted"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{ cursor: "pointer" }}
                            title={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                        {errors.password && (
                          <div className="text-danger fs-1 mt-1">{errors.password.message}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Organizational Placement & Contract Details */}
                <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center bg-info-subtle text-info"
                        style={{ width: "32px", height: "32px", fontSize: "14px" }}
                      >
                        <FaBuilding />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 text-dark">Corporate Placement & Contract</h6>
                        <small className="text-muted">Department assignment, branch office, and contract terms</small>
                      </div>
                    </div>
                    <span className="badge bg-light text-secondary border">Step 2 of 2</span>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      {/* Department */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          <FaBuilding className="text-muted me-1" /> Department
                        </label>
                        <select
                          className="form-select bg-light border"
                          {...register("department")}
                        >
                          <option value="Website Development">Website Development</option>
                          <option value="App Development">App Development</option>
                          <option value="API Development">API Development</option>
                          <option value="Marketing">Marketing</option>
                          <option value="Management">Management</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </div>

                      {/* Office Location */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          <FaMapMarkerAlt className="text-muted me-1" /> Office Branch
                        </label>
                        <select
                          className="form-select bg-light border"
                          {...register("place")}
                        >
                          <option value="Meerut">Meerut Branch</option>
                          <option value="Khurja">Khurja Branch</option>
                        </select>
                      </div>

                      {/* Employment Type */}
                      <div className="col-12 col-md-4">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          <FaBriefcase className="text-muted me-1" /> Employment Type
                        </label>
                        <select
                          className="form-select bg-light border"
                          {...register("type")}
                        >
                          <option value="Full Time">Full Time</option>
                          <option value="Part Time">Part Time</option>
                          <option value="Intern">Internship</option>
                          <option value="Contract">Contractor</option>
                        </select>
                      </div>

                      {/* Hire Date */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          <FaCalendarAlt className="text-muted me-1" /> Hire / Joining Date <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          {...register("hire_date", {
                            required: "Hire date is required",
                          })}
                          className={`form-control bg-light border ${errors.hire_date ? "is-invalid" : ""}`}
                        />
                        {errors.hire_date && (
                          <div className="text-danger fs-1 mt-1">{errors.hire_date.message}</div>
                        )}
                      </div>

                      {/* Residential Address / Location Notes */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Residential Address / City
                        </label>
                        <input
                          type="text"
                          {...register("address")}
                          className="form-control bg-light border"
                          placeholder="e.g. Sector 4, Meerut, UP"
                        />
                      </div>

                      {/* Workspace Role & Panel Privileges */}
                      <div className="col-12 mt-3">
                        <label className="form-label fw-semibold text-dark fs-2 mb-2">
                          Member Panel Privileges
                        </label>
                        <div className="row g-3">
                          <div className="col-12 col-md-6">
                            <div className="p-3 bg-light rounded-3 border h-100">
                              <div className="form-check form-switch d-flex align-items-center gap-2">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  role="switch"
                                  id="createProjectPermSwitch"
                                  {...register("can_manage_projects")}
                                  style={{ cursor: "pointer", width: "2.5rem", height: "1.25rem" }}
                                />
                                <label
                                  className="form-check-label fw-bold text-dark mb-0 ms-2"
                                  htmlFor="createProjectPermSwitch"
                                  style={{ cursor: "pointer" }}
                                >
                                  Project Management Power
                                </label>
                              </div>
                              <p className="fs-1 text-muted mb-0 mt-1 ms-5">
                                Allow member to create and edit projects in their member panel.
                              </p>
                            </div>
                          </div>

                          <div className="col-12 col-md-6">
                            <div className="p-3 bg-light rounded-3 border h-100">
                              <div className="form-check form-switch d-flex align-items-center gap-2">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  role="switch"
                                  id="createHostingPermSwitch"
                                  {...register("can_manage_hostings")}
                                  style={{ cursor: "pointer", width: "2.5rem", height: "1.25rem" }}
                                />
                                <label
                                  className="form-check-label fw-bold text-dark mb-0 ms-2"
                                  htmlFor="createHostingPermSwitch"
                                  style={{ cursor: "pointer" }}
                                >
                                  Hosting & Domains Power
                                </label>
                              </div>
                              <p className="fs-1 text-muted mb-0 mt-1 ms-5">
                                Allow member to create, edit, and manage hosting servers & domains.
                              </p>
                            </div>
                          </div>
                        </div>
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
                      to="/staff/staff-details"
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
                          <FaCheckCircle /> Complete Onboarding
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Side Information Column (Right) */}
            <div className="col-12 col-xl-4">
              {/* 1. Live Identity Preview Card */}
              <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                <div
                  className="p-4 text-center text-white"
                  style={{
                    background: "linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)",
                  }}
                >
                  <div
                    className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center fw-bold shadow"
                    style={{
                      width: "76px",
                      height: "76px",
                      backgroundColor: "#fff",
                      color: "#4f46e5",
                      fontSize: "24px",
                      border: "3px solid rgba(255, 255, 255, 0.4)",
                    }}
                  >
                    {getInitials(watchedName)}
                  </div>
                  <h5 className="fw-bold text-white mb-1">
                    {watchedName || "New Staff Member"}
                  </h5>
                  <p className="text-white-50 fs-2 mb-2">
                    {watchedEmail || "staff.member@company.com"}
                  </p>
                  <div className="d-flex align-items-center justify-content-center gap-2">
                    <span className="badge bg-white text-primary rounded-pill px-3 py-1 fw-semibold">
                      {watchedDept}
                    </span>
                    <span className="badge bg-white-50 text-white rounded-pill px-2 py-1">
                      {watchedType}
                    </span>
                  </div>
                </div>

                <div className="card-body p-4 bg-white">
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Office Branch</span>
                    <span className="fw-semibold text-dark fs-2">{watchedPlace} Office</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Effective Joining</span>
                    <span className="fw-semibold text-dark fs-2">{watchedDate || "Immediate"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Account Status</span>
                    <span className="badge bg-success-subtle text-success">Active Upon Creation</span>
                  </div>
                  <div className="d-flex justify-content-between py-2">
                    <span className="text-muted fs-2">Initial Permissions</span>
                    <span className="badge bg-secondary-subtle text-secondary">Standard (Configurable)</span>
                  </div>
                </div>
              </div>

              {/* 2. Permission Matrix Info Card */}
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
                    <FaShieldAlt className="fs-4" />
                  </div>
                  <div>
                    <h6 className="fw-bold text-dark mb-1">Post-Creation Permission Control</h6>
                    <p className="text-muted fs-2 mb-3">
                      Project creation and operational permissions are decoupled from creation. Once onboarded, you can configure granular module access at any time.
                    </p>
                    <Link
                      to="/staff/permissions"
                      className="btn btn-sm btn-outline-primary rounded-pill d-inline-flex align-items-center gap-1"
                    >
                      <FaShieldAlt /> Open Permission Matrix
                    </Link>
                  </div>
                </div>
              </div>

              {/* 3. Onboarding Protocol Checklist */}
              <div className="card border-0 shadow-sm rounded-4 p-4">
                <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                  <FaIdBadge className="text-primary" /> ERP Provisioning Checklist
                </h6>
                <ul className="list-unstyled mb-0 d-flex flex-column gap-3">
                  <li className="d-flex align-items-center gap-2 fs-2 text-muted">
                    <FaCheckCircle className="text-success fs-3" />
                    <span>Auto-generate unique Employee ID (`userid`)</span>
                  </li>
                  <li className="d-flex align-items-center gap-2 fs-2 text-muted">
                    <FaCheckCircle className="text-success fs-3" />
                    <span>Create initial Salary Rate record (`staff_salary_rates`)</span>
                  </li>
                  <li className="d-flex align-items-center gap-2 fs-2 text-muted">
                    <FaCheckCircle className="text-success fs-3" />
                    <span>Provision Member Portal access (`localhost:5174`)</span>
                  </li>
                  <li className="d-flex align-items-center gap-2 fs-2 text-muted">
                    <FaCheckCircle className="text-success fs-3" />
                    <span>Ready for KYC document upload & verification</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default CreateStaff;
