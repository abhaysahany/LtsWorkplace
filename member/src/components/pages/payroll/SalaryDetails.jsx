import React, { useContext, useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { AuthContext } from "../../../services/Auth";
import { loadStaffSalaries } from "../../../services/AuthServices";
import toast from "react-hot-toast";
const SalaryDetails = () => {
  const { staff } = useContext(AuthContext);
  const [salaries, setSalaries] = useState();
  const [loading, setLoading] = useState();

  const loadSalaryDetails = async () => {
    setLoading(true);
    try {
      const response = await loadStaffSalaries(staff.data.id);
      console.log(response.data.data);
      setLoading(false);
      if (response.data.status == 200) {
        setSalaries(response.data.data);
      } else {
        setSalaries([]);
      }
    } catch (error) {
      setLoading(false);
      setSalaries([]);
      console.log(error.message);
      //toast.error("Failed to load salary");
    }
  };

  useEffect(() => {
    loadSalaryDetails();
  }, []);
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">Salary Details</h4>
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
                        <Link to="/payroll/payment-details">
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            Payout Details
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
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-gradient border-0 py-4 px-4">
                  Salary Details
                </div>
                <div className="card-body p-4">
                  {!loading && (!salaries || salaries.length === 0) && (
                    <div className="text-center py-5">
                      <p className="text-muted fs-5">
                        No salary records found.
                      </p>
                    </div>
                  )}
                  {salaries && salaries.length > 0 && (
                    <DataTable
                      value={salaries}
                      showGridlines
                      loading={loading}
                      paginator
                      rows={10}
                      dataKey="id"
                      filterDisplay="row"
                      stripedRows
                      tableStyle={{
                        minWidth: "50rem",
                      }}
                    >
                      <Column
                        header="S.No"
                        body={(rowData, { rowIndex }) => rowIndex + 1}
                      ></Column>
                      <Column
                        field="name"
                        header="Name"
                        body={(rowData) => <span>{rowData.staff.name}</span>}
                        filter
                        filterPlaceholder="Search by name"
                        filterField="staff.name"
                      ></Column>

                      <Column
                        field="month"
                        header="Month"
                        body={(rowData) => <span>{rowData.month}</span>}
                        filter
                        filterPlaceholder="Search by name"
                        filterField="staff.name"
                      ></Column>
                      <Column
                        field="year"
                        header="Year"
                        body={(rowData) => <span>{rowData.year}</span>}
                      ></Column>
                      <Column
                        field="total_hours_month"
                        header="Hours Attended"
                        body={(rowData) => rowData.total_hours_month}
                      ></Column>
                      <Column
                        field="hourly_rate_base"
                        header="Rate/Hour"
                        body={(rowData) => rowData.hourly_rate_base}
                      ></Column>
                      <Column
                        field="overtime_hours"
                        header="Overtime Attended"
                        body={(rowData) => rowData.overtime_hours}
                      ></Column>
                      <Column
                        field="overtime_hourly_rate"
                        header="Rate/Hour"
                        body={(rowData) => rowData.overtime_hourly_rate}
                      ></Column>
                      <Column
                        field="base_salary"
                        header="Base Salary"
                        body={(rowData) => <span>{rowData.base_salary}</span>}
                      ></Column>
                      <Column
                        field="overtime_salary"
                        header="Overtime Salary"
                        body={(rowData) => (
                          <span>{rowData.overtime_salary}</span>
                        )}
                      ></Column>

                      <Column
                        field="deductions"
                        header="Deduction"
                        body={(rowData) => <span>{rowData.deductions}</span>}
                      ></Column>
                      <Column
                        field="bonuses"
                        header="Bonuses"
                        body={(rowData) => <span>{rowData.bonuses}</span>}
                      ></Column>
                      <Column
                        field="net_salary"
                        header="Total Salary"
                        body={(rowData) => <span>{rowData.net_salary}</span>}
                      ></Column>
                      <Column
                        field="notes"
                        header="Notes"
                        body={(rowData) => <span>₹ {rowData.notes}</span>}
                      ></Column>
                      <Column
                        header="Action"
                        body={(rowData) => (
                          <span className="badge bg-success text-white">
                            {rowData.status}
                          </span>
                        )}
                      ></Column>
                    </DataTable>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default SalaryDetails;
