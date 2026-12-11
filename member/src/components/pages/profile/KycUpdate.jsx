import React, { useContext, useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { AuthContext } from "../../../services/Auth";
import { useForm } from "react-hook-form";
import { apiUrl } from "../../../config";
import {
  fetchStaffKycData,
  updateStaffKYC,
  updateStaffProfile,
} from "../../../services/AuthServices";
import toast from "react-hot-toast";

import "filepond/dist/filepond.min.css";
import FilePondPluginImageExifOrientation from "filepond-plugin-image-exif-orientation";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import { FilePond, registerPlugin } from "react-filepond";

registerPlugin(
  FilePondPluginImageExifOrientation,
  FilePondPluginImagePreview,
  FilePondPluginFileValidateType,
);

// Add animations
const styles = `
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }
  
  .hover-shadow {
    transition: all 0.3s ease !important;
  }
  
  .hover-shadow:hover {
    box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.175) !important;
    transform: translateY(-2px);
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .card {
    animation: slideIn 0.5s ease-out;
  }
`;

// Inject styles
if (typeof document !== "undefined") {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

const KycUpdate = () => {
  const { staff, updateStaff } = useContext(AuthContext);
  const [kycData, setKycData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [files, setFiles] = useState([]);
  const [aadharFrontFile, setAadharFrontFile] = useState([]);
  const [aadharBackFile, setAadharBackFile] = useState([]);
  const [panFile, setPanFile] = useState([]);
  const [bankFile, setBankFile] = useState([]);
  const [fileErrors, setFileErrors] = useState({});
  const {
    register,
    handleSubmit,
    formState: { errors },
    setErrors,
    reset,
  } = useForm();

  const validateFiles = () => {
    const newErrors = {};

    if (!aadharFrontFile || aadharFrontFile.length === 0) {
      newErrors.aadharFront = "Aadhar Front document is required";
    }

    if (!aadharBackFile || aadharBackFile.length === 0) {
      newErrors.aadharBack = "Aadhar Back document is required";
    }

    setFileErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const updateKycData = async (data) => {
    // Validate files first
    if (!validateFiles()) {
      toast.error("Please upload all required documents");
      return;
    }

    setLoading(true);

    data.aadhar_front = aadharFrontFile[0]?.file || null;
    data.aadhar_back = aadharBackFile[0]?.file || null;
    console.log(data);
    try {
      const response = await updateStaffKYC(data, staff.data.id);
      console.log(response.data);
      updateStaff(response.data.staff);
      setKycData(response.data.data);
      toast.success(
        response.data.message || "Kyc Details updated successfully",
      );
      setLoading(false);
    } catch (error) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Failed to update Kyc Details",
      );
      setLoading(false);
    }
  };

  const fetchKycData = async () => {
    try {
      const response = await fetchStaffKycData(staff.data.id);
      console.log("KYC Data Response:", response.data);

      if (response.data.status == 200) {
        setKycData(response.data.data);

        const isApproved = staff.data.kyc_status == 1 ? true : false;
        setIsVerified(isApproved);
      }
      setLoading(false);
    } catch (error) {
      console.log("Error fetching KYC:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    staff.data.kyc_status === 1 && fetchKycData();
  }, []);
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">Staff KYC</h4>
                  <nav aria-label="breadcrumb" className="ms-auto">
                    <ol className="breadcrumb">
                      <li className="breadcrumb-item d-flex align-items-center">
                        <span className="text-muted text-decoration-none d-flex">
                          <iconify-icon
                            icon="solar:home-2-line-duotone"
                            className="fs-6"
                          >
                            <template shadowrootmode="open">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1em"
                                height="1em"
                                viewBox="0 0 24 24"
                              >
                                <g
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                >
                                  <path
                                    d="M2 12.204c0-2.289 0-3.433.52-4.381c.518-.949 1.467-1.537 3.364-2.715l2-1.241C9.889 2.622 10.892 2 12 2s2.11.622 4.116 1.867l2 1.241c1.897 1.178 2.846 1.766 3.365 2.715S22 9.915 22 12.203v1.522c0 3.9 0 5.851-1.172 7.063S17.771 22 14 22h-4c-3.771 0-5.657 0-6.828-1.212S2 17.626 2 13.725z"
                                    opacity=".5"
                                  ></path>
                                  <path
                                    strokeLinecap="round"
                                    d="M12 15v3"
                                  ></path>
                                </g>
                              </svg>
                            </template>
                          </iconify-icon>
                        </span>
                      </li>
                      <li className="breadcrumb-item">
                        <Link
                          to="/staff/profile-details"
                          className="text-decoration-none"
                        >
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            Profile Details
                          </span>
                        </Link>
                      </li>
                    </ol>
                  </nav>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header d-flex bg-primary align-items-center gap-2">
              <span className="card-title d-block text-white">
                KYC Update Form
              </span>
            </div>

            <div className="card-body">
              <div className="row">
                {staff.data.kyc_status == 0 ? (
                  <div className="col-12">
                    <div className="card w-100 border position-relative overflow-hidden mb-0">
                      <div className="card-body p-4">
                        <h4 className="card-title">KYC Details</h4>
                        <p className="card-subtitle mb-4">
                          Complete your KYC information for profile verification
                        </p>
                        <form
                          onSubmit={handleSubmit(updateKycData)}
                          encType="multipart/form-data"
                        >
                          {/* KYC Documents Section */}
                          <div className="mb-4">
                            <div className="d-flex align-items-center gap-2 mb-3">
                              <iconify-icon
                                icon="solar:document-linear"
                                className="fs-6 text-success"
                              ></iconify-icon>
                              <h5 className="mb-0">KYC Documents</h5>
                            </div>
                            <hr className="mb-3" />
                            <div className="row">
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    Aadhar Number{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    className={`form-control ${
                                      errors.aadhar_number ? "is-invalid" : ""
                                    }`}
                                    {...register("aadhar_number", {
                                      required: "Aadhar number is required",
                                      pattern: {
                                        value: /^[0-9]{12}$/,
                                        message: "Aadhar must be 12 digits",
                                      },
                                    })}
                                    placeholder="Enter 12-digit Aadhar Number"
                                    maxLength="12"
                                  />
                                  {errors.aadhar_number && (
                                    <div className="invalid-feedback d-block">
                                      {errors.aadhar_number.message}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    PAN Number{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    className={`form-control ${
                                      errors.pan_number ? "is-invalid" : ""
                                    }`}
                                    {...register("pan_number", {
                                      required: "PAN number is required",
                                      pattern: {
                                        value: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                                        message: "Invalid PAN format",
                                      },
                                    })}
                                    placeholder="Enter PAN (e.g., ABCDE1234F)"
                                    maxLength="10"
                                  />
                                  {errors.pan_number && (
                                    <div className="invalid-feedback d-block">
                                      {errors.pan_number.message}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Bank Details Section */}
                          <div className="mb-4">
                            <div className="d-flex align-items-center gap-2 mb-3">
                              <iconify-icon
                                icon="solar:wallet-linear"
                                className="fs-6 text-info"
                              ></iconify-icon>
                              <h5 className="mb-0">Bank Details</h5>
                            </div>
                            <hr className="mb-3" />
                            <div className="row">
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    Bank Name{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    className={`form-control ${
                                      errors.bank_name ? "is-invalid" : ""
                                    }`}
                                    {...register("bank_name", {
                                      required: "Bank name is required",
                                    })}
                                    placeholder="Enter Bank Name"
                                  />
                                  {errors.bank_name && (
                                    <div className="invalid-feedback d-block">
                                      {errors.bank_name.message}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    Account Holder Name{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    className={`form-control ${
                                      errors.account_holder_name
                                        ? "is-invalid"
                                        : ""
                                    }`}
                                    {...register("account_holder_name", {
                                      required:
                                        "Account holder name is required",
                                    })}
                                    placeholder="Enter Account Holder Name"
                                  />
                                  {errors.account_holder_name && (
                                    <div className="invalid-feedback d-block">
                                      {errors.account_holder_name.message}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    Account Number{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    className={`form-control ${
                                      errors.bank_account ? "is-invalid" : ""
                                    }`}
                                    {...register("bank_account", {
                                      required: "Bank account is required",
                                    })}
                                    placeholder="Enter Bank Account Number"
                                  />
                                  {errors.bank_account && (
                                    <div className="invalid-feedback d-block">
                                      {errors.bank_account.message}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    IFSC Code{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    className={`form-control ${
                                      errors.ifsc_code ? "is-invalid" : ""
                                    }`}
                                    {...register("ifsc_code", {
                                      required: "IFSC code is required",
                                    })}
                                    placeholder="Enter IFSC Code"
                                  />
                                  {errors.ifsc_code && (
                                    <div className="invalid-feedback d-block">
                                      {errors.ifsc_code.message}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    UPI ID{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    className={`form-control ${
                                      errors.upi_id ? "is-invalid" : ""
                                    }`}
                                    {...register("upi_id", {
                                      required: "UPI ID is required",
                                      pattern: {
                                        value: /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/,
                                        message:
                                          "Invalid UPI format (e.g., name@upi)",
                                      },
                                    })}
                                    placeholder="Enter UPI ID (e.g., name@upi)"
                                  />
                                  {errors.upi_id && (
                                    <div className="invalid-feedback d-block">
                                      {errors.upi_id.message}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Aadhar Documents Section */}
                          <div className="mb-4">
                            <div className="d-flex align-items-center gap-2 mb-3">
                              <iconify-icon
                                icon="solar:card-linear"
                                className="fs-6 text-warning"
                              ></iconify-icon>
                              <h5 className="mb-0">Aadhar Documents</h5>
                            </div>
                            <hr className="mb-3" />
                            <div className="row">
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    Aadhar Front{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <div
                                    className={`border-2 border-dashed rounded p-3 ${
                                      fileErrors.aadharFront
                                        ? "bg-danger-subtle border-danger"
                                        : "bg-light"
                                    }`}
                                  >
                                    <FilePond
                                      acceptedFileTypes={[
                                        "image/jpeg",
                                        "image/jpg",
                                        "image/png",
                                        "application/pdf",
                                      ]}
                                      credits={false}
                                      files={aadharFrontFile}
                                      onupdatefiles={setAadharFrontFile}
                                      allowMultiple={false}
                                      maxFiles={1}
                                      labelIdle='<div style="font-size: 12px;">Aadhar Front<br/>Drag & drop or Browse</div>'
                                    />
                                  </div>
                                  {fileErrors.aadharFront && (
                                    <div
                                      className="invalid-feedback d-block"
                                      style={{ color: "#dc3545" }}
                                    >
                                      {fileErrors.aadharFront}
                                    </div>
                                  )}
                                  <small className="text-muted d-block mt-2">
                                    JPG, PNG, PDF (Max 5MB)
                                  </small>
                                </div>
                              </div>
                              <div className="col-lg-6">
                                <div className="mb-3">
                                  <label className="form-label">
                                    Aadhar Back{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <div
                                    className={`border-2 border-dashed rounded p-3 ${
                                      fileErrors.aadharBack
                                        ? "bg-danger-subtle border-danger"
                                        : "bg-light"
                                    }`}
                                  >
                                    <FilePond
                                      acceptedFileTypes={[
                                        "image/jpeg",
                                        "image/jpg",
                                        "image/png",
                                        "application/pdf",
                                      ]}
                                      credits={false}
                                      files={aadharBackFile}
                                      onupdatefiles={setAadharBackFile}
                                      allowMultiple={false}
                                      maxFiles={1}
                                      labelIdle='<div style="font-size: 12px;">Aadhar Back<br/>Drag & drop or Browse</div>'
                                    />
                                  </div>
                                  {fileErrors.aadharBack && (
                                    <div
                                      className="invalid-feedback d-block"
                                      style={{ color: "#dc3545" }}
                                    >
                                      {fileErrors.aadharBack}
                                    </div>
                                  )}
                                  <small className="text-muted d-block mt-2">
                                    JPG, PNG, PDF (Max 5MB)
                                  </small>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="col-12">
                            <div className="d-flex align-items-center justify-content-end gap-3 mt-4 pt-3 border-top">
                              <button
                                className="btn btn-outline-secondary"
                                type="button"
                                onClick={() => reset()}
                              >
                                Reset
                              </button>
                              <button className="btn btn-primary" type="submit">
                                <iconify-icon
                                  icon="solar:check-read-linear"
                                  className="me-2"
                                ></iconify-icon>
                                Update KYC
                              </button>
                            </div>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="col-12">
                    <div className="row">
                      {/* KYC Status Header */}
                      <div className="col-12 mb-4">
                        <div
                          className="card border-0 shadow-lg"
                          style={{
                            background:
                              "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                          }}
                        >
                          <div className="card-body p-5">
                            <div className="text-center text-white">
                              <div className="mb-4">
                                <iconify-icon
                                  icon="solar:check-circle-bold"
                                  style={{
                                    fontSize: "64px",
                                    animation: "pulse 2s infinite",
                                  }}
                                ></iconify-icon>
                              </div>
                              <h2 className="mb-2 fw-bold">
                                KYC {kycData.status}
                              </h2>
                              <p className="fs-6 text-white mb-0">
                                Your Know Your Customer verification is complete
                                and {kycData.status}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* KYC Details Cards */}
                      <div className="col-lg-6 mb-4">
                        <div
                          className="card h-100 border-0 shadow-sm hover-shadow transition"
                          style={{
                            transition: "all 0.3s ease",
                          }}
                        >
                          <div className="card-body p-4">
                            <div className="d-flex align-items-center gap-3 mb-4">
                              <div className="rounded-circle bg-success-subtle p-3">
                                <iconify-icon
                                  icon="solar:document-bold"
                                  className="fs-5 text-success"
                                ></iconify-icon>
                              </div>
                              <h5 className="mb-0">KYC Documents</h5>
                            </div>
                            <div className="vstack gap-3">
                              <div className="d-flex align-items-center justify-content-between p-3 bg-light rounded">
                                <div className="d-flex align-items-center gap-2">
                                  <iconify-icon
                                    icon="solar:check-circle-linear"
                                    className="fs-5 text-success"
                                  ></iconify-icon>
                                  <span className="fw-medium">
                                    Aadhar Number
                                  </span>
                                </div>
                                <span className="badge bg-success-subtle text-success">
                                  Verified
                                </span>
                              </div>
                              <div className="p-3 bg-light rounded">
                                <small className="text-muted d-block mb-1">
                                  Aadhar No.
                                </small>
                                <p className="mb-0 fw-bold fs-6">
                                  {kycData?.aadhar_number
                                    ?.slice(-4)
                                    .padStart(12, "*")}
                                </p>
                              </div>
                              <div className="d-flex align-items-center justify-content-between p-3 bg-light rounded">
                                <div className="d-flex align-items-center gap-2">
                                  <iconify-icon
                                    icon="solar:check-circle-linear"
                                    className="fs-5 text-success"
                                  ></iconify-icon>
                                  <span className="fw-medium">PAN Number</span>
                                </div>
                                <span className="badge bg-success-subtle text-success">
                                  Verified
                                </span>
                              </div>
                              <div className="p-3 bg-light rounded">
                                <small className="text-muted d-block mb-1">
                                  PAN No.
                                </small>
                                <p className="mb-0 fw-bold fs-6">
                                  {kycData?.pan_number}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bank Details Card */}
                      <div className="col-lg-6 mb-4">
                        <div className="card h-100 border-0 shadow-sm hover-shadow transition">
                          <div className="card-body p-4">
                            <div className="d-flex align-items-center gap-3 mb-4">
                              <div className="rounded-circle bg-info-subtle p-3">
                                <iconify-icon
                                  icon="solar:wallet-bold"
                                  className="fs-5 text-info"
                                ></iconify-icon>
                              </div>
                              <h5 className="mb-0">Bank Details</h5>
                            </div>
                            <div className="vstack gap-3">
                              <div className="p-3 bg-light rounded">
                                <small className="text-muted d-block mb-1">
                                  Bank Name
                                </small>
                                <p className="mb-0 fw-bold fs-6">
                                  {kycData?.bank_name}
                                </p>
                              </div>
                              <div className="p-3 bg-light rounded">
                                <small className="text-muted d-block mb-1">
                                  Account Holder
                                </small>
                                <p className="mb-0 fw-bold fs-6">
                                  {kycData?.account_holder_name}
                                </p>
                              </div>
                              <div className="p-3 bg-light rounded">
                                <small className="text-muted d-block mb-1">
                                  Account Number
                                </small>
                                <p className="mb-0 fw-bold fs-6">
                                  {kycData?.bank_account
                                    ?.slice(-4)
                                    .padStart(
                                      kycData?.bank_account?.length,
                                      "*",
                                    )}
                                </p>
                              </div>
                              <div className="row g-3">
                                <div className="col-6">
                                  <div className="p-3 bg-light rounded">
                                    <small className="text-muted d-block mb-1">
                                      IFSC Code
                                    </small>
                                    <p className="mb-0 fw-bold fs-6">
                                      {kycData?.ifsc_code}
                                    </p>
                                  </div>
                                </div>
                                <div className="col-6">
                                  <div className="p-3 bg-light rounded">
                                    <small className="text-muted d-block mb-1">
                                      UPI ID
                                    </small>
                                    <p className="mb-0 fw-bold fs-6">
                                      {kycData?.upi_id}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Verification Info Card */}
                      <div className="col-12">
                        <div className="card border-0 shadow-sm bg-success-subtle">
                          <div className="card-body p-4">
                            <div className="row align-items-center">
                              <div className="col-auto">
                                <div className="rounded-circle bg-success bg-opacity-10 p-4">
                                  <iconify-icon
                                    icon="solar:verified-check-bold"
                                    className="fs-3 text-success"
                                  ></iconify-icon>
                                </div>
                              </div>
                              <div className="col">
                                <h5 className="mb-1 text-success">
                                  Verification Approved
                                </h5>
                                <p className="mb-0 text-success-emphasis fs-6">
                                  Your KYC details have been verified and
                                  approved on{" "}
                                  <span className="fw-bold">
                                    {kycData?.kyc_verified_at
                                      ? new Date(
                                          kycData.kyc_verified_at,
                                        ).toLocaleDateString("en-US", {
                                          year: "numeric",
                                          month: "long",
                                          day: "numeric",
                                        })
                                      : "N/A"}
                                  </span>
                                </p>
                              </div>
                              <div className="col-auto">
                                <span className="badge bg-success fs-6 px-3 py-2">
                                  <iconify-icon
                                    icon="solar:check-circle-linear"
                                    className="me-1"
                                  ></iconify-icon>
                                  {kycData.status}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Edit KYC Button */}
                      <div className="col-12 mt-4">
                        <div className="text-center">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => window.location.reload()}
                          >
                            <iconify-icon
                              icon="solar:refresh-linear"
                              className="me-2"
                            ></iconify-icon>
                            Update KYC Information
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default KycUpdate;
