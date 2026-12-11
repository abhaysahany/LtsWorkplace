import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { getAttendencsData } from "../../../services/AuthServices";
import { AuthContext } from "../../../services/Auth";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { IconField } from "primereact/iconfield";
import { Button } from "primereact/button";
import { FaRegEdit, FaCheckCircle, FaWindowClose } from "react-icons/fa";
import EditLogin from "./EditLogin";

const AttendenceDetails = () => {
  const { staff } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [loginData, setLoginData] = useState([]);
  const [logData, setLogData] = useState(null);
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = (rowData) => {
    setShow(true);
    setLogData(rowData);
  };

  const loadAttendenceDetails = async () => {
    setLoading(true);
    try {
      const response = await getAttendencsData(staff.data.id);
      setLoginData(response.data.logs);
      console.log(response.data);
    } catch (error) {
      console.error("Error fetching attendence details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendenceDetails();
  }, []);

  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [expandedRows, setExpandedRows] = useState(null);

  const getStatusSeverity = (status) => {
    switch (status) {
      case "Closed":
        return "success";
      case "Open":
        return "warning";
      case "Rejected":
        return "danger";
      default:
        return "info";
    }
  };

  const statusTemplate = (rowData) => {
    const severityClass = {
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
      info: "bg-info",
    };

    return (
      <span
        className={`badge ${severityClass[getStatusSeverity(rowData.status)]} px-3 py-2`}
        style={{ fontSize: "0.85rem", fontWeight: "600" }}
      >
        {rowData.status}
      </span>
    );
  };

  const timeTemplate = (rowData, field) => {
    if (!rowData[field]) return <span className="text-muted">--</span>;
    const date = new Date(rowData[field]);
    return (
      <div>
        <div className="fw-bold text-dark">{date.toLocaleDateString()}</div>
        <div className="text-muted small">
          {date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })}
        </div>
      </div>
    );
  };

  const workingTimeTemplate = (rowData) => {
    const hours = rowData.working_hours ?? "0";
    const minutes = rowData.working_minutes ?? "0";
    return (
      <div>
        <span className="badge bg-info me-2">{hours}h</span>
        <span className="badge bg-secondary">{minutes}m</span>
      </div>
    );
  };

  const actionTemplate = (rowData) => {
    if (rowData.status == "Open") {
      return (
        <button
          className="d-flex btn btn-sm btn-primary"
          style={{ fontSize: "14px" }}
          onClick={() => handleShow(rowData)}
        >
          <FaRegEdit style={{ marginTop: "3px" }} />{" "}
          <span className="ms-1">Edit</span>
        </button>
      );
    } else {
      return (
        <button
          className="d-flex btn btn-sm btn-success"
          style={{ fontSize: "14px" }}
        >
          <FaCheckCircle style={{ marginTop: "3px" }} />
          <span className="ms-1">Completed</span>
        </button>
      );
    }
  };

  const header = (
    <div
      className="d-flex justify-content-between align-items-center mb-3 p-3 rounded"
      style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <h5 className="mb-0 text-white fw-bold d-flex align-items-center">
        <i
          className="bi bi-calendar-check me-2"
          style={{ fontSize: "1.2rem" }}
        ></i>
        Attendance Last 90 Days
      </h5>
      <IconField iconPosition="left">
        <InputText
          type="search"
          onInput={(e) => setGlobalFilterValue(e.target.value)}
          placeholder="🔍 Search by name, device, or status..."
          className="p-inputtext-sm"
          style={{
            width: "300px",
            borderRadius: "6px",
            border: "1px solid #e0e0e0",
            padding: "8px 12px 8px 36px",
          }}
        />
      </IconField>
    </div>
  );
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div
            className="card card-body py-3 border-0"
            style={{
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              borderRadius: "8px",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title fw-bold text-dark">
                    <i className="bi bi-person-check me-2 text-primary"></i>
                    Attendance Details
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

          <div
            className="card border-0"
            style={{
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
              borderRadius: "12px",
            }}
          >
            <div className="card-body p-0">
              <DataTable
                value={loginData}
                stripedRows
                paginator
                rows={10}
                loading={loading}
                rowsPerPageOptions={[5, 10, 20, 50]}
                responsiveLayout="scroll"
                globalFilter={globalFilterValue}
                header={header}
                dataKey="id"
                className="p-datatable-striped"
                style={{
                  borderRadius: "12px",
                  overflow: "hidden",
                }}
                emptyMessage="No attendance records found"
                paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records"
              >
                <Column
                  header="S.No"
                  body={(rowData, { rowIndex }) => (
                    <span className="fw-bold text-primary">{rowIndex + 1}</span>
                  )}
                  style={{ width: "60px" }}
                />
                <Column
                  field="employeeName"
                  header="Staff Name"
                  body={(rowData) => (
                    <div className="d-flex align-items-center">
                      <div
                        className="rounded-circle me-2"
                        style={{
                          width: "36px",
                          height: "36px",
                          background:
                            "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                          fontWeight: "bold",
                          fontSize: "0.9rem",
                        }}
                      >
                        {rowData.staff.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="fw-bold text-dark">
                        {rowData.staff.name}
                      </span>
                    </div>
                  )}
                />
                <Column
                  field="device_info"
                  header="Device"
                  body={(rowData) => (
                    <span
                      className="badge bg-light text-dark"
                      style={{ fontSize: "0.85rem" }}
                    >
                      <i className="bi bi-laptop me-1"></i>
                      {rowData.device_info || "--"}
                    </span>
                  )}
                />
                <Column
                  field="ip_address"
                  header="IP Address"
                  body={(rowData) => (
                    <span className="text-muted" style={{ fontSize: "0.9rem" }}>
                      <i className="bi bi-globe me-1"></i>
                      {rowData.ip_address || "--"}
                    </span>
                  )}
                />
                <Column
                  field="login_time"
                  header="Login Time"
                  body={(rowData) =>
                    rowData.login_time ? (
                      <div className="text-start">
                        <div
                          className="fw-bold text-dark"
                          style={{ fontSize: "0.95rem" }}
                        >
                          {new Date(rowData.login_time).toLocaleDateString()}
                        </div>
                        <div
                          className="text-success small"
                          style={{ fontSize: "0.85rem" }}
                        >
                          <i className="bi bi-arrow-down-short me-1"></i>
                          {new Date(rowData.login_time).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted">--</span>
                    )
                  }
                />
                <Column
                  field="logout_time"
                  header="Logout Time"
                  body={(rowData) =>
                    rowData.logout_time ? (
                      <div className="text-start">
                        <div
                          className="fw-bold text-dark"
                          style={{ fontSize: "0.95rem" }}
                        >
                          {new Date(rowData.logout_time).toLocaleDateString()}
                        </div>
                        <div
                          className="text-danger small"
                          style={{ fontSize: "0.85rem" }}
                        >
                          <i className="bi bi-arrow-up-short me-1"></i>
                          {new Date(rowData.logout_time).toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            },
                          )}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted">--</span>
                    )
                  }
                />
                <Column
                  field="working_hours"
                  header="Time Worked"
                  body={(rowData) => workingTimeTemplate(rowData)}
                  style={{ minWidth: "150px" }}
                />
                <Column
                  field="status"
                  header="Status"
                  body={statusTemplate}
                  style={{ minWidth: "120px" }}
                />
                <Column
                  field="action"
                  header="Action"
                  body={(rowData) => actionTemplate(rowData)}
                  style={{ minWidth: "120px" }}
                />
              </DataTable>
            </div>
          </div>
        </div>
      </div>
      <EditLogin
        show={show}
        handleClose={handleClose}
        logData={logData}
        loginData={loginData}
        setLoginData={setLoginData}
      />
    </MainLayout>
  );
};

export default AttendenceDetails;
