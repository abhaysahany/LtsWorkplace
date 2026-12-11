import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import { fetchAttendences } from "../../../../services/AuthServices";
import toast from "react-hot-toast";
import {
  FaClock,
  FaBusinessTime,
  FaCalendarCheck,
  FaFileExport,
  FaUserTie,
  FaChevronLeft,
  FaChevronRight,
  FaCheckCircle,
  FaHourglassHalf,
  FaCoins,
} from "react-icons/fa";

const HourAttended = () => {
  const [hoursData, setHoursData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const YEARS = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - 2 + i
  );

  useEffect(() => {
    fetchHoursData();
  }, [selectedYear, selectedMonth]);

  const fetchHoursData = async () => {
    setLoading(true);
    try {
      const response = await fetchAttendences(selectedMonth, selectedYear);

      if (response?.data?.status === 200 && Array.isArray(response.data.data)) {
        const grouped = response.data.data.reduce((acc, record) => {
          const staff = record.staff || {};
          const staffId =
            record.staff_id ?? staff.id ?? staff.staff_id ?? record.id;

          if (!acc[staffId]) {
            acc[staffId] = {
              staff,
              dailyHoursByDay: {},
            };
          }

          const dateString = record.date || record.log_date || "";
          const day = dateString
            ? parseInt(dateString.toString().split("-").pop(), 10)
            : null;

          if (day) {
            acc[staffId].dailyHoursByDay[day] = {
              hours: Number(record.hours_attended ?? record.working_hours ?? 0),
              minutes: Number(
                record.minutes_attended ?? record.working_minutes ?? 0
              ),
              status: record.attendance_status || record.status || "No Record",
            };
          }

          return acc;
        }, {});

        setHoursData(
          Object.values(grouped).sort((a, b) =>
            (a.staff.name || "").localeCompare(b.staff.name || "")
          )
        );
      } else {
        setHoursData([]);
      }
    } catch (error) {
      console.error("Error fetching hours data:", error);
      toast.error("Failed to fetch hours attended data");
      setHoursData([]);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Month navigation
  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  // Metrics calculation
  let totalCumulativeMinutes = 0;
  let fullShiftsCount = 0;
  let partialShiftsCount = 0;
  let loggedDaysCount = 0;

  hoursData.forEach((staffRecord) => {
    Object.values(staffRecord.dailyHoursByDay || {}).forEach((dayData) => {
      const minutes = (Number(dayData.hours) || 0) * 60 + (Number(dayData.minutes) || 0);
      if (minutes > 0) {
        totalCumulativeMinutes += minutes;
        loggedDaysCount++;
        if (minutes >= 8 * 60) {
          fullShiftsCount++;
        } else {
          partialShiftsCount++;
        }
      }
    });
  });

  const totalCumulativeHours = (totalCumulativeMinutes / 60).toFixed(1);
  const avgShiftHours = loggedDaysCount ? (totalCumulativeMinutes / loggedDaysCount / 60).toFixed(1) : 0;

  const exportCSV = () => {
    if (!hoursData.length) return;
    let csv = "Staff Name,Total Hours,Total Days Worked,Avg Hours/Day," + daysArray.map((d) => `Day ${d}`).join(",") + "\n";
    hoursData.forEach((item) => {
      let staffMinutes = 0;
      let daysWorked = 0;
      daysArray.forEach((day) => {
        const dData = item.dailyHoursByDay[day];
        if (dData) {
          const m = (Number(dData.hours) || 0) * 60 + (Number(dData.minutes) || 0);
          if (m > 0) {
            staffMinutes += m;
            daysWorked++;
          }
        }
      });
      const staffTotalH = (staffMinutes / 60).toFixed(1);
      const staffAvg = daysWorked ? (staffMinutes / daysWorked / 60).toFixed(1) : 0;
      const daysStr = daysArray
        .map((d) => {
          const dData = item.dailyHoursByDay[d];
          if (!dData || (!dData.hours && !dData.minutes)) return "-";
          return `${dData.hours}h ${dData.minutes}m`;
        })
        .join(",");
      csv += `"${item.staff?.name || "-"}","${staffTotalH}","${daysWorked}","${staffAvg}",${daysStr}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `staff_hours_attended_${MONTHS[selectedMonth]}_${selectedYear}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Hours attended matrix exported to CSV");
  };

  const getHourStatusBadge = (hours = 0, minutes = 0) => {
    const totalMinutes = (Number(hours) || 0) * 60 + (Number(minutes) || 0);
    if (!totalMinutes) return { className: "bg-light text-muted opacity-50", text: "·" };
    if (totalMinutes >= 8 * 60) return { className: "bg-success text-white fw-bold shadow-xs", text: `${hours}h` };
    if (totalMinutes >= 6 * 60) return { className: "bg-warning text-dark fw-bold shadow-xs", text: `${hours}h` };
    return { className: "bg-danger text-white fw-bold shadow-xs", text: `${hours}h` };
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
              <div className="col-12 col-md-7">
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
                    <FaBusinessTime className="fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Hours Attended Analytics</h4>
                      <span className="badge bg-primary text-white px-2 py-1 fs-1 rounded-pill">
                        {MONTHS[selectedMonth]} {selectedYear}
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Granular work duration analysis, shift productivity evaluation, and overtime tracking by employee.
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-5 mt-3 mt-md-0 d-flex flex-wrap justify-content-md-end align-items-center gap-2">
                {/* Month & Year Selectors */}
                <div className="d-flex align-items-center gap-1 bg-white bg-opacity-10 p-1 rounded-3 border border-light border-opacity-25">
                  <button
                    onClick={handlePrevMonth}
                    className="btn btn-sm btn-link text-white p-1"
                    title="Previous Month"
                  >
                    <FaChevronLeft />
                  </button>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="form-select form-select-sm bg-transparent text-white border-0 py-0 fw-semibold"
                    style={{ width: "115px", cursor: "pointer", colorScheme: "dark" }}
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx} className="text-dark">
                        {m}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="form-select form-select-sm bg-transparent text-white border-0 py-0 fw-semibold"
                    style={{ width: "85px", cursor: "pointer", colorScheme: "dark" }}
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y} className="text-dark">
                        {y}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleNextMonth}
                    className="btn btn-sm btn-link text-white p-1"
                    title="Next Month"
                  >
                    <FaChevronRight />
                  </button>
                </div>

                <button
                  onClick={exportCSV}
                  className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm"
                >
                  <FaFileExport /> Export
                </button>
                <Link
                  to="/staff/attendance"
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm text-white"
                >
                  <FaCalendarCheck /> Attendance Sheet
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Cumulative Hours</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{totalCumulativeHours} hrs</h3>
                    <span className="text-muted fs-1">Total across all shifts</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}
                  >
                    <FaClock className="fs-5" />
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Standard Shifts (≥8h)</span>
                    <h3 className="fw-bold text-success mt-2 mb-1">{fullShiftsCount}</h3>
                    <span className="text-success fs-1 fw-semibold">Full Target Shifts</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}
                  >
                    <FaCheckCircle className="fs-5" />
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Partial Shifts (&lt;8h)</span>
                    <h3 className="fw-bold text-warning-emphasis mt-2 mb-1">{partialShiftsCount}</h3>
                    <span className="text-warning-emphasis fs-1 fw-semibold">Short / Half Shifts</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}
                  >
                    <FaHourglassHalf className="fs-5" />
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Avg Shift Duration</span>
                    <h3 className="fw-bold text-primary mt-2 mb-1">{avgShiftHours} hrs</h3>
                    <span className="text-primary fs-1 fw-semibold">Mean Productivity</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}
                  >
                    <FaBusinessTime className="fs-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hours Grid Card */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-header bg-white border-0 py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <h5 className="mb-0 fw-bold text-dark">
                  Hours Grid - {MONTHS[selectedMonth]} {selectedYear}
                </h5>
                <span className="badge bg-light text-muted border px-2 py-1 fs-1 rounded-pill">
                  {daysInMonth} Days in Month
                </span>
              </div>

              {/* Legend */}
              <div className="d-flex flex-wrap align-items-center gap-2 fs-2">
                <span className="badge bg-success text-white px-2 py-1">≥ 8h Standard</span>
                <span className="badge bg-warning text-dark px-2 py-1">6h - 8h Shift</span>
                <span className="badge bg-danger text-white px-2 py-1">&lt; 6h Short Shift</span>
              </div>
            </div>

            <div className="card-body p-0">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                  <p className="text-muted mt-2 mb-0">Loading hours attended matrix...</p>
                </div>
              ) : hoursData.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <FaClock className="fs-1 text-muted opacity-50 mb-2" />
                  <p className="mb-0">No hours attended data found for {MONTHS[selectedMonth]} {selectedYear}.</p>
                </div>
              ) : (
                <div className="table-responsive" style={{ maxHeight: "600px" }}>
                  <table className="table table-bordered table-hover align-middle mb-0 text-center" style={{ fontSize: "12px" }}>
                    <thead className="table-light sticky-top" style={{ zIndex: 2 }}>
                      <tr>
                        <th
                          className="text-start ps-3 bg-light"
                          style={{ minWidth: "180px", position: "sticky", left: 0, zIndex: 3 }}
                        >
                          Staff Member
                        </th>
                        <th className="bg-primary-subtle text-primary" style={{ minWidth: "70px" }} title="Total Hours">
                          Total
                        </th>
                        <th className="bg-success-subtle text-success" style={{ minWidth: "60px" }} title="Days Worked">
                          Days
                        </th>
                        <th className="bg-light text-muted" style={{ minWidth: "65px" }} title="Avg Hours/Day">
                          Avg/Day
                        </th>
                        {daysArray.map((day) => {
                          const dateObj = new Date(selectedYear, selectedMonth, day);
                          const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
                          return (
                            <th
                              key={day}
                              style={{
                                minWidth: "36px",
                                padding: "6px 2px",
                                backgroundColor: isWeekend ? "#f1f5f9" : undefined,
                              }}
                            >
                              <div className="fw-bold">{day}</div>
                              <div className="text-muted" style={{ fontSize: "9px" }}>
                                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][dateObj.getDay()]}
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {hoursData.map((item, idx) => {
                        const name = item.staff?.name || `Staff #${idx + 1}`;
                        const initials = name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .substring(0, 2)
                          .toUpperCase();

                        // Calculate staff totals
                        let staffMinutes = 0;
                        let daysWorked = 0;
                        daysArray.forEach((d) => {
                          const dData = item.dailyHoursByDay[d];
                          if (dData) {
                            const m = (Number(dData.hours) || 0) * 60 + (Number(dData.minutes) || 0);
                            if (m > 0) {
                              staffMinutes += m;
                              daysWorked++;
                            }
                          }
                        });

                        const staffTotalH = (staffMinutes / 60).toFixed(1);
                        const staffAvgH = daysWorked ? (staffMinutes / daysWorked / 60).toFixed(1) : "0.0";

                        return (
                          <tr key={idx}>
                            <td
                              className="text-start ps-3 bg-white"
                              style={{ position: "sticky", left: 0, zIndex: 1 }}
                            >
                              <div className="d-flex align-items-center gap-2">
                                <div
                                  className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-xs"
                                  style={{
                                    width: "28px",
                                    height: "28px",
                                    fontSize: "10px",
                                    background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                                    flexShrink: 0,
                                  }}
                                >
                                  {initials}
                                </div>
                                <div className="text-truncate" style={{ maxWidth: "130px" }}>
                                  <span className="fw-semibold text-dark fs-2 d-block text-truncate">
                                    {name}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="fw-bold text-primary bg-primary-subtle bg-opacity-25">{staffTotalH}h</td>
                            <td className="fw-bold text-success bg-success-subtle bg-opacity-25">{daysWorked}</td>
                            <td className="fw-semibold text-muted bg-light">{staffAvgH}h</td>

                            {daysArray.map((day) => {
                              const dData = item.dailyHoursByDay[day];
                              const hours = dData?.hours || 0;
                              const minutes = dData?.minutes || 0;
                              const badgeInfo = getHourStatusBadge(hours, minutes);

                              return (
                                <td key={day} style={{ padding: "4px 2px" }}>
                                  <span
                                    className={`d-inline-flex align-items-center justify-content-center rounded-1 ${badgeInfo.className}`}
                                    style={{
                                      width: "26px",
                                      height: "24px",
                                      fontSize: "10px",
                                      cursor: "default",
                                    }}
                                    title={`Day ${day}: ${hours}h ${minutes}m`}
                                  >
                                    {badgeInfo.text}
                                  </span>
                                </td>
                              );
                            })}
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
      </div>
    </MainLayout>
  );
};

export default HourAttended;
