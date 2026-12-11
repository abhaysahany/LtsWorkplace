import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  createPayment,
  getAllBanks,
  getAllPayments,
  loadAddon,
  loadProject,
} from "../../../services/AuthServices";
import toast from "react-hot-toast";
import MainLayout from "../layouts/MainLayout";
import {
  FaMoneyBillWave,
  FaArrowLeft,
  FaFolder,
  FaPuzzlePiece,
  FaUniversity,
  FaCheckCircle,
  FaReceipt,
  FaCoins,
  FaCalendarAlt,
  FaFileInvoiceDollar,
  FaHistory,
  FaBuilding,
  FaUser,
} from "react-icons/fa";

const ReceivePayment = () => {
  const { id, type } = useParams();
  const [loading, setLoading] = useState(false);
  const [banks, setBanks] = useState([]);
  const [projectData, setProjectData] = useState(null);
  const [payments, setPayments] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
    watch,
    setValue,
  } = useForm();

  const watchBalance = watch("balance");
  const watchMode = watch("mode");
  const watchReceivedAmount = watch("received_amount");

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

  const loadPaymentData = async () => {
    try {
      const response = await getAllPayments(type, id);
      if (response.data && response.data.status === 200) {
        setPayments(response.data.payments || []);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const loadWorkData = async () => {
    setLoading(true);
    try {
      const response =
        type === "Project" ? await loadProject(id) : await loadAddon(id);

      if (response.data && response.data.status === 200) {
        const data =
          type === "Project" ? response.data.project : response.data.addon;
        setProjectData(data);
        reset({
          name: type === "Project" ? data.name : data.subject || data.project_name,
          amount: data.amount,
          balance: data.balance,
          start_date: data.start_date,
          end_date: data.end_date,
          type: type,
          id: data.id,
          mode: "Bank",
          bank_id: "",
          reference: "",
          description: `Installment payment for ${data.name || data.subject || "Project"}`,
          received_amount: "",
        });
      } else {
        toast.error("Failed to load deliverable data");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error loading project details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkData();
    loadBanks();
    loadPaymentData();
  }, [id, type]);

  const onSubmit = async (data) => {
    try {
      const response = await createPayment(data);
      if (response.data && (response.data.status === 200 || response.data.status === 201)) {
        toast.success(response.data.message || "Payment recorded successfully!");
        if (response.data.update) {
          setValue("balance", response.data.update.balance);
        }
        setValue("received_amount", "");
        setValue("reference", "");
        loadPaymentData();
        loadWorkData();
      } else {
        toast.error("Failed to record payment");
      }
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setError(field, { message: errs[field][0] });
        });
      }
      toast.error(error.response?.data?.message || "Failed to update payment");
    }
  };

  const totalAmt = parseFloat(projectData?.amount) || 0;
  const currentBal = parseFloat(projectData?.balance) || 0;
  const paidAmt = Math.max(0, totalAmt - currentBal);
  const paidPct = totalAmt > 0 ? Math.min(100, Math.round((paidAmt / totalAmt) * 100)) : 0;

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
                    <FaReceipt className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Payment Intake Voucher Terminal</h4>
                      <span className="badge bg-success text-white px-2 py-1 fs-1 rounded-pill">
                        {type} Settlement
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Receive client installments, issue receipts & auto-reconcile bank ledger
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to={`/payment/${type === "Project" ? "project-dues" : "addon-dues"}`}
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaArrowLeft className="fs-1 text-primary" /> Back to {type} Dues
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            {/* Left Column: Commercial Dossier Snapshot */}
            <div className="col-12 col-xl-5">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white sticky-top" style={{ top: "90px" }}>
                <div
                  className="p-4 text-white"
                  style={{
                    background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="badge bg-primary px-3 py-1 rounded-pill">
                      {type} Deliverable
                    </span>
                    <span className="badge bg-warning text-dark px-2 py-1 rounded-pill fs-1">
                      Status: {projectData?.status || "Open"}
                    </span>
                  </div>

                  <h4 className="fw-bold text-white mb-1">
                    {projectData?.name || projectData?.subject || "Loading Deliverable..."}
                  </h4>
                  <p className="text-white-50 fs-2 mb-3">
                    Client: {projectData?.givenBy || "Direct Client Sponsor"}
                  </p>

                  <div className="bg-white text-dark p-3 rounded-3 shadow-sm mb-3">
                    <div className="d-flex justify-content-between align-items-baseline mb-1">
                      <span className="text-muted fs-2">Outstanding Balance Due:</span>
                      <h3 className="fw-bold text-danger mb-0">
                        ₹{currentBal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </h3>
                    </div>
                    <div className="d-flex justify-content-between text-muted fs-1 mb-2">
                      <span>Total: ₹{totalAmt.toLocaleString("en-IN")}</span>
                      <span>Paid: ₹{paidAmt.toLocaleString("en-IN")} ({paidPct}%)</span>
                    </div>
                    <div className="progress" style={{ height: "6px" }}>
                      <div
                        className="progress-bar bg-success"
                        style={{ width: `${paidPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="card-body p-4 bg-white">
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Start Schedule</span>
                    <span className="fw-semibold text-dark fs-2">
                      {projectData?.start_date
                        ? new Date(projectData.start_date).toLocaleDateString("en-IN")
                        : "Immediate"}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Delivery Target</span>
                    <span className="fw-semibold text-dark fs-2">
                      {projectData?.end_date
                        ? new Date(projectData.end_date).toLocaleDateString("en-IN")
                        : "Open Milestone"}
                    </span>
                  </div>
                  {projectData?.domain && (
                    <div className="d-flex justify-content-between py-2 border-bottom">
                      <span className="text-muted fs-2">Web Domain</span>
                      <span className="fw-semibold text-primary fs-2">{projectData.domain}</span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between py-2">
                    <span className="text-muted fs-2">Recorded Installments</span>
                    <span className="badge bg-primary-subtle text-primary rounded-pill px-2 py-1">
                      {payments.length} Transaction{payments.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Payment Intake Form */}
            <div className="col-12 col-xl-7">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
                <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <div className="p-2 rounded-circle bg-success-subtle text-success">
                      <FaMoneyBillWave />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-0 text-dark">Payment Voucher Specifications</h6>
                      <small className="text-muted">Enter received amount, mode & destination account</small>
                    </div>
                  </div>
                  <span className="badge bg-light text-muted border">Voucher #{id}</span>
                </div>

                <div className="card-body p-4">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <input type="hidden" {...register("type")} />
                    <input type="hidden" {...register("id")} />
                    <input type="hidden" {...register("name")} />
                    <input type="hidden" {...register("amount")} />
                    <input type="hidden" {...register("balance")} />

                    <div className="row g-3">
                      {/* Received Amount */}
                      <div className="col-12">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <label className="form-label fw-semibold text-dark fs-2 mb-0">
                            Payment Received Amount (₹) <span className="text-danger">*</span>
                          </label>
                          {currentBal > 0 && (
                            <button
                              type="button"
                              onClick={() => setValue("received_amount", currentBal)}
                              className="btn btn-link btn-sm p-0 fs-1 text-primary text-decoration-none"
                            >
                              Collect Full Due (₹{currentBal.toLocaleString("en-IN")})
                            </button>
                          )}
                        </div>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted fs-4">₹</span>
                          <input
                            type="number"
                            step="0.01"
                            {...register("received_amount", {
                              required: "Received amount field is required",
                              min: { value: 0.01, message: "Amount must be greater than 0" },
                              validate: (value) => {
                                if (parseFloat(value) > parseFloat(watchBalance || 0)) {
                                  return "Received amount cannot exceed outstanding balance";
                                }
                                return true;
                              },
                            })}
                            className={`form-control form-control-lg border-start-0 ps-0 fw-bold ${
                              errors.received_amount ? "is-invalid" : ""
                            }`}
                            placeholder="0.00"
                          />
                        </div>
                        {errors.received_amount && (
                          <div className="text-danger fs-1 mt-1">{errors.received_amount.message}</div>
                        )}
                      </div>

                      {/* Payment Mode */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Payment Mode <span className="text-danger">*</span>
                        </label>
                        <select
                          className={`form-select bg-light border ${errors.mode ? "is-invalid" : ""}`}
                          {...register("mode", { required: "Payment mode is required" })}
                        >
                          <option value="Bank">Bank Transfer / IMPS / NEFT</option>
                          <option value="UPI">UPI / QR Code</option>
                          <option value="Cash">Cash in Hand / Desk</option>
                          <option value="Cheque">Cheque / Demand Draft</option>
                          <option value="Crypto">Crypto USDT Settlement</option>
                          <option value="Other">Other Mode</option>
                        </select>
                      </div>

                      {/* Credited Bank / Cash Account */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Credited Bank / Cash Account
                        </label>
                        <select
                          className={`form-select bg-light border ${errors.bank_id ? "is-invalid" : ""}`}
                          {...register("bank_id", {
                            validate: (value) => {
                              if (watchMode === "Bank" && !value) {
                                return "Please select receiving account";
                              }
                              return true;
                            },
                          })}
                        >
                          <option value="">Select Treasury Account</option>
                          {banks.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.bank_name} - {b.account_holder_name} (₹
                              {parseFloat(b.balance || 0).toLocaleString("en-IN")})
                            </option>
                          ))}
                        </select>
                        {errors.bank_id && (
                          <div className="text-danger fs-1 mt-1">{errors.bank_id.message}</div>
                        )}
                      </div>

                      {/* Transaction Reference / UTR */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Transaction Ref / UTR / Cheque No <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("reference", { required: "Reference is required" })}
                          className={`form-control bg-light border ${errors.reference ? "is-invalid" : ""}`}
                          placeholder="e.g. UTR-98214018491"
                        />
                        {errors.reference && (
                          <div className="text-danger fs-1 mt-1">{errors.reference.message}</div>
                        )}
                      </div>

                      {/* Description / Remarks */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Voucher Description <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("description", { required: "Description is required" })}
                          className={`form-control bg-light border ${errors.description ? "is-invalid" : ""}`}
                          placeholder="e.g. Milestone 1 Installment"
                        />
                        {errors.description && (
                          <div className="text-danger fs-1 mt-1">{errors.description.message}</div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-top d-flex align-items-center justify-content-between">
                      <Link
                        to={`/payment/${type === "Project" ? "project-dues" : "addon-dues"}`}
                        className="btn btn-outline-secondary rounded-pill px-4"
                      >
                        Cancel
                      </Link>

                      <button
                        type="submit"
                        disabled={isSubmitting || loading || currentBal <= 0}
                        className="btn btn-success rounded-pill px-4 py-2 shadow-sm d-flex align-items-center gap-2 fw-semibold"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                            <span>Recording Receipt...</span>
                          </>
                        ) : (
                          <>
                            <FaCheckCircle /> Submit Payment Receipt
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>

          {/* Payment History Table for this Deliverable */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
            <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                  <FaHistory />
                </div>
                <div>
                  <h6 className="fw-bold mb-0 text-dark">Payment Transactions History</h6>
                  <small className="text-muted">Recorded installments for this {type}</small>
                </div>
              </div>
              <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1">
                {payments.length} Transaction{payments.length !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="card-body p-0">
              {payments.length === 0 ? (
                <div className="text-center py-5">
                  <FaCoins className="fs-9 text-muted mb-2 opacity-50" />
                  <h6 className="fw-bold text-dark">No Previous Transactions Recorded</h6>
                  <p className="text-muted fs-2">Receipts will appear here once submitted.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">#</th>
                        <th className="text-uppercase fs-1 fw-bold text-muted">Payment Date</th>
                        <th className="text-uppercase fs-1 fw-bold text-muted">Credited Account</th>
                        <th className="text-uppercase fs-1 fw-bold text-muted">Mode</th>
                        <th className="text-uppercase fs-1 fw-bold text-muted">Reference / UTR</th>
                        <th className="text-uppercase fs-1 fw-bold text-muted">Description</th>
                        <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">Amount Received</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p, idx) => (
                        <tr key={p.id || idx}>
                          <td className="ps-4 text-muted fs-2">{idx + 1}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <FaCalendarAlt className="text-muted fs-1" />
                              <span className="fw-semibold text-dark fs-2">
                                {p.payment_date
                                  ? new Date(p.payment_date).toLocaleDateString("en-IN")
                                  : "N/A"}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className="fw-medium text-dark">
                              {p.bank?.bank_name || "Cash Desk / Other"}
                            </span>
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border fs-1">
                              {p.payment_method || "Bank"}
                            </span>
                          </td>
                          <td>
                            <span className="font-monospace fs-1 text-muted">
                              {p.payment_reference || `TXN-${p.id}`}
                            </span>
                          </td>
                          <td>
                            <span className="text-muted fs-2">{p.description || "Milestone Payment"}</span>
                          </td>
                          <td className="pe-4 text-end">
                            <span className="fw-bold text-success fs-3">
                              +₹{parseFloat(p.amount || 0).toLocaleString("en-IN", {
                                minimumFractionDigits: 2,
                              })}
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
        </div>
      </div>
    </MainLayout>
  );
};

export default ReceivePayment;
