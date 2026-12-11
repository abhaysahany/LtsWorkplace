import React, { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import {
  FaRegEdit,
  FaMoneyCheckAlt,
  FaUserTie,
  FaBusinessTime,
  FaCoins,
  FaCalendarAlt,
  FaFileExport,
  FaPlus,
  FaSearch,
  FaClock,
} from "react-icons/fa";
import { getSalaryRate } from "../../../../services/AuthServices";
import UpdateSalary from "../UpdateSalary";
import { dateTemplate } from "../../../../config";
import toast from "react-hot-toast";

const AddSalary = () => {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rateData, setRateData] = useState([]);
  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = (rowData) => {
    setShow(true);
    setRateData(rowData);
  };

  const fetchSalaryRates = async () => {
    try {
      setLoading(true);
      const response = await getSalaryRate();
      if (response?.data?.rates) {
        setRates(response.data.rates);
      }
    } catch (error) {
      console.error("Error fetching salary rates:", error);
      toast.error("Failed to fetch salary rates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalaryRates();
  }, []);

  // Format currency
  const formatINR = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  // Metric calculations
  const totalStaffConfigured = rates.length;
  const avgHourlyRate = rates.length
    ? Math.round(
        rates.reduce(
          (acc, r) => acc + (Number(r.hourly_rate_base) || 0),
          0
        ) / rates.length
      )
    : 0;
  const avgOvertimeRate = rates.length
    ? Math.round(
        rates.reduce(
          (acc, r) => acc + (Number(r.overtime_hourly_rate) || 0),
          0
        ) / rates.length
      )
    : 0;
  const maxHourlyRate = rates.length
    ? Math.max(...rates.map((r) => Number(r.hourly_rate_base) || 0))
    : 0;

  const exportCSV = () => {
    if (!rates.length) return;
    let csv = "S.No,Staff Name,Base Hourly Rate (INR),Overtime Rate (INR),Effective Date,Notes\n";
    rates.forEach((r, idx) => {
      csv += `"${idx + 1}","${r.staff?.name || "-"}","${r.hourly_rate_base || 0}","${r.overtime_hourly_rate || 0}","${r.effective_from || "-"}","${r.notes || "-"}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `staff_salary_rates_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Salary rates exported to CSV");
  };

  const actionTemplate = (rowData) => {
    return (
      <button
        onClick={() => handleShow(rowData)}
        className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1 shadow-sm px-2 py-1 rounded-2"
        style={{ fontSize: "13px" }}
      >
        <FaRegEdit />
        <span>Update Rate</span>
      </button>
    );
  };

  const staffNameTemplate = (rowData) => {
    const name = rowData.staff?.name || "Unknown Staff";
    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();

    return (
      <div className="d-flex align-items-center gap-2">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
          style={{
            width: "34px",
            height: "34px",
            fontSize: "12px",
            background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div>
          <div className="fw-semibold text-dark fs-3">{name}</div>
          <small className="text-muted fs-1">{rowData.staff?.email || "Staff ID: " + (rowData.staff_id || rowData.id)}</small>
        </div>
      </div>
    );
  };

  const hourlyRateTemplate = (rowData) => {
    return (
      <div className="d-flex align-items-center gap-1">
        <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 fs-2 fw-bold">
          {formatINR(rowData.hourly_rate_base)}/hr
        </span>
      </div>
    );
  };

  const overtimeRateTemplate = (rowData) => {
    return (
      <div className="d-flex align-items-center gap-1">
        <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1 fs-2 fw-bold">
          {formatINR(rowData.overtime_hourly_rate)}/hr
        </span>
      </div>
    );
  };

  const effectiveDateTemplate = (rowData) => {
    return (
      <div className="d-flex align-items-center gap-1 text-muted fs-2">
        <FaCalendarAlt className="text-primary opacity-75" />
        <span>{dateTemplate(rowData, "effective_from") || "-"}</span>
      </div>
    );
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header Banner */}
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
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FaMoneyCheckAlt className="fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Salary Rates Configuration</h4>
                      <span className="badge bg-primary text-white px-2 py-1 fs-1 rounded-pill">
                        Payroll ERP
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Configure base hourly wages, overtime pay scales, and effective date schedules for all staff members.
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-4 mt-3 mt-md-0 d-flex justify-content-md-end gap-2">
                <button
                  onClick={exportCSV}
                  className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm"
                >
                  <FaFileExport /> Export CSV
                </button>
                <Link
                  to="/staff/create-staff"
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm text-white"
                >
                  <FaPlus /> Add New Staff
                </Link>
              </div>
            </div>
          </div>

          {/* KPI Analytics Ribbon */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-lg-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  borderLeft: "4px solid #3b82f6",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Configured Staff</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{totalStaffConfigured}</h3>
                    <span className="text-muted fs-1">Active on wage roster</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}
                  >
                    <FaUserTie className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Avg Base Rate</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{formatINR(avgHourlyRate)}/hr</h3>
                    <span className="text-success fs-1 fw-semibold">Standard Shift Scale</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}
                  >
                    <FaCoins className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  borderLeft: "4px solid #f59e0b",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Avg OT Rate</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{formatINR(avgOvertimeRate)}/hr</h3>
                    <span className="text-warning-emphasis fs-1 fw-semibold">Extra Work Multiplier</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}
                  >
                    <FaBusinessTime className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  borderLeft: "4px solid #8b5cf6",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Max Hourly Rate</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{formatINR(maxHourlyRate)}/hr</h3>
                    <span className="text-primary fs-1 fw-semibold">Senior Tier Pay</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}
                  >
                    <FaClock className="fs-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DataTable Card */}
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-header bg-white border-0 py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <h5 className="mb-0 fw-bold text-dark">Staff Compensation Roster</h5>
                <span className="badge bg-light text-muted border px-2 py-1 fs-1 rounded-pill">
                  {rates.length} Records
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <div className="input-group input-group-sm" style={{ width: "260px" }}>
                  <span className="input-group-text bg-light border-end-0">
                    <FaSearch className="text-muted" />
                  </span>
                  <input
                    type="search"
                    value={globalFilterValue}
                    onChange={(e) => setGlobalFilterValue(e.target.value)}
                    className="form-control bg-light border-start-0"
                    placeholder="Search staff, notes..."
                  />
                </div>
              </div>
            </div>

            <div className="card-body p-0">
              <DataTable
                value={rates}
                loading={loading}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25, 50]}
                dataKey="id"
                globalFilter={globalFilterValue}
                globalFilterFields={["staff.name", "notes", "hourly_rate_base", "overtime_hourly_rate"]}
                emptyMessage="No salary rates found."
                className="p-datatable-sm"
                responsiveLayout="scroll"
                tableStyle={{ minWidth: "50rem" }}
              >
                <Column
                  header="#"
                  body={(rowData, { rowIndex }) => (
                    <span className="text-muted fw-semibold">{rowIndex + 1}</span>
                  )}
                  style={{ width: "50px", textAlign: "center" }}
                />
                <Column
                  field="staff.name"
                  header="Staff Member"
                  body={staffNameTemplate}
                  sortable
                  style={{ minWidth: "220px" }}
                />
                <Column
                  field="hourly_rate_base"
                  header="Base Hourly Rate"
                  body={hourlyRateTemplate}
                  sortable
                  style={{ minWidth: "160px" }}
                />
                <Column
                  field="overtime_hourly_rate"
                  header="Overtime Rate"
                  body={overtimeRateTemplate}
                  sortable
                  style={{ minWidth: "160px" }}
                />
                <Column
                  field="effective_from"
                  header="Effective From"
                  body={effectiveDateTemplate}
                  sortable
                  style={{ minWidth: "150px" }}
                />
                <Column
                  field="notes"
                  header="Notes & Remarks"
                  body={(rowData) => (
                    <span className="text-muted fs-2">{rowData.notes || "-"}</span>
                  )}
                  style={{ minWidth: "180px" }}
                />
                <Column
                  header="Actions"
                  body={actionTemplate}
                  style={{ width: "130px", textAlign: "center" }}
                />
              </DataTable>
            </div>
          </div>
        </div>
      </div>

      <UpdateSalary
        show={show}
        handleClose={handleClose}
        rateData={rateData}
        rates={rates}
        setRates={setRates}
      />
    </MainLayout>
  );
};

export default AddSalary;
