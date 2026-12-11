import React, { useState } from "react";
import { FaCalendarAlt, FaCalendarCheck, FaFilter, FaSyncAlt } from "react-icons/fa";

const monthsList = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth() + 1;
const yearsList = [currentYear + 1, currentYear, currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4];

function ReportDateFilter({ onFilterChange, activeLabel = "All Time" }) {
  const [filterMode, setFilterMode] = useState("all"); // 'all' | 'monthly' | 'yearly' | 'custom' | 'preset'
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const handleModeChange = (mode) => {
    setFilterMode(mode);
    if (mode === "all") {
      onFilterChange({ filter_type: "all" });
    } else if (mode === "monthly") {
      onFilterChange({
        filter_type: "monthly",
        month: selectedMonth,
        year: selectedYear,
      });
    } else if (mode === "yearly") {
      onFilterChange({
        filter_type: "yearly",
        year: selectedYear,
      });
    }
  };

  const applyMonthly = () => {
    onFilterChange({
      filter_type: "monthly",
      month: selectedMonth,
      year: selectedYear,
    });
  };

  const applyYearly = () => {
    onFilterChange({
      filter_type: "yearly",
      year: selectedYear,
    });
  };

  const applyCustom = (e) => {
    e.preventDefault();
    if (customStart && customEnd) {
      onFilterChange({
        filter_type: "custom",
        start_date: customStart,
        end_date: customEnd,
      });
    }
  };

  const applyPreset = (preset) => {
    setFilterMode("preset");
    onFilterChange({
      filter_type: "preset",
      preset,
    });
  };

  const handleReset = () => {
    setFilterMode("all");
    setCustomStart("");
    setCustomEnd("");
    setSelectedMonth(currentMonth);
    setSelectedYear(currentYear);
    onFilterChange({ filter_type: "all" });
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden bg-white">
      <div className="card-body p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded-3 p-2 d-flex align-items-center justify-content-center bg-primary-subtle text-primary"
              style={{ width: "38px", height: "38px" }}
            >
              <FaFilter />
            </div>
            <div>
              <h6 className="fw-bold mb-0 text-dark">Timeframe & Report Period</h6>
              <div className="small text-muted">
                Active Period: <strong className="text-primary">{activeLabel || "All Time"}</strong>
              </div>
            </div>
          </div>

          {/* Mode Selector Tabs */}
          <div className="d-flex flex-wrap gap-1 bg-light p-1 rounded-pill">
            <button
              type="button"
              onClick={() => handleModeChange("all")}
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                filterMode === "all" ? "btn-primary shadow-sm" : "btn-light text-secondary border-0"
              }`}
            >
              All Time
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("monthly")}
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                filterMode === "monthly" ? "btn-primary shadow-sm" : "btn-light text-secondary border-0"
              }`}
            >
              <FaCalendarAlt className="me-1" />
              Monthly Tab
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("yearly")}
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                filterMode === "yearly" ? "btn-primary shadow-sm" : "btn-light text-secondary border-0"
              }`}
            >
              <FaCalendarCheck className="me-1" />
              Yearly Tab
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("custom")}
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                filterMode === "custom" ? "btn-primary shadow-sm" : "btn-light text-secondary border-0"
              }`}
            >
              Custom Range
            </button>
          </div>
        </div>

        {/* Dynamic Controls Based on Selected Tab */}
        <div className="pt-3">
          {filterMode === "all" && (
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <span className="small text-muted">Quick Preset Windows:</span>
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset("this_month")}
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                >
                  This Month
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("last_month")}
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                >
                  Last Month
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("this_quarter")}
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                >
                  This Quarter
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("this_year")}
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                >
                  This Year
                </button>
              </div>
            </div>
          )}

          {filterMode === "monthly" && (
            <div className="row g-2 align-items-center">
              <div className="col-12 col-sm-auto small fw-semibold text-muted">Select Month & Year:</div>
              <div className="col-12 col-sm-auto">
                <select
                  className="form-select form-select-sm rounded-3 fw-semibold"
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(Number(e.target.value));
                  }}
                >
                  {monthsList.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-sm-auto">
                <select
                  className="form-select form-select-sm rounded-3 fw-semibold"
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(Number(e.target.value));
                  }}
                >
                  {yearsList.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-sm-auto">
                <button
                  type="button"
                  onClick={applyMonthly}
                  className="btn btn-sm btn-primary rounded-3 px-3 fw-semibold"
                >
                  Apply Month
                </button>
              </div>
            </div>
          )}

          {filterMode === "yearly" && (
            <div className="row g-2 align-items-center">
              <div className="col-12 col-sm-auto small fw-semibold text-muted">Select Calendar Year:</div>
              <div className="col-12 col-sm-auto">
                <select
                  className="form-select form-select-sm rounded-3 fw-semibold"
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(Number(e.target.value));
                  }}
                >
                  {yearsList.map((y) => (
                    <option key={y} value={y}>
                      Full Year {y}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-sm-auto">
                <button
                  type="button"
                  onClick={applyYearly}
                  className="btn btn-sm btn-primary rounded-3 px-3 fw-semibold"
                >
                  Apply Year
                </button>
              </div>
            </div>
          )}

          {filterMode === "custom" && (
            <form onSubmit={applyCustom} className="row g-2 align-items-center">
              <div className="col-12 col-sm-auto small fw-semibold text-muted">Date Range:</div>
              <div className="col-12 col-sm-auto">
                <input
                  type="date"
                  className="form-control form-control-sm rounded-3"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  required
                />
              </div>
              <div className="col-auto text-muted small">to</div>
              <div className="col-12 col-sm-auto">
                <input
                  type="date"
                  className="form-control form-control-sm rounded-3"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  required
                />
              </div>
              <div className="col-12 col-sm-auto">
                <button type="submit" className="btn btn-sm btn-primary rounded-3 px-3 fw-semibold">
                  Apply Range
                </button>
              </div>
              <div className="col-12 col-sm-auto">
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-sm btn-outline-secondary rounded-3 px-2 d-flex align-items-center gap-1"
                >
                  <FaSyncAlt className="small" /> Reset
                </button>
              </div>
            </form>
          )}

          {filterMode === "preset" && (
            <div className="d-flex justify-content-between align-items-center">
              <span className="small text-muted">
                Viewing Preset Period: <strong className="text-dark">{activeLabel}</strong>
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
              >
                Reset to All Time
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReportDateFilter;
