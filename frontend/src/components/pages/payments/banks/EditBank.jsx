import React, { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { loadBank, updateBankData } from "../../../../services/AuthServices";
import toast from "react-hot-toast";
import EditQrcode from "./EditQrcode";
import {
  FaUniversity,
  FaMoneyBillWave,
  FaArrowLeft,
  FaSave,
  FaCheckCircle,
  FaBook,
  FaQrcode,
  FaShieldAlt,
  FaBuilding,
  FaUserCheck,
} from "react-icons/fa";

const EditBank = () => {
  const { bankid } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [bankData, setBankData] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm({
    defaultValues: {
      name: "",
      branch: "",
      account_no: "",
      holder: "",
      ifsc: "",
      upi_id: "",
      balance: "",
    },
  });

  const loadBankDetails = async () => {
    setLoading(true);
    try {
      const response = await loadBank(bankid);
      if (response.data && response.data.status === 200) {
        const b = response.data.bank;
        setBankData(b);
        reset({
          name: b.bank_name || "",
          branch: b.branch_name || "",
          account_no: b.account_number || "",
          holder: b.account_holder_name || "",
          ifsc: b.ifsc_code || "",
          upi_id: b.upi_id || "",
          balance: b.balance || "",
        });
      } else {
        toast.error("Failed to load account details");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error loading account details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBankDetails();
  }, [bankid]);

  const onSubmit = async (data) => {
    try {
      const response = await updateBankData(data, bankid);
      if (
        response.data &&
        (response.data.status === 200 || response.data.status === 201)
      ) {
        toast.success(response.data.message || "Account updated successfully");
        loadBankDetails();
      } else {
        toast.error("Failed to update account");
      }
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setError(field, { message: errs[field][0] });
        });
      }
      toast.error("Error saving account changes");
    }
  };

  const isCash =
    bankData?.bank_name?.toLowerCase().includes("cash") ||
    bankData?.account_type?.toLowerCase().includes("cash");

  if (loading) {
    return (
      <MainLayout>
        <div className="body-wrapper">
          <div className="container-fluid py-5 text-center">
            <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
            <p className="text-muted">Loading Treasury Account...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header */}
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
                    {isCash ? (
                      <FaMoneyBillWave className="text-warning fs-5" />
                    ) : (
                      <FaUniversity className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                    )}
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">
                        {bankData?.bank_name || "Account Profile"}
                      </h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">
                        {isCash ? "Cash Desk" : "Bank Account"}
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Holder: {bankData?.account_holder_name || "N/A"} | Balance: ₹
                      {parseFloat(bankData?.balance || 0).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to={`/banks/bank-statements/${bankid}`}
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaBook className="fs-1" /> View Statement
                  </Link>
                  <Link
                    to="/banks/add-bank"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaArrowLeft className="fs-1 text-primary" /> Accounts Directory
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Left Column: Account Details Form */}
            <div className="col-12 col-xl-7">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
                <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                      <FaBuilding />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-0 text-dark">Account Specifications & Routing</h6>
                      <small className="text-muted">Corporate banking details, IFSC, and entity assignments</small>
                    </div>
                  </div>
                  <span className="badge bg-light text-muted border">ID: #{bankid}</span>
                </div>

                <div className="card-body p-4">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          {isCash ? "Cash Desk / Vault Name" : "Bank Name"}{" "}
                          <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("name", { required: "Name is required" })}
                          className={`form-control bg-light border ${errors.name ? "is-invalid" : ""}`}
                        />
                        {errors.name && (
                          <div className="text-danger fs-1 mt-1">{errors.name.message}</div>
                        )}
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Account Holder / Custodian <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("holder", { required: "Holder name is required" })}
                          className={`form-control bg-light border ${errors.holder ? "is-invalid" : ""}`}
                        />
                        {errors.holder && (
                          <div className="text-danger fs-1 mt-1">{errors.holder.message}</div>
                        )}
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Account / Vault Identifier
                        </label>
                        <input
                          type="text"
                          {...register("account_no")}
                          className="form-control bg-light border"
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Branch Name / Location
                        </label>
                        <input
                          type="text"
                          {...register("branch")}
                          className="form-control bg-light border"
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          IFSC / Routing Code
                        </label>
                        <input
                          type="text"
                          {...register("ifsc")}
                          className="form-control bg-light border"
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          UPI ID / Virtual Address
                        </label>
                        <input
                          type="text"
                          {...register("upi_id")}
                          className="form-control bg-light border"
                        />
                      </div>

                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Current Ledger Balance (₹) <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">₹</span>
                          <input
                            type="number"
                            step="0.01"
                            {...register("balance", { required: "Balance is required" })}
                            className={`form-control border-start-0 ps-0 ${errors.balance ? "is-invalid" : ""}`}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-top d-flex align-items-center justify-content-between">
                      <Link
                        to="/banks/add-bank"
                        className="btn btn-outline-secondary rounded-pill px-4"
                      >
                        Cancel
                      </Link>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-primary rounded-pill px-4 shadow-sm d-flex align-items-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span> Saving...
                          </>
                        ) : (
                          <>
                            <FaSave /> Save Account Changes
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Right Column: QR Code Manager & Statement Action Card */}
            <div className="col-12 col-xl-5">
              {bankData && (
                <EditQrcode bankData={bankData} setBankData={setBankData} />
              )}

              {/* Fast Statement Card */}
              <div
                className="card border-0 shadow-sm rounded-4 p-4 mt-4"
                style={{
                  background: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                }}
              >
                <div className="d-flex align-items-start gap-3">
                  <div
                    className="rounded-3 p-2 d-flex align-items-center justify-content-center bg-primary-subtle text-primary"
                    style={{ minWidth: "36px", height: "36px" }}
                  >
                    <FaBook className="fs-4" />
                  </div>
                  <div>
                    <h6 className="fw-bold text-dark mb-1">Account Reconciliation Ledger</h6>
                    <p className="text-muted fs-2 mb-3">
                      View full chronological debit/credit entries, client receipts, and salary/expense payouts debited from this account.
                    </p>
                    <Link
                      to={`/banks/bank-statements/${bankid}`}
                      className="btn btn-sm btn-primary rounded-pill px-3 d-inline-flex align-items-center gap-1"
                    >
                      <FaBook /> Open Statement Ledger
                    </Link>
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

export default EditBank;
