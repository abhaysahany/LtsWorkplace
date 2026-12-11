import React, { useContext, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { AuthContext } from "../../../services/Auth";
import { fetchStaffDashData } from "../../../services/AuthServices";
import {
  FaUsers,
  FaUserCheck,
  FaUserClock,
  FaCalendarAlt,
  FaCalendarCheck,
  FaTasks,
  FaShieldAlt,
  FaPlus,
  FaMoneyBillWave,
  FaAward,
  FaClock,
} from "react-icons/fa";

function StaffDashboard() {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [staffData, setStaffData] = useState([]);
  const [data, setData] = useState({
    total_staff: 0,
    active_staff: 0,
    inactive_staff: 0,
    left_staff: 0,
    todays_present_staff: 0,
    pending_leaves: 0,
    active_tasks: 0,
    inpro_tasks: 0,
    completed_tasks: 0,
    presents: 0,
    absents: 0,
    halfleaves: 0,
    holidays: 0,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetchStaffDashData();
      if (response.data && response.data.status === 200) {
        setData(response.data.data);
        setStaffData(response.data.data.staff_attendance || []);
      }
    } catch (error) {
      console.error("Error fetching staff dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalStaff = data.total_staff || 0;
  const activeStaff = data.active_staff || 0;
  const presentToday = data.todays_present_staff || 0;
  const attendanceRate = activeStaff > 0 ? Math.round((presentToday / activeStaff) * 100) : 0;

  const totalAttendanceMonth = (data.presents || 0) + (data.absents || 0) + (data.halfleaves || 0) + (data.holidays || 0);

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header Banner */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)",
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
                    <FaUsers className="fs-5" style={{ color: "#ffffff" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Human Capital Command Center</h4>
                      <span className="badge bg-success text-white px-2 py-1 fs-1 rounded-pill fw-bold">
                        Staff ERP
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Welcome, <strong className="text-white">{user?.data?.name || "Administrator"}</strong>. Workforce attendance, department tasks, and leave authorizations.
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2 flex-wrap">
                  <Link
                    to="/staff/create-staff"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaPlus /> Onboard Staff
                  </Link>
                  <Link
                    to="/staff/permissions"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaShieldAlt /> Permissions
                  </Link>
                  <Link
                    to="/payment/pay-salary"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaMoneyBillWave /> Payroll
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                <span className="visually-hidden">Loading Workforce Data...</span>
              </div>
              <p className="mt-3 text-muted fw-semibold">Auditing attendance logs and staff tasks...</p>
            </div>
          ) : (
            <>
              {/* HR KPI Ribbon */}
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
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Total Headcount</span>
                      <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                        <FaUsers />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-primary">
                      {totalStaff} <span className="fs-2 fw-normal text-muted">Employees</span>
                    </h3>
                    <div className="text-muted fs-2">
                      Active Workforce: <strong className="text-dark">{activeStaff}</strong>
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
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Today's Present Staff</span>
                      <div className="p-2 rounded-circle bg-success-subtle text-success">
                        <FaUserCheck />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-success">{presentToday} Present</h3>
                    <div className="text-muted fs-2">
                      Attendance Rate: <strong className="text-success">{attendanceRate}%</strong>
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
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Pending Leave Requests</span>
                      <div className="p-2 rounded-circle bg-danger-subtle text-danger">
                        <FaCalendarAlt />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-danger">{data.pending_leaves || 0}</h3>
                    <div className="fs-2">
                      <Link to="/staff/new-leave-request" className="text-danger fw-semibold text-decoration-none">
                        Review & Authorize &rarr;
                      </Link>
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
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Active Tasks</span>
                      <div className="p-2 rounded-circle bg-info-subtle text-info">
                        <FaTasks />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-info">
                      {(data.active_tasks || 0) + (data.inpro_tasks || 0)}
                    </h3>
                    <div className="text-muted fs-2">
                      Completed: <strong className="text-success">{data.completed_tasks || 0}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* ERP Workforce Statistics Suite */}
              <div className="row g-4 mb-4">
                {/* Task Execution Velocity & Operational Throughput */}
                <div className="col-12 col-lg-6">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                          <FaTasks className="text-primary" /> Task Velocity & Sprint Throughput
                        </h6>
                        <span className="text-muted fs-1">Staff assignment completion analytics</span>
                      </div>
                      {(() => {
                        const totalT = (data.completed_tasks || 0) + (data.inpro_tasks || 0) + (data.active_tasks || 0);
                        const compRate = totalT > 0 ? Math.round(((data.completed_tasks || 0) / totalT) * 100) : 0;
                        return (
                          <span className="badge bg-success-subtle text-success rounded-pill px-3 py-1 fs-1 fw-bold">
                            {compRate}% Velocity
                          </span>
                        );
                      })()}
                    </div>

                    {(() => {
                      const comp = data.completed_tasks || 0;
                      const inpro = data.inpro_tasks || 0;
                      const pending = data.active_tasks || 0;
                      const totalT = comp + inpro + pending;
                      const compPct = totalT > 0 ? Math.round((comp / totalT) * 100) : 0;
                      const inproPct = totalT > 0 ? Math.round((inpro / totalT) * 100) : 0;
                      const pendPct = totalT > 0 ? Math.max(100 - compPct - inproPct, 0) : 0;

                      return (
                        <div className="d-flex flex-column gap-3 pt-2">
                          <div className="progress rounded-pill overflow-hidden" style={{ height: "12px" }}>
                            <div className="progress-bar bg-success" style={{ width: `${compPct}%` }} title={`Completed: ${comp}`}></div>
                            <div className="progress-bar bg-warning" style={{ width: `${inproPct}%` }} title={`In Progress: ${inpro}`}></div>
                            <div className="progress-bar bg-secondary" style={{ width: `${pendPct}%` }} title={`Pending: ${pending}`}></div>
                          </div>

                          <div className="row g-2 fs-1">
                            <div className="col-4">
                              <div className="p-2 rounded-2 bg-light text-center">
                                <span className="text-muted d-block">Completed</span>
                                <strong className="text-success fs-3">{comp}</strong>
                                <div className="text-muted fs-1">({compPct}%)</div>
                              </div>
                            </div>
                            <div className="col-4">
                              <div className="p-2 rounded-2 bg-light text-center">
                                <span className="text-muted d-block">In Progress</span>
                                <strong className="text-warning fs-3">{inpro}</strong>
                                <div className="text-muted fs-1">({inproPct}%)</div>
                              </div>
                            </div>
                            <div className="col-4">
                              <div className="p-2 rounded-2 bg-light text-center">
                                <span className="text-muted d-block">Queued / New</span>
                                <strong className="text-secondary fs-3">{pending}</strong>
                                <div className="text-muted fs-1">({pendPct}%)</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Workforce Composition & Headcount Health */}
                <div className="col-12 col-lg-6">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                          <FaUsers className="text-info" /> Workforce Health & Headcount Status
                        </h6>
                        <span className="text-muted fs-1">Active deployment vs inactive roster</span>
                      </div>
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1 fs-1 fw-bold">
                        {totalStaff} Headcount
                      </span>
                    </div>

                    <div className="d-flex flex-column gap-3 pt-2">
                      <div className="row g-2 fs-1">
                        <div className="col-3">
                          <div className="p-2 rounded-2 bg-success-subtle text-center">
                            <span className="text-success fw-semibold d-block">Active</span>
                            <strong className="text-success fs-4">{data.active_staff || 0}</strong>
                          </div>
                        </div>
                        <div className="col-3">
                          <div className="p-2 rounded-2 bg-primary-subtle text-center">
                            <span className="text-primary fw-semibold d-block">Present Today</span>
                            <strong className="text-primary fs-4">{presentToday}</strong>
                          </div>
                        </div>
                        <div className="col-3">
                          <div className="p-2 rounded-2 bg-warning-subtle text-center">
                            <span className="text-warning fw-semibold d-block">Inactive</span>
                            <strong className="text-warning fs-4">{data.inactive_staff || 0}</strong>
                          </div>
                        </div>
                        <div className="col-3">
                          <div className="p-2 rounded-2 bg-danger-subtle text-center">
                            <span className="text-danger fw-semibold d-block">Left / Exit</span>
                            <strong className="text-danger fs-4">{data.left_staff || 0}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-light rounded-3 border d-flex justify-content-between align-items-center fs-2">
                        <div>
                          <span className="text-muted">Attendance Discipline Score:</span>
                          <strong className="text-success ms-1">{attendanceRate}%</strong>
                        </div>
                        <Link to="/staff/attendance" className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fs-1">
                          Attendance Register &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Attendance & Task Matrices */}
              <div className="row g-4 mb-4">
                {/* Attendance Summary */}
                <div className="col-12 col-lg-5">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0">Monthly Attendance Distribution</h6>
                        <span className="text-muted fs-1">Current month status breakdown</span>
                      </div>
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1 fs-1 fw-bold">
                        {totalAttendanceMonth} Logs
                      </span>
                    </div>

                    <div className="d-flex flex-column gap-3 mt-2">
                      <div>
                        <div className="d-flex justify-content-between fs-2 fw-semibold mb-1">
                          <span className="text-success">Present Days:</span>
                          <strong className="text-dark">{data.presents || 0}</strong>
                        </div>
                        <div className="progress" style={{ height: "6px" }}>
                          <div
                            className="progress-bar bg-success"
                            style={{
                              width: `${
                                totalAttendanceMonth > 0 ? ((data.presents || 0) / totalAttendanceMonth) * 100 : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between fs-2 fw-semibold mb-1">
                          <span className="text-danger">Absent Logs:</span>
                          <strong className="text-dark">{data.absents || 0}</strong>
                        </div>
                        <div className="progress" style={{ height: "6px" }}>
                          <div
                            className="progress-bar bg-danger"
                            style={{
                              width: `${
                                totalAttendanceMonth > 0 ? ((data.absents || 0) / totalAttendanceMonth) * 100 : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between fs-2 fw-semibold mb-1">
                          <span className="text-warning">Half-Day Records:</span>
                          <strong className="text-dark">{data.halfleaves || 0}</strong>
                        </div>
                        <div className="progress" style={{ height: "6px" }}>
                          <div
                            className="progress-bar bg-warning"
                            style={{
                              width: `${
                                totalAttendanceMonth > 0 ? ((data.halfleaves || 0) / totalAttendanceMonth) * 100 : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between fs-2 fw-semibold mb-1">
                          <span className="text-info">Official Holidays:</span>
                          <strong className="text-dark">{data.holidays || 0}</strong>
                        </div>
                        <div className="progress" style={{ height: "6px" }}>
                          <div
                            className="progress-bar bg-info"
                            style={{
                              width: `${
                                totalAttendanceMonth > 0 ? ((data.holidays || 0) / totalAttendanceMonth) * 100 : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Staff Hours & Productivity Leaderboard */}
                <div className="col-12 col-lg-7">
                  <div className="card border-0 shadow-sm rounded-4 h-100 bg-white overflow-hidden">
                    <div className="card-header bg-white border-0 pt-4 px-4 pb-2 d-flex justify-content-between align-items-center">
                      <div>
                        <h5 className="fw-bold mb-0">Staff Monthly Hours Log</h5>
                        <p className="text-muted fs-2 mb-0">Logged working hours for current monthly cycle</p>
                      </div>
                      <Link to="/staff/hours-attended" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                        View All
                      </Link>
                    </div>

                    <div className="card-body p-0">
                      <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                          <thead className="table-light">
                            <tr className="fs-2 text-uppercase text-muted">
                              <th className="ps-4">Employee Name</th>
                              <th className="text-end">Total Logged Hours</th>
                              <th className="text-end pe-4">Productivity Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {staffData.map((staff, idx) => (
                              <tr key={idx}>
                                <td className="ps-4">
                                  <div className="fw-bold text-dark fs-2 d-flex align-items-center gap-2">
                                    <div
                                      className="rounded-circle d-flex align-items-center justify-content-center bg-primary text-white fs-1 fw-bold"
                                      style={{ width: "28px", height: "28px" }}
                                    >
                                      {staff.name ? staff.name.charAt(0).toUpperCase() : "S"}
                                    </div>
                                    {staff.name}
                                  </div>
                                </td>
                                <td className="text-end font-monospace fw-bold fs-2 text-dark">
                                  <FaClock className="me-1 text-primary" />
                                  {staff.total_hours} hrs {staff.total_mins} mins
                                </td>
                                <td className="text-end pe-4">
                                  <span
                                    className={`badge rounded-pill ${
                                      staff.total_hours >= 150
                                        ? "bg-success-subtle text-success"
                                        : staff.total_hours > 80
                                        ? "bg-primary-subtle text-primary"
                                        : "bg-warning-subtle text-warning"
                                    }`}
                                  >
                                    {staff.total_hours >= 150 ? "Excellent" : staff.total_hours > 80 ? "On Track" : "Low Hours"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                            {staffData.length === 0 && (
                              <tr>
                                <td colSpan="3" className="text-center py-4 text-muted fs-2">
                                  No attendance logs found for current cycle.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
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

export default StaffDashboard;
