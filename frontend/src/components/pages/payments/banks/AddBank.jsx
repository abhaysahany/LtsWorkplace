import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../../layouts/MainLayout";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { addNewBank, getAllBanks } from "../../../../services/AuthServices";
import toast from "react-hot-toast";
import {
  FaUniversity,
  FaMoneyBillWave,
  FaWallet,
  FaPlus,
  FaSearch,
  FaFileExport,
  FaSyncAlt,
  FaThLarge,
  FaList,
  FaEdit,
  FaBook,
  FaQrcode,
  FaCheckCircle,
  FaInfoCircle,
  FaShieldAlt,
  FaArrowRight,
  FaCoins,
} from "react-icons/fa";

const AddBank = () => {
  const [loading, setLoading] = useState(false);
  const [banks, setBanks] = useState([]);
  const [accountType, setAccountType] = useState("Bank"); // 'Bank' | 'Cash'
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All"); // 'All' | 'Bank' | 'Cash'
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
    setValue,
  } = useForm({
    defaultValues: {
      name: "",
      holder: "",
      balance: "",
      branch: "",
      account_no: "",
      ifsc: "",
      upi_id: "",
    },
  });

  const loadBanks = async () => {
    setLoading(true);
    try {
      const response = await getAllBanks();
      if (response.data && (response.data.status === 200 || response.data.banks)) {
        setBanks(response.data.banks || []);
      } else {
        toast.error("Failed to load accounts");
      }
    } catch (error) {
      console.error("Error loading banks:", error);
      toast.error("Failed to load cashflow accounts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanks();
  }, []);

  const handleAccountTypeChange = (type) => {
    setAccountType(type);
    if (type === "Cash") {
      setValue("name", "Office Cash Vault");
      setValue("holder", "Finance Manager");
      setValue("branch", "Main Branch / Head Office");
      setValue("account_no", "CASH-VAULT-01");
      setValue("ifsc", "CASH0000001");
    } else {
      setValue("name", "");
      setValue("holder", "");
      setValue("branch", "");
      setValue("account_no", "");
      setValue("ifsc", "");
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        bank_name: data.name,
        account_holder_name: data.holder,
        account_type: accountType,
      };

      const response = await addNewBank(payload);
      if (response.data && (response.data.status === 201 || response.data.status === 200)) {
        toast.success(
          response.data.message || `${accountType} account provisioned successfully!`
        );
        reset();
        loadBanks();
      } else {
        toast.error("Account provisioning failed");
      }
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setError(field, { message: errs[field][0] });
        });
        toast.error("Please resolve the validation errors");
      } else {
        toast.error(error.response?.data?.message || "Account creation failed");
      }
    }
  };

  // KPI Calculations
  const stats = useMemo(() => {
    let totalLiquidity = 0;
    let bankLiquidity = 0;
    let cashLiquidity = 0;
    let bankCount = 0;
    let cashCount = 0;

    banks.forEach((b) => {
      const bal = parseFloat(b.balance) || 0;
      totalLiquidity += bal;
      const isCash =
        (b.bank_name || "").toLowerCase().includes("cash") ||
        (b.account_type || "").toLowerCase().includes("cash") ||
        (b.account_holder_name || "").toLowerCase().includes("cash");

      if (isCash) {
        cashLiquidity += bal;
        cashCount += 1;
      } else {
        bankLiquidity += bal;
        bankCount += 1;
      }
    });

    return {
      total: banks.length,
      totalLiquidity,
      bankLiquidity,
      cashLiquidity,
      bankCount,
      cashCount,
    };
  }, [banks]);

  // Filtering
  const filteredBanks = useMemo(() => {
    return banks.filter((b) => {
      const isCash =
        (b.bank_name || "").toLowerCase().includes("cash") ||
        (b.account_type || "").toLowerCase().includes("cash");

      if (typeFilter === "Bank" && isCash) return false;
      if (typeFilter === "Cash" && !isCash) return false;

      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        (b.bank_name && b.bank_name.toLowerCase().includes(q)) ||
        (b.account_holder_name && b.account_holder_name.toLowerCase().includes(q)) ||
        (b.account_number && b.account_number.toLowerCase().includes(q)) ||
        (b.ifsc_code && b.ifsc_code.toLowerCase().includes(q)) ||
        (b.upi_id && b.upi_id.toLowerCase().includes(q))
      );
    });
  }, [banks, typeFilter, searchTerm]);

  // CSV Export
  const exportToCSV = () => {
    if (filteredBanks.length === 0) {
      toast.error("No account records to export");
      return;
    }
    const headers = [
      "ID",
      "Account Name",
      "Account Type",
      "Holder",
      "Account No",
      "Branch",
      "IFSC Code",
      "UPI ID",
      "Balance (INR)",
    ];
    const rows = filteredBanks.map((b) => {
      const isCash = (b.bank_name || "").toLowerCase().includes("cash");
      return [
        b.id,
        `"${b.bank_name || ""}"`,
        isCash ? "Cash Desk" : "Bank Account",
        `"${b.account_holder_name || ""}"`,
        `"${b.account_number || ""}"`,
        `"${b.branch_name || ""}"`,
        `"${b.ifsc_code || ""}"`,
        `"${b.upi_id || ""}"`,
        b.balance || "0.00",
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Banks_and_Cash_Accounts_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Accounts list exported to CSV");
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
                    <FaUniversity className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Banks & Cash Accounts</h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">Cashflow ERP</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Corporate treasury registry, bank accounts, petty cash desks & liquid capital management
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
                    <FaMoneyBillWave className="fs-1" /> Inflow Ledger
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

          {/* KPI Ribbon */}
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
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Liquid Capital</span>
                  <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                    <FaCoins />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-dark">
                    ₹{stats.totalLiquidity.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </h3>
                  <span className="badge bg-primary-subtle text-primary fs-1">
                    {stats.total} Total Accts
                  </span>
                </div>
                <div className="mt-2 text-muted fs-2">Consolidated Treasury Reserves</div>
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
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Bank Balances</span>
                  <div className="p-2 rounded-circle bg-success-subtle text-success">
                    <FaUniversity />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-success">
                    ₹{stats.bankLiquidity.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </h3>
                  <span className="badge bg-success text-white fs-1">
                    {stats.bankCount} Bank{stats.bankCount !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="mt-2 text-muted fs-2">Commercial & Current Accounts</div>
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
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Cash in Hand / Desks</span>
                  <div className="p-2 rounded-circle bg-warning-subtle text-warning">
                    <FaMoneyBillWave />
                  </div>
                </div>
                <div className="d-flex align-items-baseline justify-content-between">
                  <h3 className="fw-bolder mb-0 text-warning">
                    ₹{stats.cashLiquidity.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </h3>
                  <span className="badge bg-warning text-dark fs-1">
                    {stats.cashCount} Desk{stats.cashCount !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="mt-2 text-muted fs-2">Office Vaults & Petty Cash</div>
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
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Direct Actions</span>
                  <div className="p-2 rounded-circle bg-info-subtle text-info">
                    <FaShieldAlt />
                  </div>
                </div>
                <div className="d-flex flex-column gap-1 pt-1">
                  <Link
                    to="/payment/pay-salary"
                    className="btn btn-sm btn-outline-primary rounded-pill d-flex align-items-center justify-content-between py-1 px-3 fs-2"
                  >
                    <span>Disburse Salary</span>
                    <FaArrowRight className="fs-1" />
                  </Link>
                  <Link
                    to="/payment/pay-expences"
                    className="btn btn-sm btn-outline-secondary rounded-pill d-flex align-items-center justify-content-between py-1 px-3 fs-2"
                  >
                    <span>Log Operational Expense</span>
                    <FaArrowRight className="fs-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Left Column: Account Creation Form */}
            <div className="col-12 col-xl-4">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 sticky-top" style={{ top: "90px" }}>
                <div className="card-header bg-white py-3 px-4 border-bottom">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                      <FaPlus className="text-primary" /> Provision New Account
                    </h6>
                    <span className="badge bg-light text-muted border fs-1">Cashflow</span>
                  </div>

                  {/* Account Type Toggle */}
                  <div className="btn-group w-100 p-1 bg-light rounded-pill" role="group">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        accountType === "Bank"
                          ? "btn-primary shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => handleAccountTypeChange("Bank")}
                    >
                      <FaUniversity className="me-1" /> Bank Account
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        accountType === "Cash"
                          ? "btn-warning text-dark shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => handleAccountTypeChange("Cash")}
                    >
                      <FaMoneyBillWave className="me-1" /> Cash Desk / Vault
                    </button>
                  </div>
                </div>

                <div className="card-body p-4">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        {accountType === "Bank" ? "Bank / Institution Name" : "Cash Ledger / Vault Name"}{" "}
                        <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        {...register("name", {
                          required: "Account name field is required",
                        })}
                        className={`form-control bg-light border ${errors.name ? "is-invalid" : ""}`}
                        placeholder={
                          accountType === "Bank"
                            ? "e.g. HDFC Bank, ICICI Bank"
                            : "e.g. Main Office Cash Vault, Petty Cash Desk"
                        }
                      />
                      {errors.name && (
                        <div className="text-danger fs-1 mt-1">{errors.name.message}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        {accountType === "Bank" ? "Account Holder / Entity Name" : "Custodian / Responsible Person"}{" "}
                        <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        {...register("holder", {
                          required: "Holder name field is required",
                        })}
                        className={`form-control bg-light border ${errors.holder ? "is-invalid" : ""}`}
                        placeholder="e.g. LifeLeads Technologies Pvt Ltd"
                      />
                      {errors.holder && (
                        <div className="text-danger fs-1 mt-1">{errors.holder.message}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Opening Balance (₹) <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 text-muted">₹</span>
                        <input
                          type="number"
                          step="0.01"
                          {...register("balance", {
                            required: "Opening balance field is required",
                          })}
                          className={`form-control border-start-0 ps-0 ${errors.balance ? "is-invalid" : ""}`}
                          placeholder="e.g. 50000.00"
                        />
                      </div>
                      {errors.balance && (
                        <div className="text-danger fs-1 mt-1">{errors.balance.message}</div>
                      )}
                    </div>

                    {accountType === "Bank" && (
                      <>
                        <div className="row g-2 mb-3">
                          <div className="col-6">
                            <label className="form-label fw-semibold text-dark fs-2 mb-1">
                              Account Number
                            </label>
                            <input
                              type="text"
                              {...register("account_no")}
                              className="form-control bg-light border"
                              placeholder="e.g. 501004928194"
                            />
                          </div>
                          <div className="col-6">
                            <label className="form-label fw-semibold text-dark fs-2 mb-1">
                              IFSC Code
                            </label>
                            <input
                              type="text"
                              {...register("ifsc")}
                              className="form-control bg-light border"
                              placeholder="e.g. HDFC0001234"
                            />
                          </div>
                        </div>

                        <div className="row g-2 mb-3">
                          <div className="col-6">
                            <label className="form-label fw-semibold text-dark fs-2 mb-1">
                              Branch Name
                            </label>
                            <input
                              type="text"
                              {...register("branch")}
                              className="form-control bg-light border"
                              placeholder="e.g. Koramangala"
                            />
                          </div>
                          <div className="col-6">
                            <label className="form-label fw-semibold text-dark fs-2 mb-1">
                              UPI ID / VPA
                            </label>
                            <input
                              type="text"
                              {...register("upi_id")}
                              className="form-control bg-light border"
                              placeholder="e.g. lifeleads@hdfcbank"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting || loading}
                        className="btn btn-primary w-100 rounded-pill py-2 shadow-sm d-flex align-items-center justify-content-center gap-2 fw-semibold"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                            <span>Provisioning...</span>
                          </>
                        ) : (
                          <>
                            <FaCheckCircle /> Provision {accountType} Account
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Right Column: Account Directory & Ledgers */}
            <div className="col-12 col-xl-8">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
                {/* Search & Filter Header */}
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
                        All ({banks.length})
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm rounded-pill fw-semibold ${
                          typeFilter === "Bank" ? "btn-primary shadow-sm" : "btn-light text-muted"
                        }`}
                        onClick={() => setTypeFilter("Bank")}
                      >
                        Banks ({stats.bankCount})
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm rounded-pill fw-semibold ${
                          typeFilter === "Cash" ? "btn-warning text-dark shadow-sm" : "btn-light text-muted"
                        }`}
                        onClick={() => setTypeFilter("Cash")}
                      >
                        Cash Desks ({stats.cashCount})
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
                          placeholder="Search accounts..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>

                      {/* View Switcher */}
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

                      {/* Export CSV */}
                      <button
                        type="button"
                        onClick={exportToCSV}
                        className="btn btn-outline-secondary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                        title="Export CSV"
                      >
                        <FaFileExport /> Export
                      </button>

                      <button
                        type="button"
                        onClick={loadBanks}
                        className="btn btn-light btn-sm rounded-circle p-2 text-muted"
                        title="Refresh"
                      >
                        <FaSyncAlt className={loading ? "fa-spin" : ""} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Content: Table or Grid View */}
                {loading && banks.length === 0 ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary mb-3" role="status"></div>
                    <p className="text-muted">Loading Treasury Accounts...</p>
                  </div>
                ) : filteredBanks.length === 0 ? (
                  <div className="text-center py-5">
                    <FaUniversity className="fs-9 text-muted mb-2 opacity-50" />
                    <h6 className="fw-bold text-dark">No Accounts Found</h6>
                    <p className="text-muted fs-2">Try adjusting your search query or add a new account.</p>
                  </div>
                ) : viewMode === "table" ? (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">Account & Type</th>
                          <th className="text-uppercase fs-1 fw-bold text-muted">Holder / Entity</th>
                          <th className="text-uppercase fs-1 fw-bold text-muted">Account Identifier</th>
                          <th className="text-uppercase fs-1 fw-bold text-muted">Current Balance</th>
                          <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBanks.map((b) => {
                          const isCash =
                            (b.bank_name || "").toLowerCase().includes("cash") ||
                            (b.account_type || "").toLowerCase().includes("cash");
                          const bal = parseFloat(b.balance) || 0;

                          return (
                            <tr key={b.id}>
                              <td className="ps-4">
                                <div className="d-flex align-items-center gap-3">
                                  <div
                                    className={`rounded-3 d-flex align-items-center justify-content-center text-white fw-bold shadow-sm ${
                                      isCash ? "bg-warning" : "bg-primary"
                                    }`}
                                    style={{ width: "42px", height: "42px", fontSize: "16px" }}
                                  >
                                    {isCash ? <FaMoneyBillWave className="text-dark" /> : <FaUniversity />}
                                  </div>
                                  <div>
                                    <h6 className="fw-bold text-dark mb-0">{b.bank_name}</h6>
                                    <span
                                      className={`badge ${
                                        isCash
                                          ? "bg-warning-subtle text-warning-emphasis border border-warning-subtle"
                                          : "bg-primary-subtle text-primary border border-primary-subtle"
                                      } fs-1 px-2 py-0 rounded-pill`}
                                    >
                                      {isCash ? "Cash Desk / Vault" : "Commercial Bank"}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <td>
                                <div className="fw-medium text-dark">{b.account_holder_name || "N/A"}</div>
                                <small className="text-muted fs-1">{b.branch_name || "Head Office"}</small>
                              </td>

                              <td>
                                {isCash ? (
                                  <span className="text-muted font-monospace fs-2">
                                    {b.account_number || "CASH-VAULT"}
                                  </span>
                                ) : (
                                  <div>
                                    <div className="font-monospace fw-semibold text-dark fs-2">
                                      {b.account_number || "N/A"}
                                    </div>
                                    <small className="text-muted fs-1">IFSC: {b.ifsc_code || "N/A"}</small>
                                  </div>
                                )}
                              </td>

                              <td>
                                <div className="fw-bold fs-3 text-success">
                                  ₹{bal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </div>
                                {b.upi_id && (
                                  <small className="text-muted fs-1 d-block">
                                    UPI: <span className="text-dark">{b.upi_id}</span>
                                  </small>
                                )}
                              </td>

                              <td className="pe-4 text-end">
                                <div className="d-inline-flex align-items-center gap-2">
                                  {/* Statement Ledger Link */}
                                  <Link
                                    to={`/banks/bank-statements/${b.id}`}
                                    className="btn btn-sm btn-outline-primary rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                                    title="View Statement Ledger"
                                  >
                                    <FaBook /> Statement
                                  </Link>

                                  {/* Edit Link */}
                                  <Link
                                    to={`/banks/edit-bank/${b.id}`}
                                    className="btn btn-sm btn-light border rounded-pill px-2"
                                    title="Edit Account Details"
                                  >
                                    <FaEdit className="text-secondary" />
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  /* Grid Card View */
                  <div className="card-body p-4">
                    <div className="row g-3">
                      {filteredBanks.map((b) => {
                        const isCash =
                          (b.bank_name || "").toLowerCase().includes("cash") ||
                          (b.account_type || "").toLowerCase().includes("cash");
                        const bal = parseFloat(b.balance) || 0;

                        return (
                          <div key={b.id} className="col-12 col-md-6">
                            <div className="card border shadow-sm rounded-4 h-100 overflow-hidden bg-white hover-shadow transition-all">
                              <div
                                className="p-3 text-white d-flex align-items-center justify-content-between"
                                style={{
                                  background: isCash
                                    ? "linear-gradient(135deg, #b45309 0%, #d97706 100%)"
                                    : "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
                                }}
                              >
                                <div className="d-flex align-items-center gap-2">
                                  <div
                                    className="rounded-3 p-2 d-flex align-items-center justify-content-center"
                                    style={{ background: "rgba(255,255,255,0.2)" }}
                                  >
                                    {isCash ? <FaMoneyBillWave /> : <FaUniversity />}
                                  </div>
                                  <div>
                                    <h6 className="fw-bold text-white mb-0">{b.bank_name}</h6>
                                    <small className="text-white-50 fs-1">
                                      {isCash ? "Cash Desk" : b.branch_name || "Corporate Bank"}
                                    </small>
                                  </div>
                                </div>
                                <span className="badge bg-white text-dark rounded-pill px-2 py-1 fs-1">
                                  {isCash ? "Cash" : "Bank"}
                                </span>
                              </div>

                              <div className="p-3 bg-white">
                                <div className="d-flex justify-content-between align-items-baseline mb-2">
                                  <span className="text-muted fs-2">Available Balance:</span>
                                  <span className="fw-bold text-success fs-4">
                                    ₹{bal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </span>
                                </div>

                                <div className="bg-light p-2 rounded-3 fs-2 mb-3">
                                  <div className="d-flex justify-content-between text-muted mb-1">
                                    <span>Holder:</span>
                                    <strong className="text-dark">{b.account_holder_name || "N/A"}</strong>
                                  </div>
                                  <div className="d-flex justify-content-between text-muted">
                                    <span>Acct No:</span>
                                    <strong className="text-dark font-monospace">
                                      {b.account_number || "CASH-VAULT"}
                                    </strong>
                                  </div>
                                </div>

                                <div className="d-flex align-items-center justify-content-end gap-2 pt-2 border-top">
                                  <Link
                                    to={`/banks/bank-statements/${b.id}`}
                                    className="btn btn-sm btn-outline-primary rounded-pill px-3"
                                  >
                                    <FaBook className="me-1" /> Statement
                                  </Link>
                                  <Link
                                    to={`/banks/edit-bank/${b.id}`}
                                    className="btn btn-sm btn-light border rounded-pill px-3"
                                  >
                                    <FaEdit className="me-1" /> Edit
                                  </Link>
                                </div>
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
        </div>
      </div>
    </MainLayout>
  );
};

export default AddBank;
