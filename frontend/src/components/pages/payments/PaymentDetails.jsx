import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { loadAllPayments } from "../../../services/AuthServices";
import MainLayout from "../layouts/MainLayout";
import {
  FaMoneyBillWave,
  FaSearch,
  FaFileExport,
  FaSyncAlt,
  FaThLarge,
  FaList,
  FaFolder,
  FaUniversity,
  FaCoins,
  FaCalendarAlt,
  FaReceipt,
  FaCheckCircle,
} from "react-icons/fa";

const PaymentDetails = () => {
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [modeFilter, setModeFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table");

  const loadPaymentDetails = async () => {
    setLoading(true);
    try {
      const response = await loadAllPayments();
      if (response.data && response.data.status === 200) {
        setPayments(response.data.payments || []);
      } else {
        toast.error("Failed to load payment receipts");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error loading payment register");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPaymentDetails();
  }, []);

  // Summary Metrics
  const stats = useMemo(() => {
    let totalInflow = 0;
    let bankTotal = 0;
    let cashTotal = 0;

    payments.forEach((p) => {
      const amt = parseFloat(p.amount) || 0;
      totalInflow += amt;
      const m = (p.payment_method || "").toLowerCase();
      if (m.includes("cash")) {
        cashTotal += amt;
      } else {
        bankTotal += amt;
      }
    });

    return {
      count: payments.length,
      totalInflow,
      bankTotal,
      cashTotal,
    };
  }, [payments]);

  // Filtered List
  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      if (modeFilter !== "All" && p.payment_method !== modeFilter) {
        return false;
      }
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      const deliverableName = p.project?.name || p.addon?.name || "";
      const bankName = p.bank?.bank_name || "";
      return (
        deliverableName.toLowerCase().includes(q) ||
        bankName.toLowerCase().includes(q) ||
        (p.payment_reference && p.payment_reference.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    });
  }, [payments, modeFilter, searchTerm]);

  // CSV Export
  const exportToCSV = () => {
    if (filteredPayments.length === 0) {
      toast.error("No payment entries to export");
      return;
    }
    const headers = [
      "ID",
      "Payment Date",
      "Deliverable",
      "Type",
      "Credited Account",
      "Mode",
      "Reference",
      "Description",
      "Amount (INR)",
      "Status",
    ];
    const rows = filteredPayments.map((p) => [
      p.id,
      p.payment_date ? new Date(p.payment_date).toLocaleDateString("en-IN") : "N/A",
      `"${p.project?.name || p.addon?.name || "N/A"}"`,
      p.project ? "Project" : p.addon ? "Addon" : "Direct",
      `"${p.bank?.bank_name || "Cash / Other"}"`,
      p.payment_method || "Bank",
      `"${p.payment_reference || ""}"`,
      `"${p.description || ""}"`,
      p.amount || "0.00",
      p.payment_status || "Success",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Inward_Payment_Ledger_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Payment register exported to CSV");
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
                    <FaReceipt className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Master Inflow Payment Ledger</h4>
                      <span className="badge bg-success text-white px-2 py-1 fs-1 rounded-pill">
                        Audited Inflows
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Consolidated record of customer installments, bank settlements & payment receipts
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/payment/made-payout-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <span>Payout Ledger</span>
                  </Link>
                  <Link
                    to="/banks/add-bank"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <span>Banks & Cash</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Ribbon */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Inward Volume</span>
                  <div className="p-2 rounded-circle bg-success-subtle text-success">
                    <FaMoneyBillWave />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-success">
                  ₹{stats.totalInflow.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Recorded Client Settlements</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)",
                  borderLeft: "4px solid #4f46e5",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Bank Inflows</span>
                  <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                    <FaUniversity />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-dark">
                  ₹{stats.bankTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">IMPS / NEFT / Gateway Transfers</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #fffbeb 0%, #ffffff 100%)",
                  borderLeft: "4px solid #f59e0b",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Cash / Desk Inflows</span>
                  <div className="p-2 rounded-circle bg-warning-subtle text-warning">
                    <FaCoins />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-warning">
                  ₹{stats.cashTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Cash & Direct Receipts</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                  borderLeft: "4px solid #3b82f6",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Receipts</span>
                  <div className="p-2 rounded-circle bg-info-subtle text-info">
                    <FaReceipt />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-primary">{stats.count} Transactions</h3>
                <div className="mt-2 text-muted fs-2">Verified Ledger Entries</div>
              </div>
            </div>
          </div>

          {/* Master Ledger Register Card */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
            <div className="card-header bg-white py-3 px-4 border-bottom">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                {/* Mode Filter */}
                <div className="btn-group p-1 bg-light rounded-pill" role="group">
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      modeFilter === "All" ? "btn-primary shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setModeFilter("All")}
                  >
                    All ({payments.length})
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      modeFilter === "Bank" ? "btn-primary shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setModeFilter("Bank")}
                  >
                    Bank
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      modeFilter === "Cash" ? "btn-warning text-dark shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setModeFilter("Cash")}
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      modeFilter === "UPI" ? "btn-info text-white shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setModeFilter("UPI")}
                  >
                    UPI
                  </button>
                </div>

                <div className="d-flex align-items-center gap-2">
                  {/* Search */}
                  <div className="input-group" style={{ maxWidth: "260px" }}>
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 ps-0 bg-light fs-2"
                      placeholder="Search deliverables, UTR..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  {/* View Mode Switcher */}
                  <div className="btn-group border rounded-pill p-1 bg-light">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-circle p-2 ${
                        viewMode === "table" ? "btn-white shadow-sm text-primary" : "text-muted"
                      }`}
                      onClick={() => setViewMode("table")}
                      title="Table View"
                    >
                      <FaList />
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-circle p-2 ${
                        viewMode === "grid" ? "btn-white shadow-sm text-primary" : "text-muted"
                      }`}
                      onClick={() => setViewMode("grid")}
                      title="Card Grid View"
                    >
                      <FaThLarge />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={exportToCSV}
                    className="btn btn-outline-secondary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                  >
                    <FaFileExport /> Export CSV
                  </button>

                  <button
                    type="button"
                    onClick={loadPaymentDetails}
                    className="btn btn-light btn-sm rounded-circle p-2 text-muted"
                  >
                    <FaSyncAlt className={loading ? "fa-spin" : ""} />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary mb-3" role="status"></div>
                <p className="text-muted">Loading Inflow Register...</p>
              </div>
            ) : filteredPayments.length === 0 ? (
              <div className="text-center py-5">
                <FaReceipt className="fs-9 text-muted mb-2 opacity-50" />
                <h6 className="fw-bold text-dark">No Payment Receipts Found</h6>
                <p className="text-muted fs-2">Inward transactions will appear as client dues are received.</p>
              </div>
            ) : viewMode === "table" ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">#</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Payment Date</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Deliverable / Project</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Credited Treasury Account</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Mode & Reference</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Description</th>
                      <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">Amount Received</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((p, idx) => {
                      const deliverable = p.project?.name || p.addon?.name || "Corporate Deliverable";
                      const amt = parseFloat(p.amount) || 0;

                      return (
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
                            <div className="fw-bold text-dark mb-0">{deliverable}</div>
                            <span className="badge bg-light text-muted border fs-1">
                              {p.project ? "Main Project" : p.addon ? "Addon Extension" : "Direct"}
                            </span>
                          </td>

                          <td>
                            <div className="fw-medium text-dark">
                              {p.bank?.bank_name || "Cash Desk / Other"}
                            </div>
                            {p.bank?.account_number && (
                              <small className="text-muted font-monospace fs-1">
                                Acct: {p.bank.account_number}
                              </small>
                            )}
                          </td>

                          <td>
                            <div>
                              <span className="badge bg-primary-subtle text-primary me-1 fs-1">
                                {p.payment_method || "Bank"}
                              </span>
                              <span className="font-monospace fs-1 text-muted">
                                {p.payment_reference || `TXN-${p.id}`}
                              </span>
                            </div>
                          </td>

                          <td>
                            <span className="text-muted fs-2">{p.description || "Milestone Payment"}</span>
                          </td>

                          <td className="pe-4 text-end">
                            <span className="fw-bold text-success fs-3">
                              +₹{amt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Grid View */
              <div className="card-body p-4">
                <div className="row g-3">
                  {filteredPayments.map((p, idx) => {
                    const deliverable = p.project?.name || p.addon?.name || "Corporate Deliverable";
                    const amt = parseFloat(p.amount) || 0;

                    return (
                      <div key={p.id || idx} className="col-12 col-md-6 col-xl-4">
                        <div className="card border shadow-sm rounded-4 h-100 p-3 bg-white hover-shadow transition-all">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h6 className="fw-bold text-dark mb-0">{deliverable}</h6>
                              <small className="text-muted">
                                {p.payment_date
                                  ? new Date(p.payment_date).toLocaleDateString("en-IN")
                                  : "N/A"}
                              </small>
                            </div>
                            <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1 fs-1">
                              ✓ Received
                            </span>
                          </div>

                          <div className="bg-light p-3 rounded-3 mb-3">
                            <div className="d-flex justify-content-between mb-1 fs-2">
                              <span className="text-muted">Account:</span>
                              <strong>{p.bank?.bank_name || "Cash Desk"}</strong>
                            </div>
                            <div className="d-flex justify-content-between mb-1 fs-2">
                              <span className="text-muted">Mode / Ref:</span>
                              <span className="font-monospace">
                                {p.payment_method} ({p.payment_reference || "N/A"})
                              </span>
                            </div>
                            <div className="d-flex justify-content-between pt-2 border-top mt-2">
                              <span className="text-muted fs-2">Credited Amount:</span>
                              <strong className="text-success fs-4">
                                +₹{amt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </strong>
                            </div>
                          </div>

                          <div className="mt-auto fs-1 text-muted">
                            Particulars: {p.description || "Milestone installment"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default PaymentDetails;
