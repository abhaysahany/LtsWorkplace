import React, { useContext, useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { getMonthlyAttendencsData } from "../../../services/AuthServices";
import { AuthContext } from "../../../services/Auth";

const MonthlyCalendar = () => {
  const { staff } = useContext(AuthContext);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentYear, setCurrentYear] = useState(currentDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(currentDate.getMonth() + 1);
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataset, setDataset] = useState({
    present: 0,
    absent: 0,
    leave: 0,
    totalHours: 0,
  });

  const getAttendanceData = async (month, year) => {
    try {
      const response = await getMonthlyAttendencsData(
        staff.data.id,
        month,
        year,
      );
      console.log(response.data.logs);

      if (response.data.status == 200) {
        setAttendanceData(response.data.logs);
        setCurrentDate(new Date(year, month - 1)); // Set to first day of month
        setDataset({
          present: response.data.data.toatl_present_days,
          absent: response.data.data.total_absent_days,
          leave: response.data.data.total_leaves_days,
          totalHours: response.data.data.total_working_hours,
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getAttendanceData(currentMonth, currentYear);
  }, [currentMonth, currentYear]);

  const getDaysInMonth = (date) =>
    new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date) =>
    new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const monthNames = [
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

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = [];

  // Add days of month only (start from day 1)
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const getAttendanceStatus = (day) => {
    if (!day) return null;
    const dateStr = `2026-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return attendanceData[dateStr];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Present":
        return "bg-success-subtle text-success";
      case "Absent":
        return "bg-danger-subtle text-danger";
      case "Leave":
        return "bg-warning-subtle text-warning";
      case "Half Day":
        return "bg-info-subtle text-info";
      case "Weekend":
        return "bg-secondary-subtle text-secondary";
      default:
        return "bg-light text-muted";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "Present":
        return "P";
      case "Absent":
        return "A";
      case "Leave":
        return "L";
      case "Half Day":
        return "H";
      case "Weekend":
        return "W";
      default:
        return "-";
    }
  };

  const previousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1),
    );
    setCurrentYear(currentDate.getFullYear());
    setCurrentMonth(currentDate.getMonth());
    getAttendanceData(currentMonth, currentYear);
    console.log(currentDate);
  };

  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1),
    );
    setCurrentYear(currentDate.getFullYear());
    setCurrentMonth(currentDate.getMonth());
    getAttendanceData(currentMonth, currentYear);
  };
  console.log(attendanceData);
  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="card">
          <div className="card-body">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="card-title mb-0">Monthly Attendance</h4>
              <div className="d-flex gap-2 align-items-center">
                <button
                  className="btn btn-sm btn-outline-primary"
                  onClick={previousMonth}
                  aria-label="Previous month"
                >
                  <FiChevronLeft size={18} />
                </button>
                <span
                  className="fw-semibold"
                  style={{ minWidth: "150px", textAlign: "center" }}
                >
                  {monthNames[currentDate.getMonth()]}{" "}
                  {currentDate.getFullYear()}
                </span>
                <button
                  className="btn btn-sm btn-outline-primary"
                  onClick={nextMonth}
                  aria-label="Next month"
                >
                  <FiChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Legend */}
            <div className="d-flex gap-4 mb-4 flex-wrap">
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-success">P</span>
                <small>Present</small>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-danger">A</span>
                <small>Absent</small>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-warning">L</span>
                <small>Leave</small>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-info">L</span>
                <small>Half Day</small>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-secondary">W</span>
                <small>Weekend</small>
              </div>
            </div>

            {/* Calendar Grid - Card View */}
            <div className="calendar-grid">
              {days.map((day) => {
                const status = getAttendanceStatus(day);
                {
                  console.log(
                    `Day: ${day}, Status: ${status ? status.status : "No Data"}`,
                  );
                }
                let bgClass = "bg-white border-secondary";
                let textClass = "text-dark";

                if (status) {
                  switch (status.status) {
                    case "Present":
                      bgClass = "bg-success";
                      textClass = "text-white";
                      break;
                    case "Absent":
                      bgClass = "bg-danger";
                      textClass = "text-white";
                      break;
                    case "Leave":
                      bgClass = "bg-warning";
                      textClass = "text-white";
                      break;
                    case "Half Day":
                      bgClass = "bg-info";
                      textClass = "text-white";
                      break;
                    case "Weekend":
                      bgClass = "bg-secondary";
                      textClass = "text-white";
                      break;
                    default:
                      break;
                  }
                }

                return (
                  <div
                    key={day}
                    className={`attendance-card card border-2 ${bgClass} ${textClass}`}
                  >
                    <div className="card-body text-center">
                      <div
                        className="day-number fw-bold mb-2"
                        style={{ fontSize: "1.5rem" }}
                      >
                        {day}
                      </div>
                      {status ? (
                        <>
                          <div className="status-badge mb-2">
                            <span className="fw-semibold d-block">
                              {getStatusLabel(status.status) === "P"
                                ? "Present"
                                : getStatusLabel(status.status) === "A"
                                  ? "Absent"
                                  : getStatusLabel(status.status) === "L"
                                    ? "Leave"
                                    : getStatusLabel(status.status) === "H"
                                      ? "Half Day"
                                      : "Weekend"}
                            </span>
                          </div>
                          {status.hours > 0 && (
                            <div className="hours-info">
                              <small>Working Hours</small>
                              <div
                                className="fw-bold"
                                style={{ fontSize: "1.2rem" }}
                              >
                                {status.hours}h
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-muted">
                          <small>No Data</small>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Stats Summary */}
            <div className="row mt-4 g-3">
              <div className="col-md-3">
                <div className="card bg-success-subtle border-0">
                  <div className="card-body text-center">
                    <h5 className="text-success mb-2">Present</h5>
                    <h3 className="text-success mb-0">{dataset.present}</h3>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card bg-danger-subtle border-0">
                  <div className="card-body text-center">
                    <h5 className="text-danger mb-2">Absent</h5>
                    <h3 className="text-danger mb-0">{dataset.absent}</h3>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card bg-warning-subtle border-0">
                  <div className="card-body text-center">
                    <h5 className="text-warning mb-2">Leave</h5>
                    <h3 className="text-warning mb-0">{dataset.leave}</h3>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card bg-info-subtle border-0">
                  <div className="card-body text-center">
                    <h5 className="text-info mb-2">Total Hours</h5>
                    <h3 className="text-info mb-0">{dataset.totalHours}h</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyCalendar;
