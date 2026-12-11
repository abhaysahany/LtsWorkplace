import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getBalanceSheetReport } from "../../../services/AuthServices";
import toast from "react-hot-toast";
import ReportDateFilter from "./ReportDateFilter";
import {
  FaBalanceScale,
  FaFileExport,
  FaPrint,
  FaUniversity,
  FaCoins,
  FaFolder,
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";

function BalanceSheet() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [filterParams, setFilterParams] = useState({ filter_type: "all" });

  const loadData = async (params = filterParams) => {
    setLoading(true);
    try {
      const res = await getBalanceSheetReport(params);
      if (res.data && res.data.status === 200) {
        setData(res.data.data);
      } else {
        toast.error("Failed to load Balance Sheet");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(filterParams);
  }, []);

  const handleFilterChange = (newParams) => {
    setFilterParams(newParams);
    loadData(newParams);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(val || 0);
  };

  const assets = data?.assets || {};
  const currentAssets = assets?.current_assets || {};
  const liabilities = data?.liabilities || {};
  const currentLiabilities = liabilities?.current_liabilities || {};
  const equity = data?.equity || {};
  const audit = data?.audit || {};
  const accounts = data?.accounts || [];
  const activePeriodLabel = data?.period_label || "All Time";

  const exportCSV = () => {
    if (!data) return;
    let csv = `BALANCE SHEET / STATEMENT OF FINANCIAL POSITION\nAs of Date: ${data.as_of_date} (${activePeriodLabel})\n\n`;
    csv += "SECTION,LINE ITEM,AMOUNT (INR)\n";
    csv += `CURRENT ASSETS,Cash in Hand & Vaults,${currentAssets.cash_in_vaults}\n`;
    csv += `CURRENT ASSETS,Bank Deposits,${currentAssets.bank_deposits}\n`;
    csv += `CURRENT ASSETS,Total Cash & Equivalents,${currentAssets.total_cash_and_equivalents}\n`;
    csv += `CURRENT ASSETS,Project Accounts Receivable,${currentAssets.project_accounts_receivable}\n`;
    csv += `CURRENT ASSETS,Addon Accounts Receivable,${currentAssets.addon_accounts_receivable}\n`;
    csv += `CURRENT ASSETS,TOTAL ASSETS,${assets.total_assets}\n\n`;
    csv += `CURRENT LIABILITIES,Staff Salary Payables,${currentLiabilities.staff_salary_payables}\n`;
    csv += `CURRENT LIABILITIES,TOTAL LIABILITIES,${liabilities.total_liabilities}\n\n`;
    csv += `EQUITY,Working Capital & Retained Reserves,${equity.working_capital}\n`;
    csv += `EQUITY,TOTAL EQUITY,${equity.total_equity}\n\n`;
    csv += `AUDIT,Total Liabilities & Equity,${audit.total_liabilities_and_equity}\n`;
    csv += `AUDIT,Balanced Check,${audit.is_balanced ? "BALANCED" : "VARIANCE"}\n`;

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `balance-sheet-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Balance sheet exported to CSV");
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header Banner */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
              color: "#fff",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12 col-md-8">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3 d-flex align-items-center justify-content-center"
                    style={{
                      background: "rgba(255, 255, 255, 0.15)",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      width: "54px",
                      height: "54px",
                    }}
                  >
                    <FaBalanceScale className="fs-5" style={{ color: "#ffffff" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Balance Sheet (Financial Position)</h4>
                      <span
                        className={`badge px-2 py-1 fs-1 rounded-pill ${
                          audit.is_balanced ? "bg-success text-white" : "bg-danger text-white"
                        }`}
                      >
                        {audit.is_balanced ? "✓ Perfectly Balanced" : "Audit Variance"}
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Statement of organizational assets, current liabilities, and net equity position as of {data?.as_of_date || "Today"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <button
                    onClick={exportCSV}
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaFileExport /> Export CSV
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaPrint /> Print
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Date & Period Filter Component */}
          <ReportDateFilter onFilterChange={handleFilterChange} activeLabel={activePeriodLabel} />

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                <span className="visually-hidden">Calculating Balance Sheet...</span>
              </div>
              <p className="mt-3 text-muted fw-semibold">Auditing assets, liabilities and equity reserves...</p>
            </div>
          ) : (
            <>
              {/* Topline Summary KPI Matrix */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                      borderLeft: "4px solid #3b82f6",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Total Assets</span>
                    <h3 className="fw-bolder text-primary my-1">{formatCurrency(assets.total_assets)}</h3>
                    <div className="fs-2 text-muted">
                      Cash + Receivables
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #fff1f2 0%, #ffffff 100%)",
                      borderLeft: "4px solid #f43f5e",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Total Liabilities</span>
                    <h3 className="fw-bolder text-danger my-1">{formatCurrency(liabilities.total_liabilities)}</h3>
                    <div className="fs-2 text-muted">
                      Salary dues & Payables
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                      borderLeft: "4px solid #10b981",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Net Working Capital</span>
                    <h3 className="fw-bolder text-success my-1">{formatCurrency(equity.working_capital)}</h3>
                    <div className="fs-2 text-muted">
                      Assets - Liabilities
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%)",
                      borderLeft: "4px solid #14b8a6",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Quick Ratio / Solvency</span>
                    <h3 className="fw-bolder text-info my-1">
                      {typeof audit.quick_ratio === "number" ? `${audit.quick_ratio}x` : audit.quick_ratio}
                    </h3>
                    <div className="fs-2 text-muted d-flex align-items-center gap-1">
                      {audit.is_balanced ? (
                        <FaCheckCircle className="text-success" />
                      ) : (
                        <FaExclamationTriangle className="text-danger" />
                      )}
                      {audit.is_balanced ? "100% Balanced" : "Variance alert"}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2-Column Standard GAAP Balance Sheet Layout */}
              <div className="row g-4 mb-4">
                {/* LEFT COLUMN: ASSETS */}
                <div className="col-12 col-lg-6">
                  <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden bg-white">
                    <div className="card-header bg-primary bg-opacity-10 border-0 pt-4 px-4 pb-3 d-flex justify-content-between align-items-center">
                      <div>
                        <h5 className="fw-bold text-primary mb-0">Assets (Resources Owned)</h5>
                        <p className="text-muted fs-2 mb-0">Liquid cash, bank vaults & uncollected accounts receivable</p>
                      </div>
                      <span className="badge bg-primary text-white rounded-pill px-3 py-2 fw-bold fs-2">
                        {formatCurrency(assets.total_assets)}
                      </span>
                    </div>

                    <div className="card-body p-0">
                      <table className="table table-hover mb-0 align-middle">
                        <thead className="table-light">
                          <tr className="fs-2 text-uppercase text-muted">
                            <th className="ps-4">Asset Class</th>
                            <th className="text-end pe-4">Carrying Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="table-light fw-bold">
                            <td colSpan="2" className="ps-4 text-muted fs-1 text-uppercase">
                              1. Liquid Cash & Bank Equivalents
                            </td>
                          </tr>
                          <tr>
                            <td className="ps-4">
                              <span className="fw-semibold text-dark fs-2">Bank Account Deposits</span>
                              <div className="fs-1 text-muted">Active balances across registered banks</div>
                            </td>
                            <td className="text-end pe-4 font-monospace fw-semibold text-dark fs-2">
                              {formatCurrency(currentAssets.bank_deposits)}
                            </td>
                          </tr>
                          <tr>
                            <td className="ps-4">
                              <span className="fw-semibold text-dark fs-2">Physical Cash Desks & Vaults</span>
                              <div className="fs-1 text-muted">On-hand petty cash & registered cash vaults</div>
                            </td>
                            <td className="text-end pe-4 font-monospace fw-semibold text-dark fs-2">
                              {formatCurrency(currentAssets.cash_in_vaults)}
                            </td>
                          </tr>
                          <tr className="bg-light">
                            <td className="ps-4 fw-bold text-secondary fs-2">Total Treasury Liquidity</td>
                            <td className="text-end pe-4 font-monospace fw-bold text-primary fs-2">
                              {formatCurrency(currentAssets.total_cash_and_equivalents)}
                            </td>
                          </tr>

                          <tr className="table-light fw-bold">
                            <td colSpan="2" className="ps-4 text-muted fs-1 text-uppercase">
                              2. Accounts Receivable (Invoiced Uncollected)
                            </td>
                          </tr>
                          <tr>
                            <td className="ps-4">
                              <span className="fw-semibold text-dark fs-2">Project Milestone Dues</span>
                              <div className="fs-1 text-muted">Contract balances pending client settlement</div>
                            </td>
                            <td className="text-end pe-4 font-monospace fw-semibold text-dark fs-2">
                              {formatCurrency(currentAssets.project_accounts_receivable)}
                            </td>
                          </tr>
                          <tr>
                            <td className="ps-4">
                              <span className="fw-semibold text-dark fs-2">Addon Deliverable Dues</span>
                              <div className="fs-1 text-muted">Supplementary feature and change order dues</div>
                            </td>
                            <td className="text-end pe-4 font-monospace fw-semibold text-dark fs-2">
                              {formatCurrency(currentAssets.addon_accounts_receivable)}
                            </td>
                          </tr>
                          <tr className="bg-light">
                            <td className="ps-4 fw-bold text-secondary fs-2">Total Accounts Receivable</td>
                            <td className="text-end pe-4 font-monospace fw-bold text-primary fs-2">
                              {formatCurrency(currentAssets.total_accounts_receivable)}
                            </td>
                          </tr>

                          {/* TOTAL ASSETS FOOTER */}
                          <tr className="table-primary fw-bold fs-3">
                            <td className="ps-4 py-3 text-primary text-uppercase">TOTAL ASSETS</td>
                            <td className="text-end pe-4 py-3 font-monospace text-primary fs-4">
                              {formatCurrency(assets.total_assets)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: LIABILITIES & EQUITY */}
                <div className="col-12 col-lg-6">
                  <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden d-flex flex-column justify-content-between bg-white">
                    <div>
                      <div className="card-header bg-danger bg-opacity-10 border-0 pt-4 px-4 pb-3 d-flex justify-content-between align-items-center">
                        <div>
                          <h5 className="fw-bold text-danger mb-0">Liabilities & Equity (Claims on Assets)</h5>
                          <p className="text-muted fs-2 mb-0">Obligations owed to staff/vendors and net retained capital</p>
                        </div>
                        <span className="badge bg-dark text-white rounded-pill px-3 py-2 fw-bold fs-2">
                          {formatCurrency(audit.total_liabilities_and_equity)}
                        </span>
                      </div>

                      <div className="card-body p-0">
                        <table className="table table-hover mb-0 align-middle">
                          <thead className="table-light">
                            <tr className="fs-2 text-uppercase text-muted">
                              <th className="ps-4">Obligation / Capital Head</th>
                              <th className="text-end pe-4">Carrying Value</th>
                            </tr>
                          </thead>
                          <tbody>
                            {/* LIABILITIES */}
                            <tr className="table-light fw-bold">
                              <td colSpan="2" className="ps-4 text-muted fs-1 text-uppercase">
                                1. Current Liabilities (Due within 1 Year)
                              </td>
                            </tr>
                            <tr>
                              <td className="ps-4">
                                <span className="fw-semibold text-dark fs-2">Staff Salary Dues & Accruals</span>
                                <div className="fs-1 text-muted">Unsettled payroll compensation owed to employees</div>
                              </td>
                              <td className="text-end pe-4 font-monospace fw-semibold text-danger fs-2">
                                {formatCurrency(currentLiabilities.staff_salary_payables)}
                              </td>
                            </tr>
                            <tr>
                              <td className="ps-4">
                                <span className="fw-semibold text-dark fs-2">Operational Payables</span>
                                <div className="fs-1 text-muted">Pending vendor & supplier vouchers</div>
                              </td>
                              <td className="text-end pe-4 font-monospace fw-semibold text-dark fs-2">
                                {formatCurrency(currentLiabilities.operational_payables)}
                              </td>
                            </tr>
                            <tr className="bg-light">
                              <td className="ps-4 fw-bold text-secondary fs-2">TOTAL LIABILITIES</td>
                              <td className="text-end pe-4 font-monospace fw-bold text-danger fs-2">
                                {formatCurrency(liabilities.total_liabilities)}
                              </td>
                            </tr>

                            {/* EQUITY */}
                            <tr className="table-light fw-bold">
                              <td colSpan="2" className="ps-4 text-muted fs-1 text-uppercase">
                                2. Equity & Operating Capital
                              </td>
                            </tr>
                            <tr>
                              <td className="ps-4">
                                <span className="fw-semibold text-dark fs-2">Net Working Capital</span>
                                <div className="fs-1 text-muted">Surplus liquidity buffer (Current Assets - Liabilities)</div>
                              </td>
                              <td className="text-end pe-4 font-monospace fw-semibold text-success fs-2">
                                {formatCurrency(equity.working_capital)}
                              </td>
                            </tr>
                            <tr>
                              <td className="ps-4">
                                <span className="fw-semibold text-dark fs-2">Retained Earnings & Reserves</span>
                                <div className="fs-1 text-muted">Cumulative business operating reserves</div>
                              </td>
                              <td className="text-end pe-4 font-monospace fw-semibold text-dark fs-2">
                                {formatCurrency(equity.retained_earnings)}
                              </td>
                            </tr>
                            <tr className="bg-light">
                              <td className="ps-4 fw-bold text-secondary fs-2">TOTAL EQUITY & RESERVES</td>
                              <td className="text-end pe-4 font-monospace fw-bold text-success fs-2">
                                {formatCurrency(equity.total_equity)}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* TOTAL LIABILITIES & EQUITY FOOTER */}
                    <div className="border-top">
                      <table className="table mb-0">
                        <tbody>
                          <tr className="table-dark fw-bold fs-3">
                            <td className="ps-4 py-3 text-uppercase">TOTAL LIABILITIES & EQUITY</td>
                            <td className="text-end pe-4 py-3 font-monospace fs-4 text-white">
                              {formatCurrency(audit.total_liabilities_and_equity)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Accounts Snapshot Table */}
              <div className="card border-0 shadow-sm rounded-4 bg-white">
                <div className="card-header bg-white border-0 pt-4 px-4 pb-2">
                  <h5 className="fw-bold mb-0">Accounts & Liquidity Registry</h5>
                  <p className="text-muted fs-2 mb-0">Active bank accounts and cash vaults underpinning the balance sheet</p>
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr className="fs-2 text-uppercase text-muted">
                          <th className="ps-4">Account Title</th>
                          <th>Type</th>
                          <th>Account / Routing Details</th>
                          <th className="text-end pe-4">Confirmed Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {accounts.map((acc) => (
                          <tr key={acc.id}>
                            <td className="ps-4 fw-semibold text-dark fs-2">
                              {acc.type === "Cash" ? (
                                <FaCoins className="text-success me-2" />
                              ) : (
                                <FaUniversity className="text-primary me-2" />
                              )}
                              {acc.name}
                            </td>
                            <td>
                              <span className={`badge rounded-pill ${acc.type === "Cash" ? "bg-success-subtle text-success" : "bg-primary-subtle text-primary"}`}>
                                {acc.type}
                              </span>
                            </td>
                            <td className="text-muted fs-2">
                              {acc.account_number ? `A/C: ${acc.account_number}` : "Petty Cash Desk"}
                              {acc.ifsc_code ? ` | IFSC: ${acc.ifsc_code}` : ""}
                            </td>
                            <td className="text-end pe-4 font-monospace fw-bold text-dark fs-2">
                              {formatCurrency(acc.balance)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default BalanceSheet;
