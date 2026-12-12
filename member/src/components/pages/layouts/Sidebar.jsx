import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../../services/Auth";
import logo from "../../../assets/images/logos/logo.png";

function Sidebar() {
  const { logout } = useContext(AuthContext);
  const [expandedItems, setExpandedItems] = useState({});

  const toggleExpand = (itemName) => {
    setExpandedItems((prev) => ({
      ...prev,
      [itemName]: !prev[itemName],
    }));
  };

  return (
    <>
      <aside className="left-sidebar with-vertical">
        <div>
          <div className="brand-logo d-flex align-items-center">
            <Link to="/staff/dashboard" className="text-nowrap logo-img">
              <img
                src={logo}
                alt="Lifeleads Logo"
                style={{ maxHeight: "40px", width: "auto" }}
              />
            </Link>
          </div>

          <nav className="sidebar-nav scroll-sidebar" data-simplebar>
            <ul className="sidebar-menu" id="sidebarnav">
              <li className="nav-small-cap">
                <iconify-icon
                  icon="solar:menu-dots-linear"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Dashboards</span>
              </li>

              <li className="sidebar-item">
                <Link
                  to="/staff/dashboard"
                  className="sidebar-link"
                  aria-expanded="false"
                >
                  <iconify-icon
                    icon="solar:screencast-2-line-duotone"
                    className=""
                  ></iconify-icon>
                  <span className="hide-menu">Dashboard</span>
                </Link>
              </li>

              <li>
                <span className="sidebar-divider lg"></span>
              </li>
              <li className="nav-small-cap">
                <iconify-icon
                  icon="solar:menu-dots-linear"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Profile Section</span>
              </li>

              <li className="sidebar-item">
                <Link
                  className="sidebar-link"
                  to="/staff/profile-details"
                  aria-expanded="false"
                >
                  <iconify-icon icon="solar:shield-user-line-duotone"></iconify-icon>
                  <span className="hide-menu">Profile Details</span>
                </Link>
              </li>

              <li className="sidebar-item">
                <Link className="sidebar-link" to="/staff/security">
                  <iconify-icon icon="solar:airbuds-case-minimalistic-line-duotone"></iconify-icon>
                  <span className="hide-menu">Security</span>
                </Link>
              </li>

              <li className="sidebar-item">
                <Link className="sidebar-link" to="/target/my-targets">
                  <iconify-icon icon="solar:airbuds-case-minimalistic-line-duotone"></iconify-icon>
                  <span className="hide-menu">My Targets</span>
                </Link>
              </li>

              <li>
                <span className="sidebar-divider lg"></span>
              </li>
              <li className="nav-small-cap">
                <iconify-icon
                  icon="solar:menu-dots-linear"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Marketing</span>
              </li>

              <li className="sidebar-item">
                <Link className="sidebar-link" to="/members/all-members">
                  <iconify-icon icon="solar:users-group-rounded-line-duotone"></iconify-icon>
                  <span className="hide-menu">All Members</span>
                </Link>
              </li>

              <li className="sidebar-item">
                <Link className="sidebar-link" to="/members/my-list">
                  <iconify-icon icon="solar:checklist-minimalistic-line-duotone"></iconify-icon>
                  <span className="hide-menu">My List</span>
                </Link>
              </li>

              <li>
                <span className="sidebar-divider lg"></span>
              </li>
              <li className="nav-small-cap">
                <iconify-icon
                  icon="solar:menu-dots-linear"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Attendence Section</span>
              </li>

              <li className="sidebar-item">
                <Link
                  to="/attendence/todays-attendence"
                  className="sidebar-link"
                >
                  <iconify-icon icon="solar:cardholder-line-duotone"></iconify-icon>
                  <span className="hide-menu">Today's Attendence</span>
                </Link>
              </li>
              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["attendence"] || false}
                  onClick={() => toggleExpand("attendence")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:waterdrops-line-duotone"></iconify-icon>
                  <span className="hide-menu">Attendence History</span>
                </a>
                <ul
                  aria-expanded={expandedItems["attendence"] || false}
                  className={`collapse first-level ${expandedItems["attendence"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/attendence/monthly-attendence"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Monthly Attendence</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/attendence/attendence-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Attendence Details</span>
                    </Link>
                  </li>
                </ul>
              </li>

              <li>
                <span className="sidebar-divider lg"></span>
              </li>
              <li className="nav-small-cap">
                <iconify-icon
                  icon="solar:menu-dots-linear"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Work Section</span>
              </li>

              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["leave"] || false}
                  onClick={() => toggleExpand("leave")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:home-angle-line-duotone"></iconify-icon>
                  <span className="hide-menu">Leave Management</span>
                </a>
                <ul
                  aria-expanded={expandedItems["leave"] || false}
                  className={`collapse first-level ${expandedItems["leave"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/leaves/apply-leaves">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Apply Leave</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/leaves/leaves-requests">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Leave Requests</span>
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["task"] || false}
                  onClick={() => toggleExpand("task")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:accessibility-line-duotone"></iconify-icon>
                  <span className="hide-menu">Tasks Management</span>
                </a>
                <ul
                  aria-expanded={expandedItems["task"] || false}
                  className={`collapse first-level ${expandedItems["task"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/tasks/new-tasks">
                      <span className="icon-small"></span>
                      <span className="hide-menu">New Task</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/tasks/task-history">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Task History</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/tasks/created-task">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Created Task </span>
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["projects_main"] || false}
                  onClick={() => toggleExpand("projects_main")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:folder-with-files-line-duotone"></iconify-icon>
                  <span className="hide-menu">Projects</span>
                </a>
                <ul
                  aria-expanded={expandedItems["projects_main"] || false}
                  className={`collapse first-level ${
                    expandedItems["projects_main"] ? "in" : ""
                  }`}
                >
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/project/create-project"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Create Project</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/project/projects-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Project Details</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/project/projects-credentials"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Project Credentials</span>
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["addons_main"] || false}
                  onClick={() => toggleExpand("addons_main")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:widget-add-line-duotone"></iconify-icon>
                  <span className="hide-menu">Addons</span>
                </a>
                <ul
                  aria-expanded={expandedItems["addons_main"] || false}
                  className={`collapse first-level ${
                    expandedItems["addons_main"] ? "in" : ""
                  }`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/project/addon-details">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Addon Details</span>
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["hostings_main"] || false}
                  onClick={() => toggleExpand("hostings_main")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:server-square-line-duotone"></iconify-icon>
                  <span className="hide-menu">Hosting and Domains</span>
                </a>
                <ul
                  aria-expanded={expandedItems["hostings_main"] || false}
                  className={`collapse first-level ${
                    expandedItems["hostings_main"] ? "in" : ""
                  }`}
                >
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/project/hosting-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Hosting Details</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/project/domain-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Domain Details</span>
                    </Link>
                  </li>
                </ul>
              </li>

              <li>
                <span className="sidebar-divider lg"></span>
              </li>
              <li className="nav-small-cap">
                <iconify-icon
                  icon="solar:cardholder-line-duotone"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Payroll Section</span>
              </li>

              <li className="sidebar-item">
                <Link to="/payroll/salary-details" className="sidebar-link">
                  <iconify-icon icon="solar:cardholder-line-duotone"></iconify-icon>
                  <span className="hide-menu">Salary Details</span>
                </Link>
              </li>
              <li className="sidebar-item">
                <Link to="/payroll/payment-details" className="sidebar-link">
                  <iconify-icon icon="solar:bill-list-line-duotone"></iconify-icon>
                  <span className="hide-menu">Payment Details</span>
                </Link>
              </li>

              <li className="">
                <span className="sidebar-divider lg "></span>
              </li>
              <li className="sidebar-item mb-5">
                <a
                  onClick={() => {
                    logout();
                  }}
                  className="sidebar-link"
                >
                  <iconify-icon icon="solar:login-3-line-duotone"></iconify-icon>
                  <span className="hide-menu">Logout</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
