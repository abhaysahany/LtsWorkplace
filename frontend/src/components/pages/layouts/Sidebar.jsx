import React, { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../../assets/images/logos/logo.png";

function Sidebar() {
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
            <Link to="/user/dashboard" className="text-nowrap logo-img">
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
                  className="sidebar-link"
                  to="/user/dashboard"
                  id="get-url"
                  aria-expanded="false"
                >
                  <iconify-icon
                    icon="solar:widget-add-line-duotone"
                    className=""
                  ></iconify-icon>
                  <span className="hide-menu">Project Dashboard</span>
                </Link>
              </li>
              <li className="sidebar-item">
                <Link
                  className="sidebar-link"
                  to="/user/payment-dashboard"
                  aria-expanded="false"
                >
                  <iconify-icon
                    icon="solar:chart-line-duotone"
                    className=""
                  ></iconify-icon>
                  <span className="hide-menu">Payment Dashboard</span>
                </Link>
              </li>
              <li className="sidebar-item">
                <Link
                  className="sidebar-link"
                  to="/user/staff-dashboard"
                  aria-expanded="false"
                >
                  <iconify-icon
                    icon="solar:screencast-2-line-duotone"
                    className=""
                  ></iconify-icon>
                  <span className="hide-menu">Staff Dashboard</span>
                </Link>
              </li>
              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["master"] || false}
                  onClick={() => toggleExpand("master")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:home-angle-line-duotone"></iconify-icon>
                  <span className="hide-menu">Create Masters</span>
                </a>
                <ul
                  aria-expanded={expandedItems["master"] || false}
                  className={`collapse first-level ${expandedItems["master"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/master/create-expense">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Create Expences</span>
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
                <span className="hide-menu">Business Reports</span>
              </li>

              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["reports"] || false}
                  onClick={() => toggleExpand("reports")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:chart-square-line-duotone"></iconify-icon>
                  <span className="hide-menu">Financial Reports</span>
                </a>
                <ul
                  aria-expanded={expandedItems["reports"] || false}
                  className={`collapse first-level ${expandedItems["reports"] ? "in" : ""
                    }`}
                >
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/reports/cashflow-statistics"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Cashflow Statistics</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/reports/income-expense-statement"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Income & Expenses (P&L)</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/reports/balance-sheet"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Balance Sheet</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/reports/project-profitability"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Project Profitability</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/reports/payroll-analytics"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Payroll Analytics</span>
                    </Link>
                  </li>
                </ul>
              </li>

              {/* <li className="sidebar-item">
                                <a className="sidebar-link has-arrow" href="#" aria-expanded="false">
                                    <iconify-icon icon="solar:home-angle-line-duotone"></iconify-icon>
                                    <span className="hide-menu">Front Pages</span>
                                </a>
                                <ul aria-expanded="false" className="collapse first-level">
                                    <li className="sidebar-item">
                                        <a className="sidebar-link"
                                            href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-landingpage.html">
                                            <span className="icon-small"></span>
                                            <span className="hide-menu">Homepage</span>
                                        </a>
                                    </li>
                                    <li className="sidebar-item">
                                        <a className="sidebar-link"
                                            href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-aboutpage.html">
                                            <span className="icon-small"></span>
                                            <span className="hide-menu">About Us</span>
                                        </a>
                                    </li>
                                    <li className="sidebar-item">
                                        <a className="sidebar-link"
                                            href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-blogpage.html">
                                            <span className="icon-small"></span>
                                            <span className="hide-menu">Blog</span>
                                        </a>
                                    </li>
                                    <li className="sidebar-item">
                                        <a className="sidebar-link"
                                            href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-blogdetailpage.html">
                                            <span className="icon-small"></span>
                                            <span className="hide-menu">Blog Details</span>
                                        </a>
                                    </li>
                                    <li className="sidebar-item">
                                        <a className="sidebar-link"
                                            href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-contactpage.html">
                                            <span className="icon-small"></span>
                                            <span className="hide-menu">Contact Us</span>
                                        </a>
                                    </li>
                                    <li className="sidebar-item">
                                        <a className="sidebar-link"
                                            href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-portfoliopage.html">
                                            <span className="icon-small"></span>
                                            <span className="hide-menu">Portfolio</span>
                                        </a>
                                    </li>
                                    <li className="sidebar-item">
                                        <a className="sidebar-link"
                                            href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-pricingpage.html">
                                            <span className="icon-small"></span>
                                            <span className="hide-menu">Pricing</span>
                                        </a>
                                    </li>
                                </ul>
                            </li> */}

              <li>
                <span className="sidebar-divider lg"></span>
              </li>
              <li className="nav-small-cap">
                <iconify-icon
                  icon="solar:menu-dots-linear"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Projects Section</span>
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
                  className={`collapse first-level ${expandedItems["projects_main"] ? "in" : ""
                    }`}
                >
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/user/projects/create-project"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Create Project</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/user/projects/project-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Project Details</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/user/projects/project-credentials"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Project Credentials</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/user/projects/themes"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Themes</span>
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
                  className={`collapse first-level ${expandedItems["addons_main"] ? "in" : ""
                    }`}
                >
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/user/projects/create-addon"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Create Addon</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/user/projects/addon-details"
                    >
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
                  className={`collapse first-level ${expandedItems["hostings_main"] ? "in" : ""
                    }`}
                >
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/hostings/hosting-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Hosting Details</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/hostings/domain-details"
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
                  icon="solar:menu-dots-linear"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Task Section</span>
              </li>
              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["task"] || false}
                  onClick={() => toggleExpand("task")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:bill-list-line-duotone"></iconify-icon>
                  <span className="hide-menu">Task Management</span>
                </a>
                <ul
                  aria-expanded={expandedItems["task"] || false}
                  className={`collapse first-level ${expandedItems["task"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/task/create-task">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Create Task</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/task/task-in-progress">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Task in Progress</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/task/completed-task">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Completed Task</span>
                    </Link>
                  </li>
                </ul>
              </li>

              {/* <li className="sidebar-item">
                                <a className="sidebar-link"
                                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-chat.html"><iconify-icon
                                        icon="solar:chat-round-line-line-duotone"></iconify-icon>
                                    <span className="hide-menu">Chat</span>
                                </a>
                            </li>
                            <li className="sidebar-item">
                                <a className="sidebar-link"
                                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-notes.html"><iconify-icon
                                        icon="solar:document-text-line-duotone"></iconify-icon>
                                    <span className="hide-menu">Notes</span>
                                </a>
                            </li>
                            <li className="sidebar-item">
                                <a className="sidebar-link"
                                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-contact.html"><iconify-icon
                                        icon="solar:iphone-line-duotone"></iconify-icon>
                                    <span className="hide-menu">Contact Table</span>
                                </a>
                            </li>
                            <li className="sidebar-item">
                                <a className="sidebar-link"
                                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-contact2.html"><iconify-icon
                                        icon="solar:phone-line-duotone"></iconify-icon>
                                    <span className="hide-menu">Contact List</span>
                                </a>
                            </li>
                            <li className="sidebar-item">
                                <a className="sidebar-link"
                                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-invoice.html"><iconify-icon
                                        icon="solar:bill-list-line-duotone"></iconify-icon>
                                    <span className="hide-menu">Invoice</span>
                                </a>
                            </li> */}

              <li>
                <span className="sidebar-divider lg"></span>
              </li>
              <li className="nav-small-cap">
                <iconify-icon
                  icon="solar:menu-dots-linear"
                  className="mini-icon"
                ></iconify-icon>
                <span className="hide-menu">Cashflow Section</span>
              </li>

              <li className="sidebar-item">
                <Link to="/banks/add-bank" className="sidebar-link">
                  <iconify-icon icon="solar:cardholder-line-duotone"></iconify-icon>
                  <span className="hide-menu">Banks & Cash</span>
                </Link>
              </li>

              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["receive"] || false}
                  onClick={() => toggleExpand("receive")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:waterdrops-line-duotone"></iconify-icon>
                  <span className="hide-menu">Payments</span>
                </a>
                <ul
                  aria-expanded={expandedItems["receive"] || false}
                  className={`collapse first-level ${expandedItems["receive"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/payment/project-dues">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Projects Dues</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/payment/addon-dues">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Addon Due</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/payment/receive-payment-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Payment Details</span>
                    </Link>
                  </li>
                </ul>
              </li>
              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["make_payment"] || false}
                  onClick={() => toggleExpand("make_payment")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:accessibility-line-duotone"></iconify-icon>
                  <span className="hide-menu">Payouts</span>
                </a>
                <ul
                  aria-expanded={expandedItems["make_payment"] || false}
                  className={`collapse first-level ${expandedItems["make_payment"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/payment/pay-salary">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Pay Salary</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/payment/pay-expences">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Pay Expenses</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/payment/made-payout-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Payout Details</span>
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
                <span className="hide-menu">Staff Section</span>
              </li>
              <li className="sidebar-item">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["staff"] || false}
                  onClick={() => toggleExpand("staff")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:cardholder-line-duotone"></iconify-icon>
                  <span className="hide-menu">Staff</span>
                </a>
                <ul
                  aria-expanded={expandedItems["staff"] || false}
                  className={`collapse first-level ${expandedItems["staff"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/create-staff">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Create Staff</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/staff-details">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Staff Details</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/permissions">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Staff Permissions</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/staff-kycs">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Staff KYCS</span>
                    </Link>
                  </li>
                </ul>
              </li>
              <li className="sidebar-item">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["staffSalary"] || false}
                  onClick={() => toggleExpand("staffSalary")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:mask-happly-line-duotone"></iconify-icon>
                  <span className="hide-menu">Staff Salary</span>
                </a>
                <ul
                  aria-expanded={expandedItems["staffSalary"] || false}
                  className={`collapse first-level ${expandedItems["staffSalary"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/add-salary">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Add Salary Data</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/current-dues">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Current Dues</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/staff/salary-payment-details"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">Salary Details</span>
                    </Link>
                  </li>
                </ul>
              </li>
              <li className="sidebar-item">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["staffLeaves"] || false}
                  onClick={() => toggleExpand("staffLeaves")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:mask-happly-line-duotone"></iconify-icon>
                  <span className="hide-menu">Staff Leaves</span>
                </a>
                <ul
                  aria-expanded={expandedItems["staffLeaves"] || false}
                  className={`collapse first-level ${expandedItems["staffLeaves"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link
                      className="sidebar-link"
                      to="/staff/new-leave-request"
                    >
                      <span className="icon-small"></span>
                      <span className="hide-menu">New Leave Request</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/leaves-request">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Leaves History</span>
                    </Link>
                  </li>
                </ul>
              </li>
              <li className="sidebar-item ">
                <a
                  className="sidebar-link has-arrow"
                  aria-expanded={expandedItems["logins"] || false}
                  onClick={() => toggleExpand("logins")}
                  style={{ cursor: "pointer" }}
                >
                  <iconify-icon icon="solar:waterdrops-line-duotone"></iconify-icon>
                  <span className="hide-menu">Logins</span>
                </a>
                <ul
                  aria-expanded={expandedItems["logins"] || false}
                  className={`collapse first-level ${expandedItems["logins"] ? "in" : ""}`}
                >
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/login-details">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Login Details</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/attendance">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Attendence</span>
                    </Link>
                  </li>
                  <li className="sidebar-item">
                    <Link className="sidebar-link" to="/staff/hours-attended">
                      <span className="icon-small"></span>
                      <span className="hide-menu">Hours Attended</span>
                    </Link>
                  </li>
                </ul>
              </li>
              <li className="mb-5">
                <span className="sidebar-divider lg mb-5"></span>
              </li>
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
