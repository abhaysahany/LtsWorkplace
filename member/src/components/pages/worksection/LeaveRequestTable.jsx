import React, { useContext, useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Badge } from "primereact/badge";
import { Tag } from "primereact/tag";
import { Button } from "primereact/button";
import { IconField } from "primereact/iconfield";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.css";
import { AuthContext } from "../../../services/Auth";
import {
  deleteLeaveRequest,
  loadStaffLeaves,
} from "../../../services/AuthServices";
import toast from "react-hot-toast";
import { confirmDialog } from "primereact/confirmdialog";
import { Link } from "react-router-dom";

const LeaveRequestTable = () => {
  const { staff } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [leaves, setLeaves] = useState([]);

  const loadleaveData = async () => {
    try {
      const response = await loadStaffLeaves(staff.data.id);
      console.log(response);
      if (response.data.status == 200) {
        setLeaves(response.data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadleaveData();
  }, []);

  const deleteRequest = (id) => {
    confirmDialog({
      message: "Are you sure you want to delete user?",
      header: "Delete Confirmation",
      icon: "pi pi-exclamation-triangle",
      //defaultFocus: "accept",
      accept: async () => {
        try {
          const response = await deleteLeaveRequest(id);
          console.log(response);

          if (response.data.status == 200) {
            toast.success("Request deleted successfully");
            loadleaveData();
          }
        } catch (error) {
          console.log(error);
        }
      },
    });
  };
  // Sample leave request data

  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [expandedRows, setExpandedRows] = useState(null);

  const getStatusSeverity = (status) => {
    switch (status) {
      case "Approved":
        return "success";
      case "Pending":
        return "warning";
      case "Rejected":
        return "danger";
      default:
        return "info";
    }
  };

  const getLeaveTypeSeverity = (leaveType) => {
    switch (leaveType) {
      case "Sick Leave":
        return "danger";
      case "Vacation":
        return "info";
      case "Personal Leave":
        return "warning";
      case "Maternity Leave":
        return "success";
      case "Casual Leave":
        return "primary";
      default:
        return "secondary";
    }
  };

  const statusTemplate = (rowData) => {
    return (
      <Tag
        value={rowData.status}
        severity={getStatusSeverity(rowData.status)}
        rounded
      />
    );
  };

  const leaveTypeTemplate = (rowData) => {
    return (
      <Tag
        value={rowData.leave_type}
        severity={getLeaveTypeSeverity(rowData.leave_type)}
        rounded
      />
    );
  };

  const daysTemplate = (rowData) => {
    return (
      <Badge
        value={`${rowData.number_of_days} days`}
        severity={rowData.number_of_days > 7 ? "danger" : "info"}
      />
    );
  };

  const dateRangeTemplate = (rowData) => {
    return (
      <div>
        <div className="small">
          <strong>From:</strong>{" "}
          {new Date(rowData.start_date).toLocaleDateString()}
        </div>
        <div className="small">
          <strong>To:</strong> {new Date(rowData.end_date).toLocaleDateString()}
        </div>
      </div>
    );
  };

  const actionTemplate = (rowData) => {
    return (
      <div className="d-flex gap-2 text-center">
        {rowData.status === "Pending" ? (
          <>
            <Link to={`/leaves/edit-leaves/${rowData.id}`}>
              <Button
                style={{ color: "dark" }}
                icon="pi pi-eye"
                rounded
                outlined
                severity="info"
                className="p-button-sm"
                title="View"
              />
            </Link>
            <Button
              style={{ color: "white" }}
              icon="pi pi-trash"
              rounded
              outlined
              severity="danger"
              className="p-button-sm"
              title="Reject"
              onClick={() => deleteRequest(rowData.id)}
            />
          </>
        ) : (
          "--"
        )}
      </div>
    );
  };

  const expandedRowTemplate = (rowData) => {
    return (
      <div className="p-3 bg-light">
        <div className="row">
          <div className="col-md-6">
            <div className="mb-3">
              <strong>Reason:</strong>
              <p className="mb-0 text-muted">{rowData.reason}</p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="mb-3">
              <strong>Applied Date:</strong>
              <p className="mb-0 text-muted">
                {new Date(rowData.appliedDate).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="mb-3">
              <strong>Approved By:</strong>
              <p className="mb-0 text-muted">{rowData.approvedBy}</p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="mb-3">
              <strong>Approval Date:</strong>
              <p className="mb-0 text-muted">
                {rowData.approvalDate === "-"
                  ? "-"
                  : new Date(rowData.approvalDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const header = (
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h5 className="mb-0">Leave Requests</h5>
      <IconField iconPosition="left">
        <InputText
          type="search"
          onInput={(e) => setGlobalFilterValue(e.target.value)}
          placeholder="Search by name, type, or status..."
          className="p-inputtext-sm"
          style={{ width: "300px" }}
        />
      </IconField>
    </div>
  );

  return (
    <div className="card">
      <div className="card-body p-0">
        <DataTable
          value={leaves}
          stripedRows
          paginator
          rows={10}
          loading={loading}
          rowsPerPageOptions={[5, 10, 20]}
          responsiveLayout="scroll"
          globalFilterFields={["leaveType", "status", "reason"]}
          globalFilter={globalFilterValue}
          header={header}
          expandedRows={expandedRows}
          // onExpandedRowsChange={(e) => setExpandedRows(e.value)}
          // rowExpansionTemplate={expandedRowTemplate}
          dataKey="id"
          tableStyle={{ minWidth: "50rem" }}
          selectionMode="checkbox"
          className="p-datatable-striped"
        >
          <Column
            header="S.No"
            body={(rowData, { rowIndex }) => rowIndex + 1}
          />
          <Column
            field="employeeName"
            header="Staff Name"
            body={(rowData) => rowData.staff.name}
          />
          <Column
            field="leaveType"
            header="Leave Type"
            body={leaveTypeTemplate}
            sortable
            filter
            style={{ minWidth: "130px" }}
          />
          <Column
            field="startDate"
            header="Date Range"
            body={dateRangeTemplate}
            sortable
            style={{ minWidth: "140px" }}
          />
          <Column
            field="days"
            header="Duration"
            body={daysTemplate}
            sortable
            style={{ minWidth: "100px" }}
          />
          <Column
            field="reason"
            header="Reason"
            body={(rowData) => rowData.reason}
            sortable
            style={{ maxWidth: "100px" }}
          />
          <Column
            field="status"
            header="Status"
            body={statusTemplate}
            sortable
            filter
            style={{ minWidth: "110px" }}
          />
          <Column
            body={actionTemplate}
            header="Actions"
            style={{ minWidth: "150px" }}
            exportable={false}
          />
        </DataTable>
      </div>
    </div>
  );
};

export default LeaveRequestTable;
