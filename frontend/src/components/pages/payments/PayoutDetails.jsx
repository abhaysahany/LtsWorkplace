import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { loadAllPayouts } from "../../../services/AuthServices";
import MainLayout from "../layouts/MainLayout";
import {
  FaWallet,
  FaSearch,
  FaFileExport,
  FaSyncAlt,
  FaThLarge,
  FaList,
  FaUserTie,
  FaFileInvoiceDollar,
  FaUniversity,
  FaCoins,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaCreditCard,
  FaArrowUp,
} from "react-icons/fa";

const PayoutDetails = () => {
  const [loading, setLoading] = useState(false);
  const [payouts, setPayouts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All"); // 'All' | 'Salary' | 'Expense'
  const [viewMode, setViewMode] = useState("table");

  const loadPayoutData = async () => {
    setLoading(true);
    try {
      const response = await loadAllPayouts();
      if (response.data && response.data.status === 200) {
        setPayouts(response.data.payouts || []);
      } else {
        toast.error("Failed to load payout records");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error loading payout register");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayoutData();
  }, []);

  // Summary Metrics
  const stats = useMemo(() => {
    let totalOutflow = 0;
    let salaryTotal = 0;
    let expenseTotal = 0;

    payouts.forEach((p) => {
      const amt = parseFloat(p.amount) || 0;
      totalOutflow += amt;
      const isSalary = Boolean(p.staff || p.type === "Salary");
      if (isSalary) {
        salaryTotal += amt;
      } else {
        expenseTotal += amt;
      }
    });

    return {
      count: payouts.length,
      totalOutflow,
      salaryTotal,
      expenseTotal,
    };
  }, [payouts]);

  // Filtered List
  const filteredPayouts = useMemo(() => {
    return payouts.filter((p) => {
      const isSalary = Boolean(p.staff || p.type === "Salary");
      if (typeFilter === "Salary" && !isSalary) return false;
      if (typeFilter === "Expense" && isSalary) return false;

      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      const beneficiary = p.staff?.name || p.expense?.name || "";
      const bankName = p.bank?.bank_name || "";
      return (
        beneficiary.toLowerCase().includes(q) ||
        bankName.toLowerCase().includes(q) ||
        (p.transaction_reference && p.transaction_reference.toLowerCase().includes(q)) ||
        (p.notes && p.notes.toLowerCase().includes(q)) ||
        (p.payment_method && p.payment_method.toLowerCase().includes(q))
      );
    });
  }, [payouts, typeFilter, searchTerm]);

  // CSV Export
  const exportToCSV = () => {
    if (filteredPayouts.length === 0) {
      toast.error("No payout entries to export");
      return;
    }
    const headers = [
      "ID",
      "Payout Date",
      "Beneficiary / Expense Head",
      "Category",
      "Debited Account",
      "Mode",
      "Reference",
      "Notes",
      "Amount (INR)",
      "Status",
    ];
    const rows = filteredPayouts.map((p) => {
      const isSalary = Boolean(p.staff || p.type === "Salary");
      return [
        p.id,
        p.paid_date ? new Date(p.paid_date).toLocaleDateString("en-IN") : "N/A",
        `"${p.staff?.name || p.expense?.name || "N/A"}"`,
        isSalary ? "Payroll Salary" : "Operational Expense",
        `"${p.bank?.bank_name || "Cash Desk / Other"}"`,
        p.payment_method || "Bank",
        `"${p.transaction_reference || ""}"`,
        `"${p.notes || ""}"`,
        p.amount || "0.00",
        p.status || "Paid",
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Outward_Payout_Ledger_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Payout ledger exported to CSV");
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
                    <FaWallet className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Master Outflow Payout Ledger</h4>
                      <span className="badge bg-danger text-white px-2 py-1 fs-1 rounded-pill">
                        Audited Disbursements
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Consolidated audit trail of staff salaries, operational vendor payments & treasury debits
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/payment/receive-payment-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <span>Inflow Ledger</span>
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
                  background: "linear-gradient(135deg, #fef2f2 0%, #ffffff 100%)",
                  borderLeft: "4px solid #ef4444",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Outflow Volume</span>
                  <div className="p-2 rounded-circle bg-danger-subtle text-danger">
                    <FaArrowUp />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-danger">
                  ₹{stats.totalOutflow.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Total Disbursements Logged</div>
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
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Payroll Disbursements</span>
                  <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                    <FaUserTie />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-primary">
                  ₹{stats.salaryTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Staff Compensation & Advances</div>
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
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Operational Expenses</span>
                  <div className="p-2 rounded-circle bg-warning-subtle text-warning">
                    <FaFileInvoiceDollar />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-warning">
                  ₹{stats.expenseTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Infrastructure, Cloud & Misc Bills</div>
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
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Vouchers</span>
                  <div className="p-2 rounded-circle bg-indigo-subtle text-primary">
                    <FaWallet />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-dark">{stats.count} Payouts</h3>
                <div className="mt-2 text-muted fs-2">Verified Outward Logs</div>
              </div>
            </div>
          </div>

          {/* Master Outflow Register Card */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
            <div className="card-header bg-white py-3 px-4 border-bottom">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                {/* Category Filter Tabs */}
                <div className="btn-group p-1 bg-light rounded-pill" role="group">
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      typeFilter === "All" ? "btn-primary shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setTypeFilter("All")}
                  >
                    All Payouts ({payouts.length})
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      typeFilter === "Salary" ? "btn-primary shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setTypeFilter("Salary")}
                  >
                    Salaries
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      typeFilter === "Expense" ? "btn-warning text-dark shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setTypeFilter("Expense")}
                  >
                    Operational Expenses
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
                      placeholder="Search beneficiary, UTR..."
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
                    onClick={loadPayoutData}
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
                <p className="text-muted">Loading Outflow Register...</p>
              </div>
            ) : filteredPayouts.length === 0 ? (
              <div className="text-center py-5">
                <FaWallet className="fs-9 text-muted mb-2 opacity-50" />
                <h6 className="fw-bold text-dark">No Payout Records Found</h6>
                <p className="text-muted fs-2">Outward disbursements will appear here as salaries or expenses are logged.</p>
              </div>
            ) : viewMode === "table" ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">#</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Payout Date</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Beneficiary / Head</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Debited Treasury Account</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Mode & Reference</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Particulars</th>
                      <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">Disbursed Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayouts.map((p, idx) => {
                      const isSalary = Boolean(p.staff || p.type === "Salary");
                      const beneficiary = p.staff?.name || p.expense?.name || "Corporate Payee";
                      const amt = parseFloat(p.amount) || 0;

                      return (
                        <tr key={p.id || idx}>
                          <td className="ps-4 text-muted fs-2">{idx + 1}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <FaCalendarAlt className="text-muted fs-1" />
                              <span className="fw-semibold text-dark fs-2">
                                {p.paid_date
                                  ? new Date(p.paid_date).toLocaleDateString("en-IN")
                                  : "N/A"}
                              </span>
                            </div>
                          </td>

                          <td>
                            <div className="fw-bold text-dark mb-0">{beneficiary}</div>
                            <span
                              className={`badge ${
                                isSalary
                                  ? "bg-primary-subtle text-primary"
                                  : "bg-warning-subtle text-warning-emphasis"
                              } fs-1 px-2 py-0 rounded-pill`}
                            >
                              {isSalary ? "Staff Payroll" : "Operational Expense"}
                            </span>
                          </td>

                          <td>
                            <div className="fw-medium text-dark">
                              {p.bank?.bank_name || "Cash Desk / Treasury"}
                            </div>
                            {p.bank?.account_number && (
                              <small className="text-muted font-monospace fs-1">
                                Acct: {p.bank.account_number}
                              </small>
                            )}
                          </td>

                          <td>
                            <div>
                              <span className="badge bg-light text-dark border me-1 fs-1">
                                {p.payment_method || "Bank"}
                              </span>
                              <span className="font-monospace fs-1 text-muted">
                                {p.transaction_reference || `VCH-${p.id}`}
                              </span>
                            </div>
                          </td>

                          <td>
                            <span className="text-muted fs-2">{p.notes || "Disbursement payout"}</span>
                          </td>

                          <td className="pe-4 text-end">
                            <span className="fw-bold text-danger fs-3">
                              -₹{amt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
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
                  {filteredPayouts.map((p, idx) => {
                    const isSalary = Boolean(p.staff || p.type === "Salary");
                    const beneficiary = p.staff?.name || p.expense?.name || "Corporate Payee";
                    const amt = parseFloat(p.amount) || 0;

                    return (
                      <div key={p.id || idx} className="col-12 col-md-6 col-xl-4">
                        <div className="card border shadow-sm rounded-4 h-100 p-3 bg-white hover-shadow transition-all">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h6 className="fw-bold text-dark mb-0">{beneficiary}</h6>
                              <small className="text-muted">
                                {p.paid_date
                                  ? new Date(p.paid_date).toLocaleDateString("en-IN")
                                  : "N/A"}
                              </small>
                            </div>
                            <span
                              className={`badge ${
                                isSalary
                                  ? "bg-primary-subtle text-primary"
                                  : "bg-warning-subtle text-warning-emphasis"
                              } rounded-pill px-2 py-1 fs-1`}
                            >
                              {isSalary ? "Salary" : "Expense"}
                            </span>
                          </div>

                          <div className="bg-light p-3 rounded-3 mb-3">
                            <div className="d-flex justify-content-between mb-1 fs-2">
                              <span className="text-muted">Debited Account:</span>
                              <strong>{p.bank?.bank_name || "Cash Desk"}</strong>
                            </div>
                            <div className="d-flex justify-content-between mb-1 fs-2">
                              <span className="text-muted">Mode / Ref:</span>
                              <span className="font-monospace">
                                {p.payment_method} ({p.transaction_reference || "N/A"})
                              </span>
                            </div>
                            <div className="d-flex justify-content-between pt-2 border-top mt-2">
                              <span className="text-muted fs-2">Disbursed Amount:</span>
                              <strong className="text-danger fs-4">
                                -₹{amt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </strong>
                            </div>
                          </div>

                          <div className="mt-auto fs-1 text-muted">
                            Particulars: {p.notes || "Disbursement"}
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

export default PayoutDetails;
