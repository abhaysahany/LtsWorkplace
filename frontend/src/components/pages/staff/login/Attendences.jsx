import React, { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayout";
import { Link } from "react-router-dom";
import { fetchAttendences } from "../../../../services/AuthServices";
import toast from "react-hot-toast";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaCalendarCheck,
  FaFileExport,
  FaUserTie,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaUmbrellaBeach,
  FaHourglassHalf,
  FaChartPie,
} from "react-icons/fa";

const Attendences = () => {
  const [attendances, setAttendances] = useState([]);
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
    fetchAttendanceData();
  }, [selectedYear, selectedMonth]);

  const fetchAttendanceData = async () => {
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
              attendanceByDay: {},
            };
          }

          const dateString = record.date || record.log_date || "";
          const day = dateString
            ? parseInt(dateString.toString().split("-").pop(), 10)
            : null;

          if (day) {
            acc[staffId].attendanceByDay[day] =
              record.attendance_status || record.status || "No Record";
          }

          return acc;
        }, {});

        setAttendances(
          Object.values(grouped).sort((a, b) =>
            (a.staff.name || "").localeCompare(b.staff.name || "")
          )
        );
      } else {
        setAttendances([]);
      }
    } catch (error) {
      console.error("Error fetching attendance data:", error);
      toast.error("Failed to fetch attendance data");
      setAttendances([]);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Quick month navigation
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

  // Metric calculations
  let totalPresentCount = 0;
  let totalAbsentCount = 0;
  let totalLeaveCount = 0;
  let totalHalfDayCount = 0;

  attendances.forEach((staffRecord) => {
    Object.values(staffRecord.attendanceByDay || {}).forEach((status) => {
      const s = (status || "").toLowerCase();
      if (s === "present") totalPresentCount++;
      else if (s === "absent") totalAbsentCount++;
      else if (s === "leave") totalLeaveCount++;
      else if (s === "half day") totalHalfDayCount++;
    });
  });

  const totalEvaluated = totalPresentCount + totalAbsentCount + totalHalfDayCount;
  const overallAttendanceRate = totalEvaluated
    ? Math.round(((totalPresentCount + totalHalfDayCount * 0.5) / totalEvaluated) * 100)
    : 0;

  const exportCSV = () => {
    if (!attendances.length) return;
    let csv = "Staff Name,Present Days,Absent Days,Leave Days,Half Days," + daysArray.map((d) => `Day ${d}`).join(",") + "\n";
    attendances.forEach((item) => {
      let p = 0, a = 0, l = 0, h = 0;
      daysArray.forEach((day) => {
        const status = (item.attendanceByDay[day] || "").toLowerCase();
        if (status === "present") p++;
        else if (status === "absent") a++;
        else if (status === "leave") l++;
        else if (status === "half day") h++;
      });
      const daysStr = daysArray.map((d) => item.attendanceByDay[d] || "-").join(",");
      csv += `"${item.staff?.name || "-"}","${p}","${a}","${l}","${h}",${daysStr}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `staff_attendance_${MONTHS[selectedMonth]}_${selectedYear}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Attendance matrix exported to CSV");
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Present":
        return "bg-success text-white shadow-xs";
      case "Absent":
        return "bg-danger text-white shadow-xs";
      case "Leave":
        return "bg-warning text-dark shadow-xs";
      case "Half Day":
        return "bg-info text-white shadow-xs";
      case "Holiday":
        return "bg-secondary text-white";
      default:
        return "bg-light text-muted opacity-50";
    }
  };

  const getStatusSymbol = (status) => {
    switch (status) {
      case "Present":
        return "P";
      case "Absent":
        return "A";
      case "Leave":
        return "L";
      case "Half Day":
        return "½";
      case "Holiday":
        return "H";
      default:
        return "·";
    }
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
                      background: "rgba(16, 185, 129, 0.2)",
                      border: "1px solid rgba(16, 185, 129, 0.4)",
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FaCalendarCheck className="fs-5" style={{ color: "#6ee7b7" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Attendance Matrix & Roster</h4>
                      <span className="badge bg-success text-white px-2 py-1 fs-1 rounded-pill">
                        {MONTHS[selectedMonth]} {selectedYear}
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Day-by-day attendance tracking, absence auditing, and punctuality compliance matrix across all departments.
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
                  to="/staff/hours-attended"
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm text-white"
                >
                  <FaClock /> Hours Attended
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total Staff</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{attendances.length}</h3>
                    <span className="text-muted fs-1">Tracked on monthly roster</span>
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total Present</span>
                    <h3 className="fw-bold text-success mt-2 mb-1">{totalPresentCount}</h3>
                    <span className="text-success fs-1 fw-semibold">Present shift marks</span>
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
                  borderLeft: "4px solid #ef4444",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total Absences</span>
                    <h3 className="fw-bold text-danger mt-2 mb-1">{totalAbsentCount}</h3>
                    <span className="text-danger fs-1 fw-semibold">Unexcused missed shifts</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444" }}
                  >
                    <FaTimesCircle className="fs-5" />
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Attendance Rate</span>
                    <h3 className="fw-bold text-primary mt-2 mb-1">{overallAttendanceRate}%</h3>
                    <span className="text-primary fs-1 fw-semibold">Punctuality Score</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}
                  >
                    <FaChartPie className="fs-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Matrix Card */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-header bg-white border-0 py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <h5 className="mb-0 fw-bold text-dark">
                  Attendance Matrix - {MONTHS[selectedMonth]} {selectedYear}
                </h5>
                <span className="badge bg-light text-muted border px-2 py-1 fs-1 rounded-pill">
                  {daysInMonth} Days in Month
                </span>
              </div>

              {/* Matrix Status Legend */}
              <div className="d-flex flex-wrap align-items-center gap-2 fs-2">
                <span className="badge bg-success text-white px-2 py-1">P - Present</span>
                <span className="badge bg-danger text-white px-2 py-1">A - Absent</span>
                <span className="badge bg-warning text-dark px-2 py-1">L - Leave</span>
                <span className="badge bg-info text-white px-2 py-1">½ - Half Day</span>
                <span className="badge bg-secondary text-white px-2 py-1">H - Holiday</span>
              </div>
            </div>

            <div className="card-body p-0">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                  <p className="text-muted mt-2 mb-0">Loading attendance data...</p>
                </div>
              ) : attendances.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <FaCalendarAlt className="fs-1 text-muted opacity-50 mb-2" />
                  <p className="mb-0">No attendance records found for {MONTHS[selectedMonth]} {selectedYear}.</p>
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
                        <th className="bg-success-subtle text-success" style={{ minWidth: "50px" }} title="Total Present Days">
                          P
                        </th>
                        <th className="bg-danger-subtle text-danger" style={{ minWidth: "50px" }} title="Total Absent Days">
                          A
                        </th>
                        <th className="bg-warning-subtle text-warning-emphasis" style={{ minWidth: "50px" }} title="Total Leaves">
                          L
                        </th>
                        <th className="bg-primary-subtle text-primary" style={{ minWidth: "65px" }} title="Attendance %">
                          %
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
                      {attendances.map((item, idx) => {
                        const name = item.staff?.name || `Staff #${idx + 1}`;
                        const initials = name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .substring(0, 2)
                          .toUpperCase();

                        // Count tallies
                        let p = 0, a = 0, l = 0, h = 0;
                        daysArray.forEach((d) => {
                          const status = (item.attendanceByDay[d] || "").toLowerCase();
                          if (status === "present") p++;
                          else if (status === "absent") a++;
                          else if (status === "leave") l++;
                          else if (status === "half day") h++;
                        });

                        const evaluatedDays = p + a + h;
                        const staffPercent = evaluatedDays ? Math.round(((p + h * 0.5) / evaluatedDays) * 100) : 0;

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
                                    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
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

                            <td className="fw-bold text-success bg-success-subtle bg-opacity-25">{p}</td>
                            <td className="fw-bold text-danger bg-danger-subtle bg-opacity-25">{a}</td>
                            <td className="fw-bold text-warning-emphasis bg-warning-subtle bg-opacity-25">{l}</td>
                            <td className="fw-bold text-primary bg-primary-subtle bg-opacity-25">{staffPercent}%</td>

                            {daysArray.map((day) => {
                              const status = item.attendanceByDay[day] || "No Record";
                              const symbol = getStatusSymbol(status);
                              const badgeClass = getStatusBadgeClass(status);

                              return (
                                <td key={day} style={{ padding: "4px 2px" }}>
                                  <span
                                    className={`d-inline-flex align-items-center justify-content-center rounded-1 fw-bold ${badgeClass}`}
                                    style={{
                                      width: "24px",
                                      height: "24px",
                                      fontSize: "11px",
                                      cursor: "default",
                                    }}
                                    title={`Day ${day}: ${status}`}
                                  >
                                    {symbol}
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

export default Attendences;
