import React, { useState, useEffect, useContext } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useNavigate, useParams } from "react-router-dom";
import { IoMdLogIn } from "react-icons/io";
import { BiLogOutCircle } from "react-icons/bi";
import { AuthContext } from "../../../services/Auth";
import toast from "react-hot-toast";
import {
  fetchTargets,
  fetchTodaysLogin,
  staffLogoutPunch,
  staffLogPunch,
} from "../../../services/AuthServices";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import targetImage from "../../../assets/images/targets/target.png";
import "./atten.css";

const TodaysAttendence = () => {
  const { staff } = useContext(AuthContext);
  const [puncInTime, setPuncInTime] = useState(
    Boolean(localStorage.getItem("loginTime")),
  );
  const [currentTime, setCurrentTime] = useState(new Date());
  const [seconds, setSeconds] = useState(0);
  const [todaysLogs, setTodaysLogs] = useState([]);
  const [logins, setLogins] = useState({
    first_login_time: "00:00:00",
    last_logout_time: "00:00:00",
  });
  const params = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [targets, setTargets] = useState([]);
  const handleClose = () => {
    localStorage.removeItem("setTarget");
    setShow(false);
  };

  const handleShow = async () => {
    const value = localStorage.getItem("setTarget");

    if (value == "true") {
      try {
        const response = await fetchTargets(staff.data.id);
        console.log(response);

        if (response.data.status == 200) {
          setTargets(response.data.targets);
          setShow(true);
        }
      } catch (error) {}
    } else {
      console.log("false");
    }
  };

  const puncLoginIn = async () => {
    // Simulate punch in action
    try {
      console.log(staff.data.id);

      const response = await staffLogPunch(staff.data.id, "in");
      if (response.data.status == 200) {
        console.log(response.data.data);
        const loginTime = new Date().getTime(); // timestamp
        localStorage.setItem("loginTime", loginTime);
        setPuncInTime(true);
        getTodaysData(staff.data.id);
        toast.success("Punch In successful!");
      } else {
        alert("Failed to punch in. Please try again.");
      }
    } catch (error) {
      if (error.response) {
        toast.error(
          error.response.data.message || "Punch In failed. Please try again.",
        );
      }
    }
  };

  const punchLogout = async () => {
    try {
      const response = await staffLogoutPunch(staff.data.id, "out");
      if (response.data.status == 200) {
        localStorage.removeItem("loginTime");
        setPuncInTime(false);
        setSeconds(0);
        toast.success("Punch Out successful!");
        getTodaysData(staff.data.id);
      } else {
        alert("Failed to punch out. Please try again.");
      }
    } catch (error) {
      if (error.response) {
        toast.error(
          error.response.data.message || "Punch Out failed. Please try again.",
        );
      }
    }
  };

  const getTodaysData = async (id) => {
    try {
      const response = await fetchTodaysLogin(id);

      if (response.data.status == 200) {
        if (!localStorage.getItem("loginTime") && response.data.open_logs > 0) {
          toast.error(
            "You have an open log to close, Please close open log first",
          );
          setTimeout(() => {
            navigate("/attendence/attendence-details");
          }, 2000);
        } else if (
          response.data.open_logs == 0 &&
          localStorage.getItem("loginTime")
        ) {
          localStorage.removeItem("loginTime");
        }
        setTodaysLogs(response.data.logs);
        setLogins({
          first_login_time: new Date(
            response.data.logins.first_login_time,
          ).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          }),

          last_logout_time: response.data.logins.last_logout_time
            ? new Date(
                response.data.logins.last_logout_time,
              ).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
              })
            : "00:00:00",
        });
      }
      console.log(response.data.open_logs);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const loginTime = localStorage.getItem("loginTime");
    setPuncInTime(Boolean(loginTime));

    if (!loginTime) {
      setSeconds(0);
      return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = Math.floor((now - loginTime) / 1000);
      setSeconds(diff);
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [puncInTime]);

  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timeInterval);
  }, []);

  useEffect(() => {
    getTodaysData(staff.data.id);
    handleShow();
  }, [staff.data.id]);

  const formatTime = (sec) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;

    return {
      hours: String(hrs).padStart(2, "0"),
      minutes: String(mins).padStart(2, "0"),
      seconds: String(secs).padStart(2, "0"),
    };
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">
                    Today's Attendence
                  </h4>
                  <nav aria-label="breadcrumb" className="ms-auto">
                    <ol className="breadcrumb">
                      <li className="breadcrumb-item d-flex align-items-center">
                        <span className="text-muted text-decoration-none d-flex">
                          <iconify-icon
                            icon="solar:home-2-line-duotone"
                            className="fs-6"
                          >
                            <template shadowrootmode="open">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1em"
                                height="1em"
                                viewBox="0 0 24 24"
                              >
                                <g
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                >
                                  <path
                                    d="M2 12.204c0-2.289 0-3.433.52-4.381c.518-.949 1.467-1.537 3.364-2.715l2-1.241C9.889 2.622 10.892 2 12 2s2.11.622 4.116 1.867l2 1.241c1.897 1.178 2.846 1.766 3.365 2.715S22 9.915 22 12.203v1.522c0 3.9 0 5.851-1.172 7.063S17.771 22 14 22h-4c-3.771 0-5.657 0-6.828-1.212S2 17.626 2 13.725z"
                                    opacity=".5"
                                  ></path>
                                  <path
                                    strokeLinecap="round"
                                    d="M12 15v3"
                                  ></path>
                                </g>
                              </svg>
                            </template>
                          </iconify-icon>
                        </span>
                      </li>
                      <li className="breadcrumb-item">
                        <Link to="/attendence/monthly-attendence">
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            Monthly Attendence
                          </span>
                        </Link>
                      </li>
                    </ol>
                  </nav>
                </div>
              </div>
            </div>
          </div>

          {/* Punch Cards Section */}
          <div className="row mb-4">
            {/* Punch In Card */}
            <div className="col-lg-4 col-md-6 mb-3">
              <div
                className="card border-0 h-100"
                style={{
                  background:
                    "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  boxShadow: "0 10px 30px rgba(16, 185, 129, 0.2)",
                }}
              >
                <div className="card-body text-center py-5">
                  <div className="mb-4">
                    <button
                      className="btn punchin-btn"
                      disabled={localStorage.getItem("loginTime") !== null}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor =
                          "rgba(255, 255, 255, 0.3)";
                        e.target.style.transform = "scale(1.05)";
                        e.target.style.boxShadow =
                          "0 10px 25px rgba(0, 0, 0, 0.2)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor =
                          "rgba(255, 255, 255, 0.2)";
                        e.target.style.transform = "scale(1)";
                        e.target.style.boxShadow = "none";
                      }}
                      onClick={() => puncLoginIn()}
                    >
                      <IoMdLogIn />
                    </button>
                  </div>
                  <h5
                    className="text-white fw-bold mb-2"
                    style={{ fontSize: "1.5rem" }}
                  >
                    Punch In
                  </h5>
                  <small className="text-white">
                    {puncInTime && localStorage.getItem("loginTime")
                      ? `Punch In: ${new Date(
                          parseInt(localStorage.getItem("loginTime")),
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                          hour12: true,
                        })}`
                      : "Click to punch in and start your work shift."}
                  </small>
                </div>
              </div>
            </div>

            {/* Clock Card - Total Attended Time */}
            <div className="col-lg-4 col-md-6 mb-3">
              <div
                className="card border-0 h-100"
                style={{
                  background:
                    "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
                  boxShadow: "0 10px 30px rgba(59, 130, 246, 0.2)",
                }}
              >
                <div className="card-body text-center py-5 d-flex flex-column justify-content-center">
                  <div className="mb-3">
                    <i
                      className="bi bi-hourglass-split text-white"
                      style={{ fontSize: "2.5rem" }}
                    ></i>
                  </div>
                  <p
                    className="text-white text-opacity-80 mb-4"
                    style={{ fontSize: "0.9rem", letterSpacing: "1px" }}
                  >
                    TOTAL ATTENDED TIME
                  </p>

                  {/* Stylish Timer Display */}
                  <div className="mb-4 timer" style={{}}>
                    <h2 className="text-white fw-bold mb-0 timer-text">
                      {formatTime(seconds).hours}
                      <span style={{ color: "#fbbf24" }}>:</span>
                      {formatTime(seconds).minutes}
                      <span style={{ color: "#fbbf24" }}>:</span>
                      {formatTime(seconds).seconds}
                    </h2>
                  </div>

                  <p
                    className="text-white text-opacity-90 mb-4"
                    style={{
                      fontSize: "1rem",
                      fontWeight: "500",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {formatTime(seconds).hours}
                    <span
                      className="text-opacity-70"
                      style={{ fontSize: "0.85rem" }}
                    >
                      {" "}
                      hrs
                    </span>
                    {" • "}
                    {formatTime(seconds).minutes}
                    <span
                      className="text-opacity-70"
                      style={{ fontSize: "0.85rem" }}
                    >
                      {" "}
                      mins
                    </span>
                    {" • "}
                    {formatTime(seconds).seconds}
                    <span
                      className="text-opacity-70"
                      style={{ fontSize: "0.85rem" }}
                    >
                      {" "}
                      secs
                    </span>
                  </p>

                  <div
                    className="py-3 px-3 rounded"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    <small className="text-white text-opacity-80">
                      Current Time:{" "}
                      <strong className="text-opacity-100">
                        {currentTime.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </strong>
                    </small>
                  </div>
                </div>
              </div>
            </div>

            {/* Punch Out Card */}
            <div className="col-lg-4 col-md-6 mb-3">
              <div
                className="card border-0 h-100"
                style={{
                  background:
                    "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                  boxShadow: "0 10px 30px rgba(239, 68, 68, 0.2)",
                  opacity: 0.7,
                }}
              >
                <div className="card-body text-center py-5">
                  <div className="mb-4">
                    <button
                      disabled={localStorage.getItem("loginTime") === null}
                      className="btn punch-out-btn"
                      onClick={() => punchLogout()}
                    >
                      <BiLogOutCircle />
                    </button>
                  </div>
                  <h5
                    className="text-white fw-bold mb-2"
                    style={{ fontSize: "1.5rem" }}
                  >
                    Punch Out
                  </h5>
                  <small className="text-white">
                    {puncInTime
                      ? "You can punch out now."
                      : "You need to punch in before punching out."}
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className="row mb-4">
            <div className="col-lg-12">
              <div
                className="card border-0"
                style={{
                  boxShadow: "0 5px 20px rgba(0, 0, 0, 0.08)",
                }}
              >
                <div className="card-body">
                  <h5
                    className="card-title fw-bold text-dark mb-4"
                    style={{ fontSize: "1.2rem" }}
                  >
                    <i className="bi bi-graph-up me-2 text-primary"></i>
                    Daily Statistics
                  </h5>
                  <div className="row">
                    <div className="col-md-3 col-sm-6 mb-3">
                      <div
                        className="p-3 rounded"
                        style={{
                          background:
                            "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
                          borderLeft: "5px solid #3b82f6",
                        }}
                      >
                        <p className="text-muted small mb-1">
                          <i className="bi bi-calendar-clock me-2"></i>Shift
                          Time
                        </p>
                        <h6 className="fw-bold text-dark mb-0">
                          09:30 - 19:00
                        </h6>
                      </div>
                    </div>
                    <div className="col-md-3 col-sm-6 mb-3">
                      <div
                        className="p-3 rounded"
                        style={{
                          background:
                            "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
                          borderLeft: "5px solid #10b981",
                        }}
                      >
                        <p className="text-muted small mb-1">
                          <i className="bi bi-hourglass-split me-2"></i>Work
                          Time
                        </p>
                        <h6 className="fw-bold text-dark mb-0">8h 30m</h6>
                      </div>
                    </div>
                    <div className="col-md-3 col-sm-6 mb-3">
                      <div
                        className="p-3 rounded"
                        style={{
                          background:
                            "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
                          borderLeft: "5px solid #f59e0b",
                        }}
                      >
                        <p className="text-muted small mb-1">
                          <i className="bi bi-pause-circle me-2"></i>Break Time
                        </p>
                        <h6 className="fw-bold text-dark mb-0">1h 00m</h6>
                      </div>
                    </div>
                    <div className="col-md-3 col-sm-6 mb-3">
                      <div
                        className="p-3 rounded"
                        style={{
                          background:
                            "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
                          borderLeft: "5px solid #ef4444",
                        }}
                      >
                        <p className="text-muted small mb-1">
                          <i className="bi bi-lightning-charge me-2"></i>
                          Overtime
                        </p>
                        <h6 className="fw-bold text-dark mb-0">0h 30m</h6>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="row">
            <div className="col-lg-12">
              <div
                className="card border-0 overflow-hidden"
                style={{
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
                  borderRadius: "12px",
                  background:
                    "linear-gradient(135deg, #ffffff 0%, #f8fafb 100%)",
                }}
              >
                {/* Card Header with Gradient */}
                <div
                  style={{
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    padding: "20px 24px",
                  }}
                >
                  <h5
                    className="fw-bold text-white mb-0 d-flex align-items-center"
                    style={{ fontSize: "1.1rem", letterSpacing: "0.5px" }}
                  >
                    <i
                      className="bi bi-clock-history me-3"
                      style={{ fontSize: "1.4rem" }}
                    ></i>
                    Today's Activity Timeline
                  </h5>
                </div>

                <div className="card-body p-4">
                  {todaysLogs.map((log, index) => (
                    <div
                      className="timeline mb-5"
                      style={{
                        position: "relative",
                        paddingLeft: "50px",
                      }}
                      key={index}
                    >
                      {log.logout_time && (
                        <div>
                          <div
                            className="mb-5 position-relative"
                            style={{
                              transition:
                                "transform 0.3s ease, box-shadow 0.3s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform =
                                "translateX(8px)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "translateX(0)";
                            }}
                          >
                            {/* Timeline Dot */}
                            <div
                              style={{
                                position: "absolute",
                                left: "-41px",
                                top: "6px",
                                width: "32px",
                                height: "32px",
                                background:
                                  "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
                                border: "4px solid white",
                                zIndex: 1,
                              }}
                            >
                              <i
                                className="bi bi-box-arrow-up-left text-white"
                                style={{ fontSize: "0.9rem" }}
                              ></i>
                            </div>

                            {/* Event Content */}
                            <div
                              className="p-3 rounded-lg"
                              style={{
                                background:
                                  "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
                                border: "1px solid #fecaca",
                                borderLeft: "4px solid #ef4444",
                              }}
                            >
                              <div className="d-flex justify-content-between align-items-start">
                                <div>
                                  <p
                                    className="mb-1 fw-bold text-dark"
                                    style={{ fontSize: "1rem" }}
                                  >
                                    Punched Out
                                  </p>
                                  <p
                                    className="text-muted mb-0"
                                    style={{ fontSize: "0.9rem" }}
                                  >
                                    Ended your work shift
                                  </p>
                                </div>
                                <span
                                  className="badge bg-danger text-white px-3 py-2"
                                  style={{
                                    fontSize: "0.85rem",
                                    fontWeight: "600",
                                    letterSpacing: "0.3px",
                                  }}
                                >
                                  {log.logout_time
                                    ? new Date(
                                        log.logout_time,
                                      ).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        second: "2-digit",
                                        hour12: true,
                                      })
                                    : "N/A"}
                                </span>
                              </div>
                              <div
                                className="mt-2 pt-2"
                                style={{
                                  borderTop: "1px solid rgba(239, 68, 68, 0.2)",
                                  fontSize: "0.85rem",
                                  color: "#dc2626",
                                }}
                              >
                                <i className="bi bi-check-circle-fill me-1"></i>
                                Successfully logged out
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {log.login_time && (
                        <div>
                          {" "}
                          <div
                            style={{
                              position: "absolute",
                              left: "16px",
                              top: "0",
                              bottom: "0",
                              width: "3px",
                              background:
                                "linear-gradient(to bottom, #10b981, #059669, #10b981)",
                              borderRadius: "2px",
                            }}
                          ></div>
                          <div
                            className=" position-relative"
                            style={{
                              transition:
                                "transform 0.3s ease, box-shadow 0.3s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform =
                                "translateX(8px)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "translateX(0)";
                            }}
                          >
                            {/* Timeline Dot */}
                            <div
                              style={{
                                position: "absolute",
                                left: "-41px",
                                top: "6px",
                                width: "32px",
                                height: "32px",
                                background:
                                  "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                                border: "4px solid white",
                                zIndex: 1,
                              }}
                            >
                              <i
                                className="bi bi-box-arrow-in-down-left text-white"
                                style={{ fontSize: "0.9rem" }}
                              ></i>
                            </div>

                            {/* Event Content */}
                            <div
                              className="p-3 rounded-lg"
                              style={{
                                background:
                                  "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
                                border: "1px solid #a7f3d0",
                                borderLeft: "4px solid #10b981",
                              }}
                            >
                              <div className="d-flex justify-content-between align-items-start">
                                <div>
                                  <p
                                    className="mb-1 fw-bold text-dark"
                                    style={{ fontSize: "1rem" }}
                                  >
                                    Punched In
                                  </p>
                                  <p
                                    className="text-muted mb-0"
                                    style={{ fontSize: "0.9rem" }}
                                  >
                                    Started your work shift
                                  </p>
                                </div>
                                <span
                                  className="badge bg-success text-white px-3 py-2"
                                  style={{
                                    fontSize: "0.85rem",
                                    fontWeight: "600",
                                    letterSpacing: "0.3px",
                                  }}
                                >
                                  {log.login_time
                                    ? new Date(
                                        log.login_time,
                                      ).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        second: "2-digit",
                                        hour12: true,
                                      })
                                    : "N/A"}
                                </span>
                              </div>
                              <div
                                className="mt-2 pt-2"
                                style={{
                                  borderTop:
                                    "1px solid rgba(16, 185, 129, 0.2)",
                                  fontSize: "0.85rem",
                                  color: "#059669",
                                }}
                              >
                                <i className="bi bi-check-circle-fill me-1"></i>
                                Successfully logged in
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Punch Out Event */}
                    </div>
                  ))}

                  {/* Timeline Summary */}
                  <div
                    className="mt-5 pt-4"
                    style={{
                      borderTop: "1px solid #e5e7eb",
                      backgroundColor: "rgba(102, 126, 234, 0.03)",
                      padding: "16px",
                      borderRadius: "8px",
                    }}
                  >
                    <div className="row g-3">
                      <div className="col-md-6">
                        <div className="d-flex align-items-center">
                          <div
                            style={{
                              width: "44px",
                              height: "44px",
                              background:
                                "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                              borderRadius: "8px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              marginRight: "12px",
                              boxShadow: "0 2px 8px rgba(16, 185, 129, 0.2)",
                            }}
                          >
                            <i
                              className="bi bi-arrow-down-short text-white"
                              style={{ fontSize: "1.2rem" }}
                            ></i>
                          </div>
                          <div>
                            <p className="text-muted small mb-0">
                              First Punch In
                            </p>
                            <p className="fw-bold text-dark mb-0">
                              {logins.first_login_time}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="d-flex align-items-center">
                          <div
                            style={{
                              width: "44px",
                              height: "44px",
                              background:
                                "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                              borderRadius: "8px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              marginRight: "12px",
                              boxShadow: "0 2px 8px rgba(239, 68, 68, 0.2)",
                            }}
                          >
                            <i
                              className="bi bi-arrow-up-short text-white"
                              style={{ fontSize: "1.2rem" }}
                            ></i>
                          </div>
                          <div>
                            <p className="text-muted small mb-0">
                              Last Punch Out
                            </p>
                            <p className="fw-bold text-dark mb-0">
                              {logins.last_logout_time}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <Modal
            size="lg"
            centered
            show={show}
            onHide={handleClose}
            backdrop="static"
            keyboard={false}
            className="target-modal"
          >
            <Modal.Header closeButton className="target-modal-header border-0">
              <div className="w-100 d-flex align-items-center justify-content-between">
                <div>
                  <h2 className="modal-title-custom">
                    <i className="bi bi-bullseye me-2"></i>
                    Mission Targets
                  </h2>
                  <p className="modal-subtitle">
                    Track your goals & stay focused every day
                  </p>
                </div>

                <div className="target-badge">{targets.length} Active</div>
              </div>
            </Modal.Header>

            <Modal.Body className="target-modal-body">
              {/* Hero Banner */}
              <div className="hero-banner">
                <img src={targetImage} alt="Target" className="hero-image" />
              </div>

              {/* Targets */}
              {targets.length > 0 ? (
                <div className="row mt-2">
                  {targets.map((target, index) => (
                    <div className="col-md-12 mb-4" key={target.id}>
                      <div className="target-card">
                        {/* Glow */}
                        <div className="card-glow"></div>

                        <div className="d-flex justify-content-between align-items-start">
                          <div className="d-flex">
                            {/* Icon */}
                            <div className="target-icon">
                              <i
                                className={`bi ${
                                  target.type === "Work"
                                    ? "bi-briefcase-fill"
                                    : target.type === "Health"
                                      ? "bi-heart-pulse-fill"
                                      : target.type === "Home"
                                        ? "bi-house-door-fill"
                                        : target.type === "Wealth"
                                          ? "bi-cash-coin"
                                          : "bi-stars"
                                }`}
                              ></i>
                            </div>

                            {/* Content */}
                            <div>
                              <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
                                <span className="target-type">
                                  {target.type}
                                </span>

                                <span className="target-date">
                                  <i className="bi bi-calendar-event me-1"></i>

                                  {new Date(
                                    target.finish_date,
                                  ).toLocaleDateString("en-US", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              </div>

                              <h4 className="target-title">
                                #{index + 1} {target.target}
                              </h4>
                            </div>
                          </div>

                          {/* Status */}
                          <div className="status-pill">Active</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <i className="bi bi-bullseye"></i>
                  </div>

                  <h3>No Targets Yet</h3>

                  <p>
                    Create meaningful goals and start your productivity journey
                    today.
                  </p>

                  <button className="create-btn">
                    <i className="bi bi-plus-circle me-2"></i>
                    Create Target
                  </button>
                </div>
              )}
            </Modal.Body>

            <Modal.Footer className="target-modal-footer border-0">
              <Button className="close-btn" onClick={handleClose}>
                <i className="bi bi-check2-circle me-2"></i>I have Read.....
              </Button>
            </Modal.Footer>
          </Modal>
        </div>
      </div>
    </MainLayout>
  );
};

export default TodaysAttendence;
