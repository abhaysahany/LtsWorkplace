import React, { useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import toast from "react-hot-toast";
import { loadBank, loadStatement } from "../../../../services/AuthServices";
import {
  FaUniversity,
  FaMoneyBillWave,
  FaArrowLeft,
  FaFileExport,
  FaSyncAlt,
  FaSearch,
  FaArrowUp,
  FaArrowDown,
  FaCoins,
  FaBook,
  FaQrcode,
  FaEdit,
  FaCalendarAlt,
} from "react-icons/fa";

const BankStatement = () => {
  const [loading, setLoading] = useState(false);
  const { bankid } = useParams();
  const [bankData, setBankData] = useState(null);
  const [entries, setEntries] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All"); // 'All' | 'credit' | 'debit'

  const loadBankData = async () => {
    try {
      const response = await loadBank(bankid);
      if (response.data && response.data.status === 200) {
        setBankData(response.data.bank);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const loadBankStatement = async () => {
    setLoading(true);
    try {
      const response = await loadStatement(bankid);
      if (response.data && response.data.status === 200) {
        setEntries(response.data.entries || []);
      } else {
        toast.error("Failed to load statement entries");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error loading account statement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBankData();
    loadBankStatement();
  }, [bankid]);

  const isCash =
    bankData?.bank_name?.toLowerCase().includes("cash") ||
    bankData?.account_type?.toLowerCase().includes("cash");

  // Summary Metrics
  const summary = useMemo(() => {
    let totalCredits = 0;
    let totalDebits = 0;

    entries.forEach((e) => {
      const amt = parseFloat(e.amount) || 0;
      if (e.transaction_type === "credit") {
        totalCredits += amt;
      } else if (e.transaction_type === "debit") {
        totalDebits += amt;
      }
    });

    return {
      totalCredits,
      totalDebits,
      netFlow: totalCredits - totalDebits,
      count: entries.length,
    };
  }, [entries]);

  // Filtered Entries
  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (typeFilter !== "All" && e.transaction_type !== typeFilter) {
        return false;
      }
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        (e.description && e.description.toLowerCase().includes(q)) ||
        (e.amount && e.amount.toString().includes(q)) ||
        (e.entry_date && e.entry_date.includes(q))
      );
    });
  }, [entries, typeFilter, searchTerm]);

  // Export CSV
  const exportToCSV = () => {
    if (filteredEntries.length === 0) {
      toast.error("No entries to export");
      return;
    }
    const headers = [
      "ID",
      "Date",
      "Description",
      "Type",
      "Debit (INR)",
      "Credit (INR)",
      "Balance (INR)",
    ];
    const rows = filteredEntries.map((e, idx) => [
      e.id || idx + 1,
      e.entry_date ? new Date(e.entry_date).toLocaleDateString("en-IN") : "N/A",
      `"${e.description || ""}"`,
      e.transaction_type || "N/A",
      e.transaction_type === "debit" ? e.amount : "0.00",
      e.transaction_type === "credit" ? e.amount : "0.00",
      e.balance || "0.00",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Statement_${bankData?.bank_name || "Account"}_${bankid}_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Statement ledger exported to CSV");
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
                    {isCash ? (
                      <FaMoneyBillWave className="text-warning fs-5" />
                    ) : (
                      <FaBook className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                    )}
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">
                        {bankData?.bank_name || "Account"} Statement & Ledger
                      </h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">
                        {isCash ? "Cash Ledger" : "Bank Passbook"}
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Holder: {bankData?.account_holder_name || "N/A"} | Acct:{" "}
                      {bankData?.account_number || "CASH-VAULT"} | IFSC:{" "}
                      {bankData?.ifsc_code || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to={`/banks/edit-bank/${bankid}`}
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaEdit className="fs-1" /> Edit Account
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

          {/* Account Metrics Ribbon */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)",
                  borderLeft: "4px solid #4f46e5",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Current Balance</span>
                  <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                    <FaCoins />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-dark">
                  ₹{parseFloat(bankData?.balance || 0).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                  })}
                </h3>
                <div className="mt-2 text-muted fs-2">Live Ledger Position</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Inflows (Credits)</span>
                  <div className="p-2 rounded-circle bg-success-subtle text-success">
                    <FaArrowDown />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-success">
                  ₹{summary.totalCredits.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Recorded Client Payments</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #fef2f2 0%, #ffffff 100%)",
                  borderLeft: "4px solid #ef4444",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Outflows (Debits)</span>
                  <div className="p-2 rounded-circle bg-danger-subtle text-danger">
                    <FaArrowUp />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-danger">
                  ₹{summary.totalDebits.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Salaries & Operational Expenses</div>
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
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Transactions</span>
                  <div className="p-2 rounded-circle bg-warning-subtle text-warning">
                    <FaBook />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-dark">{summary.count} Entries</h3>
                <div className="mt-2 text-muted fs-2">Reconciled Ledger Logs</div>
              </div>
            </div>
          </div>

          {/* Statement Ledger Register Card */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
            <div className="card-header bg-white py-3 px-4 border-bottom">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                {/* Type Filter */}
                <div className="btn-group p-1 bg-light rounded-pill" role="group">
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      typeFilter === "All" ? "btn-primary shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setTypeFilter("All")}
                  >
                    All Entries ({entries.length})
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      typeFilter === "credit" ? "btn-success text-white shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setTypeFilter("credit")}
                  >
                    Credits / Inflows
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill fw-semibold ${
                      typeFilter === "debit" ? "btn-danger text-white shadow-sm" : "btn-light text-muted"
                    }`}
                    onClick={() => setTypeFilter("debit")}
                  >
                    Debits / Outflows
                  </button>
                </div>

                <div className="d-flex align-items-center gap-2">
                  {/* Search Bar */}
                  <div className="input-group" style={{ maxWidth: "240px" }}>
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 ps-0 bg-light fs-2"
                      placeholder="Search transactions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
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
                    onClick={loadBankStatement}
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
                <p className="text-muted">Loading Statement Ledger...</p>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="text-center py-5">
                <FaBook className="fs-9 text-muted mb-2 opacity-50" />
                <h6 className="fw-bold text-dark">No Statement Entries Found</h6>
                <p className="text-muted fs-2">Transactions will appear as payments and payouts are logged.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">#</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Entry Date</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Description / Particulars</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted text-end">Debit (Out)</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted text-end">Credit (In)</th>
                      <th className="pe-4 text-uppercase fs-1 fw-bold text-muted text-end">Running Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntries.map((e, idx) => {
                      const isCredit = e.transaction_type === "credit";
                      const amt = parseFloat(e.amount) || 0;
                      const bal = parseFloat(e.balance) || 0;

                      return (
                        <tr key={e.id || idx}>
                          <td className="ps-4 text-muted fs-2">{idx + 1}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <FaCalendarAlt className="text-muted fs-1" />
                              <span className="fw-semibold text-dark fs-2">
                                {e.entry_date
                                  ? new Date(e.entry_date).toLocaleDateString("en-IN")
                                  : "N/A"}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="fw-medium text-dark">{e.description || "Cashflow Transaction"}</div>
                            <span
                              className={`badge ${
                                isCredit
                                  ? "bg-success-subtle text-success"
                                  : "bg-danger-subtle text-danger"
                              } fs-1 px-2 py-0 rounded-pill`}
                            >
                              {isCredit ? "✓ Inflow Received" : "✕ Outflow Disbursed"}
                            </span>
                          </td>
                          <td className="text-end">
                            {!isCredit ? (
                              <span className="fw-bold text-danger">
                                -₹{amt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td className="text-end">
                            {isCredit ? (
                              <span className="fw-bold text-success">
                                +₹{amt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td className="pe-4 text-end">
                            <span className="fw-bold text-dark font-monospace">
                              ₹{bal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default BankStatement;
