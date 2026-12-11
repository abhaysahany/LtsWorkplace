import React from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";

const WorkingHoursDetails = () => {
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">
                    Total Working Hours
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
                        <Link to="/user/projects/project-details">
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            Project Details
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
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-7">
                    <h4 className="card-title">Theme Form</h4>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-12 ">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-7">
                    <h4 className="card-title">Theme Details</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default WorkingHoursDetails;
