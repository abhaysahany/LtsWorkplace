import React, { useContext, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { AuthContext } from "../../../services/Auth";
import { fetchPaymentDashData } from "../../../services/AuthServices";
import {
  FaMoneyBillWave,
  FaArrowDown,
  FaArrowUp,
  FaUniversity,
  FaCoins,
  FaWallet,
  FaFileInvoiceDollar,
  FaPlus,
  FaEye,
  FaCheckCircle,
  FaExclamationCircle,
  FaList,
  FaReceipt,
} from "react-icons/fa";

function PaymentDashboard() {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [banks, setBanks] = useState([]);
  const [data, setData] = useState({
    project_payment: { total: 0, received: 0, pending: 0, dumped: 0 },
    addon: { total: 0, received: 0, pending: 0, dumped: 0 },
    given_by: {
      n2n_solutions: { total: 0, received: 0, balance: 0, dumped: 0 },
      personal: { total: 0, received: 0, balance: 0, dumped: 0 },
    },
    banks_total_balance: 0,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetchPaymentDashData();
      if (response.data && response.data.status === 200) {
        setData(response.data.data);
        setBanks(response.data.data.banks || []);
      }
    } catch (error) {
      console.error("Error fetching payment dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (val) => {
    const num = parseFloat(String(val).replace(/,/g, "")) || 0;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(num);
  };

  const proTotal = parseFloat(String(data.project_payment?.total || 0).replace(/,/g, "")) || 0;
  const proReceived = parseFloat(String(data.project_payment?.received || 0).replace(/,/g, "")) || 0;
  const proPending = parseFloat(String(data.project_payment?.pending || 0).replace(/,/g, "")) || 0;
  const proDumped = parseFloat(String(data.project_payment?.dumped || 0).replace(/,/g, "")) || 0;

  const addonTotal = parseFloat(String(data.addon?.total || 0).replace(/,/g, "")) || 0;
  const addonReceived = parseFloat(String(data.addon?.received || 0).replace(/,/g, "")) || 0;
  const addonPending = parseFloat(String(data.addon?.pending || 0).replace(/,/g, "")) || 0;

  const grandTotal = proTotal + addonTotal;
  const grandReceived = proReceived + addonReceived;
  const grandPending = proPending + addonPending;
  const collectionRate = grandTotal > 0 ? Math.round((grandReceived / grandTotal) * 100) : 0;

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header Banner */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #064e3b 0%, #0f766e 100%)",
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
                    <FaWallet className="fs-5" style={{ color: "#ffffff" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Cashflow & Treasury Command</h4>
                      <span className="badge bg-light text-dark px-2 py-1 fs-1 rounded-pill fw-bold">
                        Financial Terminal
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Welcome, <strong className="text-white">{user?.data?.name || "Administrator"}</strong>. Real-time receivables, liquidity, and payment vouchers.
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2 flex-wrap">
                  <Link
                    to="/payment/project-dues"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-success"
                  >
                    <FaArrowDown /> Receive Dues
                  </Link>
                  <Link
                    to="/payment/pay-salary"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaArrowUp /> Pay Salary
                  </Link>
                  <Link
                    to="/payment/pay-expences"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaPlus /> Expense
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status" style={{ width: "3rem", height: "3rem" }}>
                <span className="visually-hidden">Loading Treasury Data...</span>
              </div>
              <p className="mt-3 text-muted fw-semibold">Auditing bank balances and billing ledgers...</p>
            </div>
          ) : (
            <>
              {/* Financial KPI Ribbon */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                      borderLeft: "4px solid #3b82f6",
                    }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Contract Invoiced Value</span>
                      <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                        <FaFileInvoiceDollar />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-primary">{formatCurrency(grandTotal)}</h3>
                    <div className="text-muted fs-2">Projects + Addons Combined</div>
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
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Collected Receipts</span>
                      <div className="p-2 rounded-circle bg-success-subtle text-success">
                        <FaArrowDown />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-success">{formatCurrency(grandReceived)}</h3>
                    <div className="text-muted fs-2">
                      Collection Rate: <strong className="text-success">{collectionRate}%</strong>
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
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Outstanding Receivables</span>
                      <div className="p-2 rounded-circle bg-danger-subtle text-danger">
                        <FaExclamationCircle />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-danger">{formatCurrency(grandPending)}</h3>
                    <div className="text-muted fs-2">Uncollected Client Dues</div>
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
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Treasury Balances</span>
                      <div className="p-2 rounded-circle bg-info-subtle text-info">
                        <FaUniversity />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-info">{formatCurrency(data.banks_total_balance)}</h3>
                    <div className="text-muted fs-2">Active Banks & Cash Desks</div>
                  </div>
                </div>
              </div>

              {/* ERP Financial Statistics & Cashflow Analytics */}
              <div className="row g-4 mb-4">
                {/* Cashflow Realization & Recovery Distribution */}
                <div className="col-12 col-lg-7">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                          <FaMoneyBillWave className="text-success" /> Cashflow Realization & Recovery Statistics
                        </h6>
                        <span className="text-muted fs-1">Billing ledger conversion and pending pipeline</span>
                      </div>
                      <span className="badge bg-success-subtle text-success rounded-pill px-3 py-1 fs-1 fw-bold">
                        {collectionRate}% Realized
                      </span>
                    </div>

                    {/* Stacked Realization Bar */}
                    <div className="mb-4 pt-2">
                      <div className="d-flex justify-content-between text-muted fs-1 mb-1">
                        <span>Receipt Realization Progress</span>
                        <span>Total Billed: {formatCurrency(grandTotal)}</span>
                      </div>
                      <div className="progress rounded-pill overflow-hidden" style={{ height: "14px" }}>
                        <div
                          className="progress-bar bg-success"
                          style={{ width: `${grandTotal > 0 ? (grandReceived / grandTotal) * 100 : 0}%` }}
                          title={`Realized: ${formatCurrency(grandReceived)}`}
                        ></div>
                        <div
                          className="progress-bar bg-danger"
                          style={{ width: `${grandTotal > 0 ? (grandPending / grandTotal) * 100 : 0}%` }}
                          title={`Outstanding: ${formatCurrency(grandPending)}`}
                        ></div>
                        <div
                          className="progress-bar bg-secondary"
                          style={{ width: `${grandTotal > 0 ? (proDumped / grandTotal) * 100 : 0}%` }}
                          title={`Uncollectible / Dumped: ${formatCurrency(proDumped)}`}
                        ></div>
                      </div>
                    </div>

                    {/* Detailed Statistical Stream Comparison */}
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="fw-bold text-dark fs-2">Project Contracts Stream</span>
                            <span className="badge bg-primary-subtle text-primary rounded-pill px-2 fs-1">Core</span>
                          </div>
                          <div className="d-flex flex-column gap-1 fs-1">
                            <div className="d-flex justify-content-between">
                              <span className="text-muted">Total Invoiced:</span>
                              <strong>{formatCurrency(proTotal)}</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span className="text-success">Recovered:</span>
                              <strong className="text-success">{formatCurrency(proReceived)} ({proTotal > 0 ? Math.round((proReceived/proTotal)*100) : 0}%)</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span className="text-danger">Uncollected Due:</span>
                              <strong className="text-danger">{formatCurrency(proPending)}</strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="p-3 rounded-3 bg-light border">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="fw-bold text-dark fs-2">Addon Modules Stream</span>
                            <span className="badge bg-info-subtle text-info rounded-pill px-2 fs-1">Addons</span>
                          </div>
                          <div className="d-flex flex-column gap-1 fs-1">
                            <div className="d-flex justify-content-between">
                              <span className="text-muted">Total Invoiced:</span>
                              <strong>{formatCurrency(addonTotal)}</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span className="text-success">Recovered:</span>
                              <strong className="text-success">{formatCurrency(addonReceived)} ({addonTotal > 0 ? Math.round((addonReceived/addonTotal)*100) : 0}%)</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span className="text-danger">Uncollected Due:</span>
                              <strong className="text-danger">{formatCurrency(addonPending)}</strong>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Treasury Liquidity & Vault Distribution */}
                <div className="col-12 col-lg-5">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0">Treasury Asset Allocation</h6>
                        <span className="text-muted fs-1">Confirmed bank vs physical cash vaults</span>
                      </div>
                      <span className="badge bg-info-subtle text-info rounded-pill px-2 py-1 fs-1 fw-bold">
                        {banks.length} Accounts
                      </span>
                    </div>

                    {(() => {
                      let bankTotal = 0;
                      let cashTotal = 0;
                      banks.forEach((b) => {
                        const bal = parseFloat(b.balance) || 0;
                        if ((b.bank_name || "").toLowerCase().includes("cash")) {
                          cashTotal += bal;
                        } else {
                          bankTotal += bal;
                        }
                      });
                      const totalVault = bankTotal + cashTotal;
                      const bankPct = totalVault > 0 ? Math.round((bankTotal / totalVault) * 100) : 50;
                      const cashPct = 100 - bankPct;

                      return (
                        <div className="d-flex flex-column gap-3">
                          <div className="p-3 rounded-4 bg-light text-center">
                            <span className="text-muted fs-1 text-uppercase fw-semibold">Total Verified Liquidity</span>
                            <h3 className="fw-bolder text-dark my-1">{formatCurrency(totalVault)}</h3>
                            <span className="badge bg-success-subtle text-success fs-1 rounded-pill px-2">Ready Capital</span>
                          </div>

                          <div>
                            <div className="d-flex justify-content-between fs-2 mb-1">
                              <span className="d-flex align-items-center gap-1 text-muted">
                                <FaUniversity className="text-primary" /> Corporate Banks ({bankPct}%)
                              </span>
                              <strong className="text-dark">{formatCurrency(bankTotal)}</strong>
                            </div>
                            <div className="progress rounded-pill mb-3" style={{ height: "8px" }}>
                              <div className="progress-bar bg-primary" style={{ width: `${bankPct}%` }}></div>
                            </div>

                            <div className="d-flex justify-content-between fs-2 mb-1">
                              <span className="d-flex align-items-center gap-1 text-muted">
                                <FaCoins className="text-success" /> Physical Cash Desks ({cashPct}%)
                              </span>
                              <strong className="text-dark">{formatCurrency(cashTotal)}</strong>
                            </div>
                            <div className="progress rounded-pill" style={{ height: "8px" }}>
                              <div className="progress-bar bg-success" style={{ width: `${cashPct}%` }}></div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Revenue Stream Matrix by Channel */}
              <div className="row g-4 mb-4">
                {/* Projects Stream */}
                <div className="col-12 col-md-6 col-xl-3">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="fw-bold text-dark mb-0">Project Contracts</h6>
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-2 fs-1">Core</span>
                    </div>
                    <div className="d-flex flex-column gap-2 mt-2 fs-2">
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Total Value:</span>
                        <strong className="text-dark">{formatCurrency(proTotal)}</strong>
                      </div>
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Received:</span>
                        <strong className="text-success">{formatCurrency(proReceived)}</strong>
                      </div>
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Pending Due:</span>
                        <strong className="text-danger">{formatCurrency(proPending)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Addons Stream */}
                <div className="col-12 col-md-6 col-xl-3">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="fw-bold text-dark mb-0">Addon Modules</h6>
                      <span className="badge bg-success-subtle text-success rounded-pill px-2 fs-1">Modules</span>
                    </div>
                    <div className="d-flex flex-column gap-2 mt-2 fs-2">
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Total Value:</span>
                        <strong className="text-dark">{formatCurrency(addonTotal)}</strong>
                      </div>
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Received:</span>
                        <strong className="text-success">{formatCurrency(addonReceived)}</strong>
                      </div>
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Pending Due:</span>
                        <strong className="text-danger">{formatCurrency(addonPending)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* N2N Solutions Stream */}
                <div className="col-12 col-md-6 col-xl-3">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="fw-bold text-dark mb-0">N2N Solutions</h6>
                      <span className="badge bg-info-subtle text-info rounded-pill px-2 fs-1">Partner</span>
                    </div>
                    <div className="d-flex flex-column gap-2 mt-2 fs-2">
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Total Contract:</span>
                        <strong className="text-dark">{formatCurrency(data.given_by?.n2n_solutions?.total)}</strong>
                      </div>
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Received:</span>
                        <strong className="text-success">{formatCurrency(data.given_by?.n2n_solutions?.received)}</strong>
                      </div>
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Balance Due:</span>
                        <strong className="text-danger">{formatCurrency(data.given_by?.n2n_solutions?.balance)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Personal Invoicing Stream */}
                <div className="col-12 col-md-6 col-xl-3">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="fw-bold text-dark mb-0">Personal Retainers</h6>
                      <span className="badge bg-purple-subtle rounded-pill px-2 fs-1" style={{ background: "#f3e8ff", color: "#9333ea" }}>Direct</span>
                    </div>
                    <div className="d-flex flex-column gap-2 mt-2 fs-2">
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Total Contract:</span>
                        <strong className="text-dark">{formatCurrency(data.given_by?.personal?.total)}</strong>
                      </div>
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Received:</span>
                        <strong className="text-success">{formatCurrency(data.given_by?.personal?.received)}</strong>
                      </div>
                      <div className="d-flex justify-content-between p-2 rounded-2 bg-light">
                        <span className="text-muted">Balance Due:</span>
                        <strong className="text-danger">{formatCurrency(data.given_by?.personal?.balance)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Treasury Accounts & Bank Matrix */}
              <div className="card border-0 shadow-sm rounded-4 mb-4 bg-white overflow-hidden">
                <div className="card-header bg-white border-0 pt-4 px-4 pb-2 d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="fw-bold mb-0">Registered Treasury & Cash Accounts</h5>
                    <p className="text-muted fs-2 mb-0">Confirmed balances across physical vaults and corporate bank accounts</p>
                  </div>
                  <Link to="/banks/add-bank" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                    <FaPlus className="me-1" /> Add Account
                  </Link>
                </div>

                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr className="fs-2 text-uppercase text-muted">
                          <th className="ps-4">Account Title</th>
                          <th>Account Type</th>
                          <th>Holder / Routing Details</th>
                          <th className="text-end">Confirmed Balance</th>
                          <th className="text-center pe-4">Statement</th>
                        </tr>
                      </thead>
                      <tbody>
                        {banks.map((bank) => {
                          const isCash = (bank.bank_name || "").toLowerCase().includes("cash");
                          return (
                            <tr key={bank.id}>
                              <td className="ps-4">
                                <div className="fw-bold text-dark fs-2 d-flex align-items-center gap-2">
                                  {isCash ? (
                                    <FaCoins className="text-success" />
                                  ) : (
                                    <FaUniversity className="text-primary" />
                                  )}
                                  {bank.bank_name}
                                </div>
                              </td>
                              <td>
                                <span className={`badge rounded-pill ${isCash ? "bg-success-subtle text-success" : "bg-primary-subtle text-primary"}`}>
                                  {isCash ? "Cash Desk" : "Bank Account"}
                                </span>
                              </td>
                              <td className="text-muted fs-2">
                                <div>{bank.account_holder_name || "Enterprise Treasury"}</div>
                                {bank.account_number && (
                                  <small className="fs-1 text-muted">A/C: {bank.account_number}</small>
                                )}
                              </td>
                              <td className="text-end font-monospace fw-bold text-dark fs-2">
                                {formatCurrency(bank.balance)}
                              </td>
                              <td className="text-center pe-4">
                                <Link
                                  to={`/bank/statement/${bank.id}`}
                                  className="btn btn-light btn-sm rounded-pill px-3 py-1 fs-1"
                                >
                                  <FaReceipt className="me-1" /> Statement
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                        {banks.length === 0 && (
                          <tr>
                            <td colSpan="5" className="text-center py-4 text-muted fs-2">
                              No bank or cash accounts configured.
                            </td>
                          </tr>
                        )}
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

export default PaymentDashboard;
