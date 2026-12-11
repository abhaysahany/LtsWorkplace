import React from "react";
import MainLayout from "../../layouts/MainLayout";
import { Link } from "react-router-dom";
import { FaCalendarCheck, FaHistory, FaPlus, FaUmbrellaBeach } from "react-icons/fa";
import LeaveRequestTable from "./LeaveRequestTable";

const NewLeaves = () => {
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
                      background: "rgba(139, 92, 246, 0.2)",
                      border: "1px solid rgba(139, 92, 246, 0.4)",
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FaUmbrellaBeach className="fs-5" style={{ color: "#c4b5fd" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Leave Management & Approvals</h4>
                      <span className="badge bg-purple text-white px-2 py-1 fs-1 rounded-pill" style={{ backgroundColor: "#8b5cf6" }}>
                        Time-Off ERP
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Review submitted leave applications, approve or decline requests, and manage staff leave quotas in real-time.
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-4 mt-3 mt-md-0 d-flex justify-content-md-end gap-2">
                <Link
                  to="/staff/leaves-request"
                  className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm"
                >
                  <FaHistory /> Leave History
                </Link>
                <Link
                  to="/staff/attendance"
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm text-white"
                >
                  <FaCalendarCheck /> Attendance Sheet
                </Link>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-12">
              <LeaveRequestTable />
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default NewLeaves;
