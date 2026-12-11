import React, { useContext, useEffect, useState } from "react";
import MainLayout from "./layouts/MainLayout";
import { AuthContext } from "../../services/Auth";
import { fetchStaffDashboad } from "../../services/AuthServices";
function Dashboard() {
  const gradients = [
    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    "linear-gradient(135deg, #30cfd0 0%, #330867 100%)",
    "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
    "linear-gradient(135deg, #ff9a56 0%, #ff6a88 100%)",
    "linear-gradient(135deg, #45b393 0%, #96debe 100%)",
    "linear-gradient(135deg, #fc6c03 0%, #ffa500 100%)",
  ];

  const { staff } = useContext(AuthContext);
  const [staffData, setStaffData] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [data, setData] = useState({
    total_working_hours: 0,
    attendence_count: 0,
    average_hours_per_day: 0,
    tasks_assigned: 0,
    tasks_completed: 0,
    pending_leaves: 0,
    approved_leaves: 0,
    rejected_leaves: 0,
    expected_salary: 0,
    attendence_monthly: {
      presents: 0,
      absents: 0,
      halfdays: 0,
      holidays: 0,
    },
    leaves_yearly: {
      approved: 0,
      pending: 0,
      rejected: 0,
    },
    task_monthly: {
      pending_tasks: 0,
      inprogress_tasks: 0,
      complete_tasks: 0,
    },
    task_yearly: {
      pending_tasks: 0,
      inprogress_tasks: 0,
      complete_tasks: 0,
    },
    on_time_month: 0,
    on_time_yearly: 0,
    salary: {
      total_salary: 0,
      paid_salary: 0,
      pending_salary: 0,
      month_count: 0,
    },
  });
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetchStaffDashboad(staff.data.id);
      console.log(response.data.data);

      if (response.data.status == 200) {
        setData(response.data.data);
        setSalaries(response.data.data.salaries);
        setStaffData(response.data.data.staff_attendance);
        setLoading(false);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalTasksThisMonth =
    data.task_monthly.pending_tasks +
    data.task_monthly.inprogress_tasks +
    data.task_monthly.complete_tasks;

  const taskMonthly = {
    pending_tasks:
      (data.task_monthly.pending_tasks / totalTasksThisMonth) * 100 || 0,
    inprogress_tasks:
      (data.task_monthly.inprogress_tasks / totalTasksThisMonth) * 100 || 0,
    complete_tasks:
      (data.task_monthly.complete_tasks / totalTasksThisMonth) * 100 || 0,
  };

  const totalTasksThisYear =
    data.task_yearly.pending_tasks +
    data.task_yearly.inprogress_tasks +
    data.task_yearly.complete_tasks;

  const taskYearly = {
    pending_tasks:
      (data.task_yearly.pending_tasks / totalTasksThisYear) * 100 || 0,
    inprogress_tasks:
      (data.task_yearly.inprogress_tasks / totalTasksThisYear) * 100 || 0,
    complete_tasks:
      (data.task_yearly.complete_tasks / totalTasksThisYear) * 100 || 0,
  };

  const totalDaysThisMonth =
    data.attendence_monthly.presents +
    data.attendence_monthly.absents +
    data.attendence_monthly.halfdays;

  const attendenceMonthly = {
    presents:
      (data.attendence_monthly.presents / totalDaysThisMonth) * 100 || 0,
    absents: (data.attendence_monthly.absents / totalDaysThisMonth) * 100 || 0,
    halfdays:
      (data.attendence_monthly.halfdays / totalDaysThisMonth) * 100 || 0,
    holidays:
      (data.attendence_monthly.holidays / totalDaysThisMonth) * 100 || 0,
  };

  const ontimeRate = (data.on_time_month / totalDaysThisMonth) * 100 || 0;
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="row">
            {/* Welcome & Quick Stats */}
            <div className="col-lg-12">
              <div className="card text-bg-primary mb-4">
                <div className="card-body">
                  <div className="row">
                    <div className="col-sm-8">
                      <div className="d-flex flex-column h-100">
                        <div className="hstack gap-3">
                          <span className="d-flex align-items-center justify-content-center round-48 bg-white rounded flex-shrink-0">
                            <iconify-icon
                              icon="solar:user-check-rounded-outline"
                              className="fs-7 text-primary"
                            ></iconify-icon>
                          </span>
                          <h5 className="text-white fs-6 mb-0 text-nowrap">
                            Welcome Back
                            <br />
                            {staff.data.name}
                          </h5>
                        </div>
                        <div className="mt-4 mt-sm-auto">
                          <div className="row">
                            <div className="col-6">
                              <span className="opacity-75">
                                Expected Salary
                              </span>
                              <h4 className="mb-0 text-white mt-1 text-nowrap fs-13 fw-bolder">
                                ₹ {data.expected_salary}
                              </h4>
                            </div>
                            <div className="col-6 border-start border-light">
                              <span className="opacity-75">Working Hours</span>
                              <h4 className="mb-0 text-white mt-1 text-nowrap fs-13 fw-bolder">
                                {data.total_working_hours} hrs
                              </h4>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-4 text-center text-md-end">
                      <img
                        src="https://bootstrapdemos.adminmart.com/matdash/dist/assets/images/backgrounds/welcome-bg.png"
                        alt="welcome"
                        className="img-fluid mb-n7 mt-2"
                        width="150"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stat Cards */}
            <div className="col-md-3">
              <div className="card bg-success-subtle overflow-hidden shadow-none">
                <div className="card-body p-4">
                  <span className="text-dark-light">Attendance This Month</span>
                  <div className="hstack gap-6">
                    <h5 className="mb-0 fs-7">{data.attendence_count} days</h5>
                    <span className="fs-11 text-dark-light fw-semibold">
                      0%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card bg-warning-subtle overflow-hidden shadow-none">
                <div className="card-body p-4">
                  <span className="text-dark-light">Leaves Used</span>
                  <div className="hstack gap-6">
                    <h5 className="mb-0 fs-7">
                      {data.leaves_yearly.approved} days
                    </h5>
                    <span className="fs-11 text-dark-light fw-semibold">
                      0 remaining
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card bg-info-subtle overflow-hidden shadow-none">
                <div className="card-body p-4">
                  <span className="text-dark-light">Tasks Assigned</span>
                  <div className="hstack gap-6">
                    <h5 className="mb-0 fs-7">{data.tasks_assigned} tasks</h5>
                    <span className="fs-11 text-dark-light fw-semibold">
                      {data.tasks_completed} completed
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card bg-primary-subtle overflow-hidden shadow-none">
                <div className="card-body p-4">
                  <span className="text-dark-light">Avg Working Hours</span>
                  <div className="hstack gap-6">
                    <h5 className="mb-0 fs-7">{data.average_hours_per_day}h</h5>
                    <span className="fs-11 text-dark-light fw-semibold">
                      +0h OT
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-12 mb-4">
              <div className="card mb-0">
                <div className="card-body">
                  <h5 className="card-title fw-semibold mb-4">
                    Staff Working Hours - Current Month
                  </h5>

                  <div className="row">
                    {staffData.map((staff, index) => (
                      <div className="col-md-2" key={index}>
                        <div
                          className="card border-0 shadow-sm h-75 overflow-hidden"
                          style={{
                            background: gradients[index % gradients.length],
                          }}
                        >
                          <div className="card-body p-3 text-center text-white position-relative">
                            <div className="mb-0">
                              <iconify-icon
                                icon="solar:user-rounded-outline"
                                className="fs-5"
                              ></iconify-icon>
                            </div>
                            <h6 className="mb-1 fw-semibold">{staff.name}</h6>
                            <h4 className="mb-0 fw-bold">
                              {staff.total_hours}h / {staff.total_mins}m
                            </h4>
                            <small className="opacity-75 mb-1">Hours</small>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Attendance & Leaves Section */}
            <div className="col-lg-6">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="hstack gap-3">
                      <span className="d-flex align-items-center justify-content-center round-48 bg-success-subtle rounded flex-shrink-0">
                        <iconify-icon
                          icon="solar:airbuds-case-minimalistic-line-duotone"
                          className="fs-7 text-success"
                        ></iconify-icon>
                      </span>
                      <div>
                        <h5 className="card-title">Attendance Summary</h5>
                        <p className="card-subtitle mb-0">April 2026</p>
                      </div>
                    </div>
                  </div>

                  <div className="vstack gap-3">
                    <div className="p-3 border rounded bg-success-subtle">
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light fw-semibold">
                          Present Days
                        </span>
                        <span className="text-success fw-bold">
                          {data.attendence_monthly.presents} days (
                          {attendenceMonthly.presents.toFixed(2)}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-success"
                          style={{
                            width: attendenceMonthly.presents.toFixed(2) + "%",
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="p-3 border rounded bg-danger-subtle">
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light fw-semibold">
                          Absent Days
                        </span>
                        <span className="text-danger fw-bold">
                          {data.attendence_monthly.absents} day (
                          {attendenceMonthly.absents.toFixed(2)}
                          %)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-danger"
                          style={{
                            width: attendenceMonthly.absents.toFixed(2) + "%",
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="p-3 border rounded bg-warning-subtle">
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light fw-semibold">
                          Half Days
                        </span>
                        <span className="text-warning fw-bold">
                          {data.attendence_monthly.halfdays} day (
                          {attendenceMonthly.halfdays.toFixed(2)}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-warning"
                          style={{
                            width: attendenceMonthly.halfdays.toFixed(2) + "%",
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="p-3 border rounded bg-primary mt-2">
                      <div className="row g-2 text-center">
                        <div className="col-4">
                          <p className="mb-1 text-white fs-11">This Year</p>
                          <h5 className="mb-0 fw-bold text-white">
                            {data.on_time_yearly}
                          </h5>
                        </div>
                        <div className="col-4">
                          <p className="mb-1 text-white fs-11">This Month</p>
                          <h5 className="mb-0 fw-bold text-white">
                            {data.on_time_month}
                          </h5>
                        </div>

                        <div className="col-4">
                          <p className="mb-1 text-white fs-11">On Time Rate</p>
                          <h5 className="mb-0 fw-bold text-white">
                            {ontimeRate.toFixed(2)}%
                          </h5>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Leaves & Tasks Section */}
            <div className="col-lg-6">
              <div className="card mb-3">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="hstack gap-3">
                      <span className="d-flex align-items-center justify-content-center round-48 bg-warning-subtle rounded flex-shrink-0">
                        <iconify-icon
                          icon="solar:calendar-minimalistic-linear"
                          className="fs-7 text-warning"
                        ></iconify-icon>
                      </span>
                      <div>
                        <h5 className="card-title">Leave Status</h5>
                        <p className="card-subtitle mb-0">Current Year</p>
                      </div>
                    </div>
                  </div>

                  <div className="vstack gap-3">
                    <div className="hstack justify-content-between p-3 border rounded bg-info-subtle">
                      <div>
                        <iconify-icon
                          icon="solar:check-circle-linear"
                          className="fs-5 text-info"
                        ></iconify-icon>
                        <span className="ms-2 fw-semibold">Approved</span>
                      </div>
                      <h5 className="mb-0">
                        {data.leaves_yearly.approved} days
                      </h5>
                    </div>

                    <div className="hstack justify-content-between p-3 border rounded bg-warning-subtle">
                      <div>
                        <iconify-icon
                          icon="solar:hourglass-linear"
                          className="fs-5 text-warning"
                        ></iconify-icon>
                        <span className="ms-2 fw-semibold">Pending</span>
                      </div>
                      <h5 className="mb-0">
                        {" "}
                        {data.leaves_yearly.pending} days
                      </h5>
                    </div>

                    <div className="hstack justify-content-between p-3 border rounded bg-danger-subtle">
                      <div>
                        <iconify-icon
                          icon="solar:close-circle-linear"
                          className="fs-5 text-danger"
                        ></iconify-icon>
                        <span className="ms-2 fw-semibold">Rejected</span>
                      </div>
                      <h5 className="mb-0">
                        {" "}
                        {data.leaves_yearly.rejected} day
                      </h5>
                    </div>

                    <div className="p-3 border rounded bg-light mt-2">
                      <div className="row g-2 text-center">
                        <div className="col-6">
                          <p className="mb-1 text-dark-light fs-11">
                            Total Allocated
                          </p>
                          <h5 className="mb-0 fw-bold">18 days</h5>
                        </div>
                        <div className="col-6">
                          <p className="mb-1 text-dark-light fs-11">
                            Remaining
                          </p>
                          <h5 className="mb-0 fw-bold text-success">
                            {18 - data.leaves_yearly.approved} days
                          </h5>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="hstack gap-3">
                      <span className="d-flex align-items-center justify-content-center round-48 bg-info-subtle rounded flex-shrink-0">
                        <iconify-icon
                          icon="solar:checklist-minimalistic-linear"
                          className="fs-7 text-info"
                        ></iconify-icon>
                      </span>
                      <div>
                        <h5 className="card-title">Task Progress Monthly</h5>
                        <p className="card-subtitle mb-0">Current Month</p>
                      </div>
                    </div>
                  </div>

                  <div className="vstack gap-3">
                    <div>
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light">Assigned</span>
                        <span className="fw-semibold">
                          {data.task_monthly.pending_tasks} tasks (
                          {taskMonthly.pending_tasks}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-primary"
                          style={{ width: taskMonthly.pending_tasks + "%" }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light">Completed</span>
                        <span className="fw-semibold text-success">
                          {data.task_monthly.complete_tasks} tasks (
                          {taskMonthly.complete_tasks}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-success"
                          style={{ width: taskMonthly.complete_tasks + "%" }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light">In Progress</span>
                        <span className="fw-semibold text-warning">
                          {data.task_monthly.inprogress_tasks} tasks (
                          {taskMonthly.inprogress_tasks}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-warning"
                          style={{ width: taskMonthly.inprogress_tasks + "%" }}
                        ></div>
                      </div>
                    </div>

                    <div className="p-3 border rounded bg-success-subtle mt-2">
                      <div className="hstack justify-content-between">
                        <span className="text-dark-light fw-semibold">
                          Completion Rate
                        </span>
                        <h5 className="mb-0 fw-bold text-success">
                          {taskMonthly.complete_tasks}%
                        </h5>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="hstack gap-3">
                      <span className="d-flex align-items-center justify-content-center round-48 bg-info-subtle rounded flex-shrink-0">
                        <iconify-icon
                          icon="solar:checklist-minimalistic-linear"
                          className="fs-7 text-info"
                        ></iconify-icon>
                      </span>
                      <div>
                        <h5 className="card-title">Task Progress Yearly</h5>
                        <p className="card-subtitle mb-0">Current Year</p>
                      </div>
                    </div>
                  </div>

                  <div className="vstack gap-3">
                    <div>
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light">Assigned</span>
                        <span className="fw-semibold">
                          {data.task_yearly.pending_tasks} tasks (
                          {taskYearly.pending_tasks}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-primary"
                          style={{ width: taskYearly.pending_tasks + "%" }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light">Completed</span>
                        <span className="fw-semibold text-success">
                          {data.task_yearly.complete_tasks} tasks (
                          {taskYearly.complete_tasks}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-success"
                          style={{ width: taskYearly.complete_tasks + "%" }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="hstack justify-content-between mb-2">
                        <span className="text-dark-light">In Progress</span>
                        <span className="fw-semibold text-warning">
                          {data.task_yearly.inprogress_tasks} tasks (
                          {taskYearly.inprogress_tasks}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-warning"
                          style={{ width: taskYearly.inprogress_tasks + "%" }}
                        ></div>
                      </div>
                    </div>

                    <div className="p-3 border rounded bg-success-subtle mt-2">
                      <div className="hstack justify-content-between">
                        <span className="text-dark-light fw-semibold">
                          Completion Rate
                        </span>
                        <h5 className="mb-0 fw-bold text-success">
                          {taskYearly.complete_tasks}%
                        </h5>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Salary & Payment Information */}
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="hstack gap-3">
                      <span className="d-flex align-items-center justify-content-center round-48 bg-primary-subtle rounded flex-shrink-0">
                        <iconify-icon
                          icon="solar:wallet-linear"
                          className="fs-7 text-primary"
                        ></iconify-icon>
                      </span>
                      <div>
                        <h5 className="card-title">Salary & Payment Details</h5>
                        <p className="card-subtitle mb-0">2026 Summary</p>
                      </div>
                    </div>
                  </div>

                  <div className="row  mb-4">
                    <div className="col-md-4">
                      <div className="p-3 border rounded bg-success-subtle">
                        <p className="mb-2 text-dark-light fw-semibold fs-11">
                          Total Salary
                        </p>
                        <h3 className="mb-3 text-success fw-bold">
                          ₹ {data.salary.total_salary}
                        </h3>
                        <div className="hstack justify-content-between">
                          <span className="text-dark-light fs-11">
                            Total Duration
                          </span>
                          <span className="fw-semibold">
                            ₹ {data.salary.total_salary}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="col-md-4">
                      <div className="p-3 border rounded bg-primary-subtle">
                        <p className="mb-2 text-dark-light fw-semibold fs-11">
                          Paid Salary
                        </p>
                        <h3 className="mb-3 text-primary fw-bold">
                          ₹ {data.salary.total_salary}
                        </h3>
                        <div className="hstack justify-content-between">
                          <span className="text-dark-light fs-11">
                            {data.salary.month_count} months
                          </span>
                          <span className="fw-semibold">
                            {data.salary.month_count} × ₹
                            {(
                              data.salary.total_salary / data.salary.month_count
                            ).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="col-md-4">
                      <div className="p-3 border rounded bg-warning-subtle">
                        <p className="mb-2 text-dark-light fw-semibold fs-11">
                          Due Salary
                        </p>
                        <h3 className="mb-3 text-warning fw-bold">
                          ₹ {data.salary.pending_salary}
                        </h3>
                        <div className="hstack justify-content-between">
                          <span className="text-dark-light fs-11">
                            Total Dues
                          </span>
                          <span className="fw-semibold">
                            ₹ {data.salary.pending_salary}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th scope="col" className="fw-semibold">
                            Month/Year
                          </th>
                          <th scope="col" className="fw-semibold text-center">
                            Salary
                          </th>
                          <th scope="col" className="fw-semibold text-center">
                            Overtime
                          </th>
                          <th scope="col" className="fw-semibold text-center">
                            Bonus
                          </th>
                          <th scope="col" className="fw-semibold text-center">
                            Net Pay
                          </th>
                          <th scope="col" className="fw-semibold text-center">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {salaries.length > 0 ? (
                          salaries.map((salary, index) => (
                            <tr>
                              <td>
                                <span className="fw-semibold">
                                  {salary.month} / {salary.year}
                                </span>
                              </td>
                              <td className="text-center">
                                ₹ {salary.base_salary}
                              </td>
                              <td className="text-center">
                                ₹ {salary.overtime_salary}
                              </td>
                              <td className="text-center">
                                {" "}
                                ₹ {salary.bonuses}
                              </td>
                              <td className="text-center fw-bold">
                                ₹ {salary.net_salary}
                              </td>
                              <td className="text-center">
                                <span
                                  className={`badge ${salary.status == "Paid" ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}`}
                                >
                                  {salary.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan="7"
                              className="text-center text-dark-light"
                            >
                              {" "}
                              No salary records found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Working Hours & Overtime */}
            {/* <div className="col-lg-12">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="hstack gap-3">
                      <span className="d-flex align-items-center justify-content-center round-48 bg-info-subtle rounded flex-shrink-0">
                        <iconify-icon
                          icon="solar:hourglass-linear"
                          className="fs-7 text-info"
                        ></iconify-icon>
                      </span>
                      <div>
                        <h5 className="card-title">Working Hours & Overtime</h5>
                        <p className="card-subtitle mb-0">April 2026</p>
                      </div>
                    </div>
                  </div>

                  <div className="row gap-3">
                    <div className="col-lg-8">
                      <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                          <thead>
                            <tr>
                              <th scope="col" className="fw-semibold">
                                Week
                              </th>
                              <th
                                scope="col"
                                className="fw-semibold text-center"
                              >
                                Regular Hours
                              </th>
                              <th
                                scope="col"
                                className="fw-semibold text-center"
                              >
                                Overtime
                              </th>
                              <th
                                scope="col"
                                className="fw-semibold text-center"
                              >
                                Total
                              </th>
                              <th
                                scope="col"
                                className="fw-semibold text-center"
                              >
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td>
                                <span className="fw-semibold">
                                  Week 1 (1-7 Apr)
                                </span>
                              </td>
                              <td className="text-center">40 hours</td>
                              <td className="text-center">2 hours</td>
                              <td className="text-center fw-bold">42 hours</td>
                              <td className="text-center">
                                <span className="badge bg-success-subtle text-success">
                                  Completed
                                </span>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <span className="fw-semibold">
                                  Week 2 (8-14 Apr)
                                </span>
                              </td>
                              <td className="text-center">40 hours</td>
                              <td className="text-center">1.5 hours</td>
                              <td className="text-center fw-bold">
                                41.5 hours
                              </td>
                              <td className="text-center">
                                <span className="badge bg-success-subtle text-success">
                                  Completed
                                </span>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <span className="fw-semibold">
                                  Week 3 (15-21 Apr)
                                </span>
                              </td>
                              <td className="text-center">40 hours</td>
                              <td className="text-center">2.5 hours</td>
                              <td className="text-center fw-bold">
                                42.5 hours
                              </td>
                              <td className="text-center">
                                <span className="badge bg-success-subtle text-success">
                                  Completed
                                </span>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <span className="fw-semibold">
                                  Week 4 (22-28 Apr)
                                </span>
                              </td>
                              <td className="text-center">36 hours</td>
                              <td className="text-center">1 hour</td>
                              <td className="text-center fw-bold">37 hours</td>
                              <td className="text-center">
                                <span className="badge bg-warning-subtle text-warning">
                                  In Progress
                                </span>
                              </td>
                            </tr>
                            <tr className="border-top bg-light">
                              <td className="pt-3">
                                <span className="fw-bold">Total</span>
                              </td>
                              <td className="text-center pt-3 fw-bold">
                                156 hours
                              </td>
                              <td className="text-center pt-3 fw-bold">
                                7 hours
                              </td>
                              <td className="text-center pt-3 fw-bold">
                                163 hours
                              </td>
                              <td className="text-center pt-3">
                                <span className="badge bg-primary-subtle text-primary">
                                  On Track
                                </span>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="col-lg-4">
                      <div className="vstack gap-3">
                        <div className="p-3 border rounded bg-info-subtle">
                          <p className="mb-2 text-dark-light fw-semibold fs-11">
                            Avg Hours/Week
                          </p>
                          <h3 className="mb-2 fw-bold text-info">40.75</h3>
                          <small className="text-dark-light">
                            Based on 4 weeks
                          </small>
                        </div>

                        <div className="p-3 border rounded bg-success-subtle">
                          <p className="mb-2 text-dark-light fw-semibold fs-11">
                            Total Overtime
                          </p>
                          <h3 className="mb-2 fw-bold text-success">7 hours</h3>
                          <small className="text-dark-light">
                            Comp time: 7 hours available
                          </small>
                        </div>

                        <div className="p-3 border rounded bg-warning-subtle">
                          <p className="mb-2 text-dark-light fw-semibold fs-11">
                            Overtime Pay
                          </p>
                          <h3 className="mb-2 fw-bold text-warning">$105</h3>
                          <small className="text-dark-light">
                            $15/hour rate
                          </small>
                        </div>

                        <div className="p-3 border rounded">
                          <div className="hstack justify-content-between">
                            <span className="text-dark-light fw-semibold">
                              On Time Rate
                            </span>
                            <span className="fw-bold text-success">100%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
      {/* <SettingCanvas /> */}
    </MainLayout>
  );
}

export default Dashboard;
