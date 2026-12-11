import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  createExpense,
  getAllBanks,
  getAllStaff,
} from "../../../../services/AuthServices";
import MainLayout from "../../layouts/MainLayout";
import {
  FaUserTie,
  FaMoneyBillWave,
  FaUniversity,
  FaWallet,
  FaArrowLeft,
  FaCheckCircle,
  FaCoins,
  FaFileInvoiceDollar,
  FaInfoCircle,
  FaArrowRight,
  FaCreditCard,
} from "react-icons/fa";

const PaySalary = () => {
  const [loading, setLoading] = useState(false);
  const [banks, setBanks] = useState([]);
  const [staff, setStaffs] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
    watch,
  } = useForm({
    defaultValues: {
      name: "",
      mode: "Bank",
      bank_id: "",
      reference: "",
      description: "Monthly Salary Disbursement",
      payable_amount: "",
      type: "Salary",
    },
  });

  const watchMode = watch("mode");
  const watchStaffId = watch("name");
  const watchAmount = watch("payable_amount");
  const watchBankId = watch("bank_id");

  const selectedStaff = staff.find((s) => s.id?.toString() === watchStaffId?.toString());
  const selectedBank = banks.find((b) => b.id?.toString() === watchBankId?.toString());

  const loadBanks = async () => {
    try {
      const response = await getAllBanks();
      if (response.data && response.data.status === 200) {
        setBanks(response.data.banks || []);
      }
    } catch (error) {
      console.error("Error loading banks:", error);
    }
  };

  const fetchStaffMembers = async () => {
    try {
      setLoading(true);
      const response = await getAllStaff();
      if (response.data && response.data.data) {
        setStaffs(response.data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanks();
    fetchStaffMembers();
  }, []);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        type: "Salary",
      };
      const response = await createExpense(payload);
      if (response.data && (response.data.status === 200 || response.data.status === 201)) {
        toast.success("Salary payout has been recorded successfully!");
        reset({
          name: "",
          mode: "Bank",
          bank_id: "",
          reference: "",
          description: "Monthly Salary Disbursement",
          payable_amount: "",
          type: "Salary",
        });
        loadBanks();
      } else {
        toast.error("Failed to record salary payout");
      }
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setError(field, { message: errs[field][0] });
        });
      }
      toast.error(error.response?.data?.message || "Failed to update Payout");
    }
  };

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
                    <FaUserTie className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Salary Payout & Payroll Terminal</h4>
                      <span className="badge bg-danger text-white px-2 py-1 fs-1 rounded-pill">
                        Outflow Disbursement
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Disburse employee compensation, debit corporate treasury & log payroll vouchers
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/payment/pay-expences"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <span>Pay Expenses</span>
                  </Link>
                  <Link
                    to="/payment/made-payout-details"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaWallet className="fs-1 text-primary" /> Outflow Ledger
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Left Column: Disbursement Terminal Form */}
            <div className="col-12 col-xl-7">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
                <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <div className="p-2 rounded-circle bg-danger-subtle text-danger">
                      <FaCreditCard />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-0 text-dark">Payroll Voucher Setup</h6>
                      <small className="text-muted">Select staff beneficiary, amount & paying account</small>
                    </div>
                  </div>
                  <span className="badge bg-light text-muted border">Direct Payroll</span>
                </div>

                <div className="card-body p-4">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <input type="hidden" {...register("type")} defaultValue="Salary" />

                    <div className="row g-3">
                      {/* Staff Member Selector */}
                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Staff Beneficiary <span className="text-danger">*</span>
                        </label>
                        <select
                          className={`form-select form-select-lg bg-light border ${
                            errors.name ? "is-invalid" : ""
                          }`}
                          {...register("name", { required: "Staff selection is required" })}
                        >
                          <option value="">Select Employee / Staff Member</option>
                          {staff.map((member) => (
                            <option value={member.id} key={member.id}>
                              {member.name} {member.email ? `(${member.email})` : ""} - {member.department || "Staff"}
                            </option>
                          ))}
                        </select>
                        {errors.name && (
                          <div className="text-danger fs-1 mt-1">{errors.name.message}</div>
                        )}
                      </div>

                      {/* Disbursement Amount */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Payable Amount (₹) <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted fs-4">₹</span>
                          <input
                            type="number"
                            step="0.01"
                            {...register("payable_amount", {
                              required: "Payable amount is required",
                              min: { value: 0.01, message: "Amount must be positive" },
                            })}
                            className={`form-control border-start-0 ps-0 fw-bold ${
                              errors.payable_amount ? "is-invalid" : ""
                            }`}
                            placeholder="0.00"
                          />
                        </div>
                        {errors.payable_amount && (
                          <div className="text-danger fs-1 mt-1">{errors.payable_amount.message}</div>
                        )}
                      </div>

                      {/* Payment Mode */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Disbursement Mode <span className="text-danger">*</span>
                        </label>
                        <select
                          className={`form-select bg-light border ${errors.mode ? "is-invalid" : ""}`}
                          {...register("mode", { required: "Payment mode is required" })}
                        >
                          <option value="Bank">Bank Transfer / NEFT / IMPS</option>
                          <option value="UPI">UPI Direct Pay</option>
                          <option value="Cash">Cash in Hand / Petty Cash</option>
                          <option value="Cheque">Bank Cheque</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      {/* Paying Treasury Account */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Debited Treasury Account
                        </label>
                        <select
                          className={`form-select bg-light border ${errors.bank_id ? "is-invalid" : ""}`}
                          {...register("bank_id", {
                            validate: (value) => {
                              if (watchMode === "Bank" && !value) {
                                return "Please select paying bank/cash account";
                              }
                              return true;
                            },
                          })}
                        >
                          <option value="">Select Treasury Account</option>
                          {banks.map((bank) => (
                            <option value={bank.id} key={bank.id}>
                              {bank.bank_name} ({bank.account_holder_name}) - Available: ₹
                              {parseFloat(bank.balance || 0).toLocaleString("en-IN")}
                            </option>
                          ))}
                        </select>
                        {errors.bank_id && (
                          <div className="text-danger fs-1 mt-1">{errors.bank_id.message}</div>
                        )}
                      </div>

                      {/* Transaction Reference */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          UTR / Reference / Voucher No <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("reference", { required: "Reference is required" })}
                          className={`form-control bg-light border ${errors.reference ? "is-invalid" : ""}`}
                          placeholder="e.g. SAL-AUG-001"
                        />
                        {errors.reference && (
                          <div className="text-danger fs-1 mt-1">{errors.reference.message}</div>
                        )}
                      </div>

                      {/* Description */}
                      <div className="col-12">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Voucher Particulars / Remarks <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("description", { required: "Description is required" })}
                          className={`form-control bg-light border ${errors.description ? "is-invalid" : ""}`}
                          placeholder="e.g. Salary payout for the current month"
                        />
                        {errors.description && (
                          <div className="text-danger fs-1 mt-1">{errors.description.message}</div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-top d-flex align-items-center justify-content-between">
                      <button
                        type="button"
                        onClick={() => reset()}
                        className="btn btn-light text-muted rounded-pill px-3"
                      >
                        Reset Form
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting || loading}
                        className="btn btn-primary rounded-pill px-4 py-2 shadow-sm d-flex align-items-center gap-2 fw-semibold"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                            <span>Processing Disbursement...</span>
                          </>
                        ) : (
                          <>
                            <FaCheckCircle /> Disburse Salary Payment
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Right Column: Live Payroll Voucher Card & Guidelines */}
            <div className="col-12 col-xl-5">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
                <div
                  className="p-4 text-white"
                  style={{
                    background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="badge bg-danger px-3 py-1 rounded-pill">Payroll Voucher</span>
                    <span className="badge bg-white text-dark rounded-pill px-2 py-1 fs-1">
                      {watchMode}
                    </span>
                  </div>

                  <h5 className="fw-bold text-white mb-1">
                    {selectedStaff ? selectedStaff.name : "Select Beneficiary"}
                  </h5>
                  <p className="text-white-50 fs-2 mb-3">
                    {selectedStaff ? `${selectedStaff.department || "Staff Member"} | ${selectedStaff.mobile || "No Contact"}` : "Employee Profile Preview"}
                  </p>

                  <div className="bg-white text-dark p-3 rounded-3 shadow-sm">
                    <small className="text-muted d-block fs-1">Disbursement Net Amount</small>
                    <h3 className="fw-bold text-danger mb-0">
                      ₹{parseFloat(watchAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </h3>
                  </div>
                </div>

                <div className="card-body p-4 bg-white">
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Debited Account</span>
                    <span className="fw-semibold text-dark fs-2">
                      {selectedBank ? selectedBank.bank_name : "Unselected"}
                    </span>
                  </div>
                  {selectedBank && (
                    <div className="d-flex justify-content-between py-2 border-bottom">
                      <span className="text-muted fs-2">Account Available</span>
                      <span className="fw-semibold text-success fs-2">
                        ₹{parseFloat(selectedBank.balance || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between py-2">
                    <span className="text-muted fs-2">Ledger Impact</span>
                    <span className="badge bg-danger-subtle text-danger rounded-pill px-2 py-1">
                      - Outflow Debit
                    </span>
                  </div>
                </div>
              </div>

              {/* ERP Payroll Guidance */}
              <div
                className="card border-0 shadow-sm rounded-4 p-4"
                style={{
                  background: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                }}
              >
                <div className="d-flex align-items-start gap-3">
                  <div
                    className="rounded-3 p-2 d-flex align-items-center justify-content-center bg-danger-subtle text-danger"
                    style={{ minWidth: "36px", height: "36px" }}
                  >
                    <FaInfoCircle className="fs-4" />
                  </div>
                  <div>
                    <h6 className="fw-bold text-dark mb-1">Treasury Outflow Auto-Reconciliation</h6>
                    <p className="text-muted fs-2 mb-3">
                      Submitting this salary disbursement immediately deducts the amount from the selected Treasury Bank / Cash account and records an immutable log in the Outflow Ledger.
                    </p>
                    <Link
                      to="/staff/staff-details"
                      className="btn btn-sm btn-outline-secondary rounded-pill d-inline-flex align-items-center gap-1"
                    >
                      <FaUserTie /> Staff Directory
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

export default PaySalary;
