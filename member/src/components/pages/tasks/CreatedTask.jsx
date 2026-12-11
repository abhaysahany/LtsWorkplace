import React, { useState, useContext, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Badge } from "primereact/badge";
import { Tag } from "primereact/tag";
import { Button } from "primereact/button";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.css";
import { AuthContext } from "../../../services/Auth";
import {
  deleteTaskById,
  fecthStaffCreatedTasks,
} from "../../../services/AuthServices";
import ViewTask from "./ViewTask";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { confirmDialog } from "primereact/confirmdialog";
import toast from "react-hot-toast";

const CreatedTask = () => {
  const { staff } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [taskData, setTaskData] = useState([]);
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = (rowData) => {
    setShow(true);
    setTaskData(rowData);
  };

  const loadTaskData = async () => {
    try {
      const response = await fecthStaffCreatedTasks(staff.data.id);
      console.log(response);

      if (response.data.status == 200) {
        setTasks(response.data.tasks);
      } else {
        toast.error("Failed to load tasks");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const deleteTask = (id) => {
    confirmDialog({
      message: "Are you sure you want to delete task?",
      header: "Delete Confirmation",
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        try {
          const response = await deleteTaskById(id);
          console.log(response);
          if (response.data.status == 200) {
            toast.success("Task deleted Successfully");
            const newTasks = tasks.filter((task) => task.id != id);
            setTasks(newTasks);
          } else if (response.data.status == 404) {
            toast.error("No Task Found");
          }
        } catch (error) {
          console.log(error);
        }
      },
    });
  };

  useEffect(() => {
    loadTaskData();
  }, []);

  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [expandedRows, setExpandedRows] = useState(null);

  const getPrioritySeverity = (priority) => {
    switch (priority) {
      case "Critical":
        return "danger";
      case "High":
        return "warning";
      case "Medium":
        return "info";
      case "Low":
        return "success";
      default:
        return "secondary";
    }
  };

  const getStatusSeverity = (status) => {
    switch (status) {
      case "Completed":
        return "success";
      case "In Progress":
        return "warning";
      case "Not Started":
        return "danger";
      case "On Hold":
        return "secondary";
      default:
        return "info";
    }
  };

  const priorityTemplate = (rowData) => {
    return (
      <Tag
        value={rowData.priority}
        severity={getPrioritySeverity(rowData.priority)}
        rounded
      />
    );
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

  const progressTemplate = (rowData) => {
    return (
      <div className="progress" style={{ height: "20px" }}>
        <div
          className={`progress-bar ${
            rowData.progress === 100
              ? "bg-success"
              : rowData.progress >= 50
                ? "bg-warning"
                : "bg-danger"
          }`}
          role="progressbar"
          style={{ width: `${rowData.progress}%` }}
          aria-valuenow={rowData.progress}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          {rowData.progress}%
        </div>
      </div>
    );
  };

  const hoursTemplate = (rowData) => {
    return (
      <div className="small">
        <span className="badge bg-info">{rowData.completedHours}h</span>
        <span className="text-muted ms-1">/ {rowData.estimatedHours}h</span>
      </div>
    );
  };

  const dueDateTemplate = (rowData) => {
    const dueDate = new Date(rowData.due_date);
    const today = new Date();
    const isOverdue = dueDate < today && rowData.status !== "Completed";

    return (
      <div className={isOverdue ? "text-danger fw-semibold" : ""}>
        {dueDate.toLocaleDateString()}
        {isOverdue && <span className="ms-2 badge bg-danger">Overdue</span>}
      </div>
    );
  };

  const actionTemplate = (rowData) => {
    return (
      <div className="d-flex gap-2">
        <Button
          icon="pi pi-eye"
          rounded
          outlined
          className="p-button-sm"
          title="View Details"
          onClick={() => handleShow(rowData)}
        />
        {rowData.status !== "Completed" && (
          <>
            <Link to={`/task/edit-task/${rowData.id}`}>
              <Button
                icon="pi pi-pencil"
                rounded
                outlined
                severity="warning"
                className="p-button-sm"
                title="Edit"
              />
            </Link>
          </>
        )}
        <Button
          icon="pi pi-trash"
          rounded
          outlined
          severity="danger"
          className="p-button-sm"
          title="Delete"
          onClick={() => deleteTask(rowData.id)}
        />
      </div>
    );
  };

  const expandedRowTemplate = (rowData) => {
    return (
      <div className="p-3 bg-light">
        <div className="row">
          <div className="col-md-6">
            <div className="mb-3">
              <strong>Description:</strong>
              <p className="mb-0 text-muted">{rowData.description}</p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="mb-3">
              <strong>Assigned By:</strong>
              <p className="mb-0 text-muted">{rowData.assignedBy}</p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="mb-3">
              <strong>Created Date:</strong>
              <p className="mb-0 text-muted">
                {new Date(rowData.createdDate).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="mb-3">
              <strong>Time Spent:</strong>
              <p className="mb-0 text-muted">
                {rowData.completedHours}h / {rowData.estimatedHours}h
              </p>
            </div>
          </div>
          <div className="col-md-12">
            <div className="mb-3">
              <strong>Progress:</strong>
              <div className="mt-2">
                <div className="progress" style={{ height: "25px" }}>
                  <div
                    className={`progress-bar ${
                      rowData.progress === 100
                        ? "bg-success"
                        : rowData.progress >= 50
                          ? "bg-warning"
                          : "bg-danger"
                    }`}
                    role="progressbar"
                    style={{ width: `${rowData.progress}%` }}
                    aria-valuenow={rowData.progress}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    {rowData.progress}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const header = (
    <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
      <h4 className="mb-0">Task Management</h4>
      <div className="d-flex gap-2">
        <Link to="/task/create-task">
          <Button
            label="New Task"
            icon="pi pi-plus"
            severity="success"
            size="small"
          />
        </Link>
        <IconField iconPosition="left">
          {/* <InputIcon className="pi pi-search" /> */}
          <InputText
            type="search"
            onInput={(e) => setGlobalFilterValue(e.target.value)}
            placeholder="Search by task name, staff..."
            className="p-inputtext-sm"
            style={{ width: "250px" }}
          />
        </IconField>
      </div>
    </div>
  );
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">Task History</h4>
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
                        <Link to="/tasks/new-tasks">
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            New Tasks
                          </span>
                        </Link>
                      </li>
                    </ol>
                  </nav>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-12 ">
              <div className="card">
                <div className="card-body p-0">
                  <DataTable
                    value={tasks}
                    stripedRows
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 20]}
                    responsiveLayout="scroll"
                    globalFilterFields={[
                      "taskName",
                      "assignedTo",
                      "priority",
                      "status",
                      "description",
                    ]}
                    globalFilter={globalFilterValue}
                    header={header}
                    expandedRows={expandedRows}
                    onExpandedRowsChange={(e) => setExpandedRows(e.value)}
                    rowExpansionTemplate={expandedRowTemplate}
                    dataKey="id"
                    tableStyle={{ minWidth: "50rem" }}
                    className="p-datatable-striped"
                  >
                    <Column
                      header="S.No"
                      body={(rowData, { rowIndex }) => rowIndex + 1}
                    />
                    <Column
                      field="title"
                      header="Task Title"
                      body={(rowData) => rowData.title}
                    />
                    <Column
                      header="Project/Addon"
                      body={(rowData) => rowData.project.name}
                    />
                    <Column
                      field="assignedTo"
                      header="Assigned To"
                      body={(rowData) => rowData.staff.name}
                      sortable
                      filter
                      filterPlaceholder="Search by staff"
                      style={{ minWidth: "140px" }}
                    />
                    <Column
                      field="priority"
                      header="Priority"
                      body={priorityTemplate}
                      sortable
                      filter
                      style={{ minWidth: "110px" }}
                    />
                    <Column
                      field="status"
                      header="Status"
                      body={statusTemplate}
                      sortable
                      filter
                      style={{ minWidth: "120px" }}
                    />
                    <Column
                      field="dueDate"
                      header="Due Date"
                      body={dueDateTemplate}
                      sortable
                      style={{ minWidth: "120px" }}
                    />
                    <Column
                      field="progress"
                      header="Progress"
                      body={progressTemplate}
                      sortable
                      style={{ minWidth: "140px" }}
                    />
                    <Column
                      body={actionTemplate}
                      header="Actions"
                      exportable={false}
                    />
                  </DataTable>
                  <ViewTask
                    show={show}
                    handleClose={handleClose}
                    taskData={taskData}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default CreatedTask;
