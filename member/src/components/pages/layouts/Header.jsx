import React, { useContext } from "react";
import { AuthContext } from "../../../services/Auth";
import { Link } from "react-router-dom";
import logo from "../../../assets/images/logos/logo.png";

function Header({ onSidebarToggle }) {
  const { logout, staff } = useContext(AuthContext);

  const handleSidebarToggle = (e) => {
    e.preventDefault();
    if (onSidebarToggle) {
      onSidebarToggle();
    }
  };

  return (
    <>
      <header className="topbar">
        <div className="with-vertical">
          <nav className="navbar navbar-expand-lg p-0">
            <ul className="navbar-nav">
              <li className="nav-item nav-icon-hover-bg rounded-circle d-flex">
                <a
                  className="nav-link sidebartoggler"
                  id="headerCollapse"
                  href="javascript:void(0)"
                  onClick={handleSidebarToggle}
                >
                  <iconify-icon
                    icon="solar:hamburger-menu-line-duotone"
                    className="fs-6"
                  ></iconify-icon>
                </a>
              </li>
            </ul>

            <div className="d-block d-lg-none py-9 py-xl-0">
              <img
                src={logo}
                alt="Lifeleads Logo"
                style={{ maxHeight: "40px", width: "auto" }}
              />
            </div>
            <a
              className="navbar-toggler p-0 border-0 nav-icon-hover-bg rounded-circle"
              href="javascript:void(0)"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNav"
              aria-controls="navbarNav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <iconify-icon
                icon="solar:menu-dots-bold-duotone"
                className="fs-6"
              ></iconify-icon>
            </a>
            <div
              className="collapse navbar-collapse justify-content-end"
              id="navbarNav"
            >
              <div className="d-flex align-items-center justify-content-between">
                <ul className="navbar-nav flex-row mx-auto ms-lg-auto align-items-center justify-content-center">
                  <li className="nav-item dropdown nav-icon-hover-bg rounded-circle">
                    <a
                      className="nav-link position-relative"
                      href="javascript:void(0)"
                      id="drop2"
                      aria-expanded="false"
                    >
                      <iconify-icon
                        icon="solar:bell-bing-line-duotone"
                        className="fs-6"
                      ></iconify-icon>
                    </a>
                    {/* <div
                      className="dropdown-menu content-dd dropdown-menu-end dropdown-menu-animate-up"
                      aria-labelledby="drop2"
                    >
                      <div className="d-flex align-items-center justify-content-between py-3 px-7">
                        <h5 className="mb-0 fs-5 fw-semibold">Notifications</h5>
                        <span className="badge text-bg-primary rounded-4 px-3 py-1 lh-sm">
                          5 new
                        </span>
                      </div>
                      <div className="message-body" data-simplebar>
                        <a
                          href="javascript:void(0)"
                          className="py-6 px-7 d-flex align-items-center dropdown-item gap-3"
                        >
                          <span className="flex-shrink-0 bg-danger-subtle rounded-circle round d-flex align-items-center justify-content-center fs-6 text-danger">
                            <iconify-icon icon="solar:widget-3-line-duotone"></iconify-icon>
                          </span>
                          <div className="w-75">
                            <div className="d-flex align-items-center justify-content-between">
                              <h6 className="mb-1 fw-semibold">Launch Admin</h6>
                              <span className="d-block fs-2">9:30 AM</span>
                            </div>
                            <span className="d-block text-truncate text-truncate fs-11">
                              Just see the my new admin!
                            </span>
                          </div>
                        </a>
                      </div>
                      <div className="py-6 px-7 mb-1">
                        <button className="btn btn-primary w-100">
                          See All Notifications
                        </button>
                      </div>
                    </div> */}
                  </li>

                  <li className="nav-item dropdown">
                    <a
                      className="nav-link"
                      href="javascript:void(0)"
                      id="drop1"
                      aria-expanded="false"
                    >
                      <div className="d-flex align-items-center gap-2 lh-base">
                        <img
                          src={staff.data.staff_small_image}
                          className="rounded-circle"
                          width="35"
                          height="35"
                          alt="matdash-img"
                        />
                        <iconify-icon
                          icon="solar:alt-arrow-down-bold"
                          className="fs-2"
                        ></iconify-icon>
                      </div>
                    </a>
                    <div
                      className="dropdown-menu profile-dropdown dropdown-menu-end dropdown-menu-animate-up"
                      aria-labelledby="drop1"
                    >
                      <div className="position-relative px-4 pt-3 pb-2">
                        <div className="d-flex align-items-center mb-3 pb-3 border-bottom gap-6">
                          <img
                            src={staff.data.staff_small_image}
                            className="rounded-circle"
                            width="56"
                            height="56"
                            alt="matdash-img"
                          />
                          <div>
                            {/* <h5 className="mb-0 fs-12">{user.data.name}</h5>
                            <p className="mb-0 text-dark">{user.data.email}</p> */}
                          </div>
                        </div>
                        <div className="message-body">
                          <Link
                            to="/staff/profile-details"
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            My Profile
                          </Link>

                          <Link
                            to="/staff/security"
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            Account Settings
                          </Link>
                          <a
                            onClick={() => logout()}
                            className="p-2 dropdown-item h6 rounded-1"
                          >
                            Sign Out
                          </a>
                        </div>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </nav>
          <div
            className="offcanvas offcanvas-start pt-0"
            data-bs-scroll="true"
            tabIndex="-1"
            id="mobilenavbar"
            aria-labelledby="offcanvasWithBothOptionsLabel"
          >
            <nav className="sidebar-nav scroll-sidebar">
              <div className="offcanvas-header justify-content-between">
                <Link
                  to="/staff/dashboard"
                  className="text-nowrap logo-img"
                >
                  <img
                    src={logo}
                    alt="Lifeleads Logo"
                    style={{ maxHeight: "40px", width: "auto" }}
                  />
                </Link>
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="offcanvas"
                  aria-label="Close"
                ></button>
              </div>
              <div
                className="offcanvas-body pt-0"
                data-simplebar
                style={{ height: "calc(100vh - 80px)" }}
              >
                <ul id="sidebarnav">
                  <li className="sidebar-item">
                    <a
                      className="sidebar-link has-arrow ms-0"
                      href="javascript:void(0)"
                      aria-expanded="false"
                    >
                      <span>
                        <iconify-icon
                          icon="solar:slider-vertical-line-duotone"
                          className="fs-7"
                        ></iconify-icon>
                      </span>
                      <span className="hide-menu">Apps</span>
                    </a>
                    <ul
                      aria-expanded="false"
                      className="collapse first-level my-3 ps-3"
                    >
                      <li className="sidebar-item py-2">
                        <a
                          href="https://bootstrapdemos.adminmart.com/matdash/dist/main/app-chat.html"
                          className="d-flex align-items-center"
                        >
                          <div className="bg-primary-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                            <iconify-icon
                              icon="solar:chat-line-bold-duotone"
                              className="fs-7 text-primary"
                            ></iconify-icon>
                          </div>
                          <div>
                            <h6 className="mb-0 bg-hover-primary">
                              Chat Application
                            </h6>
                            <span className="fs-11 d-block text-body-color">
                              New messages arrived
                            </span>
                          </div>
                        </a>
                      </li>
                      <li className="sidebar-item py-2">
                        <a
                          href="https://bootstrapdemos.adminmart.com/matdash/dist/main/app-invoice.html"
                          className="d-flex align-items-center"
                        >
                          <div className="bg-secondary-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                            <iconify-icon
                              icon="solar:bill-list-bold-duotone"
                              className="fs-7 text-secondary"
                            ></iconify-icon>
                          </div>
                          <div>
                            <h6 className="mb-0 bg-hover-primary">
                              Invoice App
                            </h6>
                            <span className="fs-11 d-block text-body-color">
                              Get latest invoice
                            </span>
                          </div>
                        </a>
                      </li>
                      <li className="sidebar-item py-2">
                        <a
                          href="https://bootstrapdemos.adminmart.com/matdash/dist/main/app-contact2.html"
                          className="d-flex align-items-center"
                        >
                          <div className="bg-warning-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                            <iconify-icon
                              icon="solar:phone-calling-rounded-bold-duotone"
                              className="fs-7 text-warning"
                            ></iconify-icon>
                          </div>
                          <div>
                            <h6 className="mb-0 bg-hover-primary">
                              Contact Application
                            </h6>
                            <span className="fs-11 d-block text-body-color">
                              2 Unsaved Contacts
                            </span>
                          </div>
                        </a>
                      </li>
                      <li className="sidebar-item py-2">
                        <a
                          href="https://bootstrapdemos.adminmart.com/matdash/dist/main/app-email.html"
                          className="d-flex align-items-center"
                        >
                          <div className="bg-danger-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                            <iconify-icon
                              icon="solar:letter-bold-duotone"
                              className="fs-7 text-danger"
                            ></iconify-icon>
                          </div>
                          <div>
                            <h6 className="mb-0 bg-hover-primary">Email App</h6>
                            <span className="fs-11 d-block text-body-color">
                              Get new emails
                            </span>
                          </div>
                        </a>
                      </li>
                      <li className="sidebar-item py-2">
                        <a
                          href="https://bootstrapdemos.adminmart.com/matdash/dist/main/page-user-profile.html"
                          className="d-flex align-items-center"
                        >
                          <div className="bg-success-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                            <iconify-icon
                              icon="solar:user-bold-duotone"
                              className="fs-7 text-success"
                            ></iconify-icon>
                          </div>
                          <div>
                            <h6 className="mb-0 bg-hover-primary">
                              User Profile
                            </h6>
                            <span className="fs-11 d-block text-body-color">
                              learn more information
                            </span>
                          </div>
                        </a>
                      </li>
                      <li className="sidebar-item py-2">
                        <a
                          href="https://bootstrapdemos.adminmart.com/matdash/dist/main/app-calendar.html"
                          className="d-flex align-items-center"
                        >
                          <div className="bg-primary-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                            <iconify-icon
                              icon="solar:calendar-minimalistic-bold-duotone"
                              className="fs-7 text-primary"
                            ></iconify-icon>
                          </div>
                          <div>
                            <h6 className="mb-0 bg-hover-primary">
                              Calendar App
                            </h6>
                            <span className="fs-11 d-block text-body-color">
                              Get dates
                            </span>
                          </div>
                        </a>
                      </li>
                      <li className="sidebar-item py-2">
                        <a
                          href="https://bootstrapdemos.adminmart.com/matdash/dist/main/app-contact.html"
                          className="d-flex align-items-center"
                        >
                          <div className="bg-secondary-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                            <iconify-icon
                              icon="solar:smartphone-2-bold-duotone"
                              className="fs-7 text-secondary"
                            ></iconify-icon>
                          </div>
                          <div>
                            <h6 className="mb-0 bg-hover-primary">
                              Contact List Table
                            </h6>
                            <span className="fs-11 d-block text-body-color">
                              Add new contact
                            </span>
                          </div>
                        </a>
                      </li>
                      <li className="sidebar-item py-2">
                        <a
                          href="https://bootstrapdemos.adminmart.com/matdash/dist/main/app-notes.html"
                          className="d-flex align-items-center"
                        >
                          <div className="bg-warning-subtle rounded round-48 me-3 d-flex align-items-center justify-content-center">
                            <iconify-icon
                              icon="solar:notes-bold-duotone"
                              className="fs-7 text-warning"
                            ></iconify-icon>
                          </div>
                          <div>
                            <h6 className="mb-0 bg-hover-primary">
                              Notes Application
                            </h6>
                            <span className="fs-11 d-block text-body-color">
                              To-do and Daily tasks
                            </span>
                          </div>
                        </a>
                      </li>
                    </ul>
                  </li>
                </ul>
              </div>
            </nav>
          </div>
        </div>
      </header>

      <aside className="left-sidebar with-horizontal">
        <nav
          id="sidebarnavh"
          className="sidebar-nav scroll-sidebar container-fluid"
        >
          <ul id="sidebarnav">
            <li className="nav-small-cap">
              <i className="ti ti-dots nav-small-cap-icon fs-4"></i>
              <span className="hide-menu">Home</span>
            </li>
            <li className="sidebar-item">
              <a
                className="sidebar-link has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span>
                  <iconify-icon
                    icon="solar:layers-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">Dashboard</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a href="index.html" className="sidebar-link">
                    <i className="ti ti-aperture"></i>
                    <span className="hide-menu">Dashboard 1</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/index2.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-shopping-cart"></i>
                    <span className="hide-menu">Dashboard 2</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/index3.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-atom"></i>
                    <span className="hide-menu">Dashboard 3</span>
                  </a>
                </li>
              </ul>
            </li>

            <li className="nav-small-cap">
              <i className="ti ti-dots nav-small-cap-icon fs-4"></i>
              <span className="hide-menu">Front Pages</span>
            </li>

            <li className="sidebar-item">
              <a
                className="sidebar-link has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span className="rounded-3">
                  <iconify-icon
                    icon="solar:home-angle-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">Front Pages</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a
                    className="sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-landingpage.html"
                    aria-expanded="false"
                  >
                    <span className="rounded-3">
                      <i className="ti ti-circle"></i>
                    </span>
                    <span className="hide-menu">Homepage</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-aboutpage.html"
                    aria-expanded="false"
                  >
                    <span className="rounded-3">
                      <i className="ti ti-circle"></i>
                    </span>
                    <span className="hide-menu">About Us</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-blogpage.html"
                    aria-expanded="false"
                  >
                    <span className="rounded-3">
                      <i className="ti ti-circle"></i>
                    </span>
                    <span className="hide-menu">Blog</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-blogdetailpage.html"
                    aria-expanded="false"
                  >
                    <span className="rounded-3">
                      <i className="ti ti-circle"></i>
                    </span>
                    <span className="hide-menu">Blog Details</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-contactpage.html"
                    aria-expanded="false"
                  >
                    <span className="rounded-3">
                      <i className="ti ti-circle"></i>
                    </span>
                    <span className="hide-menu">Contact Us</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-portfoliopage.html"
                    aria-expanded="false"
                  >
                    <span className="rounded-3">
                      <i className="ti ti-circle"></i>
                    </span>
                    <span className="hide-menu">Portfolio</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/frontend-pricingpage.html"
                    aria-expanded="false"
                  >
                    <span className="rounded-3">
                      <i className="ti ti-circle"></i>
                    </span>
                    <span className="hide-menu">Pricing</span>
                  </a>
                </li>
              </ul>
            </li>

            <li className="nav-small-cap">
              <i className="ti ti-dots nav-small-cap-icon fs-4"></i>
              <span className="hide-menu">Apps</span>
            </li>
            <li className="sidebar-item">
              <a
                className="sidebar-link two-column has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span>
                  <iconify-icon
                    icon="solar:widget-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">Apps</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-calendar.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-calendar"></i>
                    <span className="hide-menu">Calendar</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/apps-kanban.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-layout-kanban"></i>
                    <span className="hide-menu">Kanban</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-chat.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-message-dots"></i>
                    <span className="hide-menu">Chat</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-email.html"
                    aria-expanded="false"
                  >
                    <span>
                      <i className="ti ti-mail"></i>
                    </span>
                    <span className="hide-menu">Email</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-contact.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-phone"></i>
                    <span className="hide-menu">Contact Table</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-contact2.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-list-details"></i>
                    <span className="hide-menu">Contact List</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-notes.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-notes"></i>
                    <span className="hide-menu">Notes</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/app-invoice.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-file-text"></i>
                    <span className="hide-menu">Invoice</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/page-user-profile.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-user-circle"></i>
                    <span className="hide-menu">User Profile</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/blog-posts.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-article"></i>
                    <span className="hide-menu">Posts</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/blog-detail.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-details"></i>
                    <span className="hide-menu">Detail</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/eco-shop.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-shopping-cart"></i>
                    <span className="hide-menu">Shop</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/eco-shop-detail.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-basket"></i>
                    <span className="hide-menu">Shop Detail</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/eco-product-list.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-list-check"></i>
                    <span className="hide-menu">List</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/eco-checkout.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-brand-shopee"></i>
                    <span className="hide-menu">Checkout</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/eco-add-product.html"
                  >
                    <i className="ti ti-file-plus"></i>
                    <span className="hide-menu">Add Product</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    className="sidebar-link"
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/eco-edit-product.html"
                  >
                    <i className="ti ti-file-pencil"></i>
                    <span className="hide-menu">Edit Product</span>
                  </a>
                </li>
              </ul>
            </li>
            <li className="nav-small-cap">
              <i className="ti ti-dots nav-small-cap-icon fs-4"></i>
              <span className="hide-menu">PAGES</span>
            </li>
            <li className="sidebar-item">
              <a
                className="sidebar-link has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span>
                  <iconify-icon
                    icon="solar:notes-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">Pages</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/page-faq.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-help"></i>
                    <span className="hide-menu">FAQ</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/page-account-settings.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-user-circle"></i>
                    <span className="hide-menu">Account Setting</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/page-pricing.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-currency-dollar"></i>
                    <span className="hide-menu">Pricing</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/widgets-cards.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-cards"></i>
                    <span className="hide-menu">Card</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/widgets-banners.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-ad"></i>
                    <span className="hide-menu">Banner</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/widgets-charts.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-chart-bar"></i>
                    <span className="hide-menu">Charts</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/starter.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-file"></i>
                    <span className="hide-menu">Starter</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/landingpage/index.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-app-window"></i>
                    <span className="hide-menu">Landing Page</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/icon-tabler.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-mood-smile"></i>
                    <span className="hide-menu">Tabler Icon</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/icon-solar.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-mood-smile"></i>
                    <span className="hide-menu">Solar Icon</span>
                  </a>
                </li>
              </ul>
            </li>
            <li className="nav-small-cap">
              <i className="ti ti-dots nav-small-cap-icon fs-4"></i>
              <span className="hide-menu">UI</span>
            </li>
            <li className="sidebar-item mega-dropdown">
              <a
                className="sidebar-link has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span className="rounded-3">
                  <iconify-icon
                    icon="solar:archive-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">UI</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-accordian.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Accordian</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-badge.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Badge</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-buttons.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Buttons</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-dropdowns.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Dropdowns</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-modals.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Modals</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-tab.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Tab</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-tooltip-popover.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Tooltip & Popover</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-notification.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Notification</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-progressbar.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Progressbar</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-pagination.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Pagination</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-typography.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Typography</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-bootstrap-ui.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Bootstrap UI</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-breadcrumb.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Breadcrumb</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-offcanvas.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Offcanvas</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-lists.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Lists</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-grid.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Grid</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-carousel.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Carousel</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-scrollspy.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Scrollspy</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-spinner.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Spinner</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/ui-link.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Link</span>
                  </a>
                </li>
              </ul>
            </li>
            <li className="nav-small-cap">
              <i className="ti ti-dots nav-small-cap-icon fs-4"></i>
              <span className="hide-menu">Forms</span>
            </li>
            <li className="sidebar-item">
              <a
                className="sidebar-link two-column has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span className="rounded-3">
                  <iconify-icon
                    icon="solar:folder-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">Forms</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-inputs.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Forms Input</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-input-groups.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Input Groups</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-input-grid.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Input Grid</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-checkbox-radio.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Checkbox & Radios</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-bootstrap-switch.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Bootstrap Switch</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-select2.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Select2</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-basic.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Basic Form</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-vertical.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Form Vertical</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-horizontal.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Form Horizontal</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-actions.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Form Actions</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-row-separator.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Row Separator</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-bordered.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Form Bordered</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-detail.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Form Detail</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-wizard.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Form Wizard</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-editor-quill.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Quill Editor</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/form-editor-tinymce.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Tinymce Editor</span>
                  </a>
                </li>
              </ul>
            </li>
            <li className="nav-small-cap">
              <i className="ti ti-dots nav-small-cap-icon fs-4"></i>
              <span className="hide-menu">Tables</span>
            </li>
            <li className="sidebar-item">
              <a
                className="sidebar-link has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span className="rounded-3">
                  <iconify-icon
                    icon="solar:tuning-square-2-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">Tables</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/table-basic.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Basic Table</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/table-dark-basic.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Dark Table</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/table-sizing.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Sizing Table</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/table-layout-coloured.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Coloured Table</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/table-datatable-basic.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Basic Initialisation</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/table-datatable-api.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">API</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/table-datatable-advanced.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Advanced</span>
                  </a>
                </li>
              </ul>
            </li>
            <li className="nav-small-cap">
              <i className="ti ti-dots nav-small-cap-icon fs-4"></i>
              <span className="hide-menu">Charts</span>
            </li>
            <li className="sidebar-item">
              <a
                className="sidebar-link has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span className="rounded-3">
                  <iconify-icon
                    icon="solar:chart-square-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">Charts</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/chart-apex-line.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Line Chart</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/chart-apex-area.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Area Chart</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/chart-apex-bar.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Bar Chart</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/chart-apex-pie.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Pie Chart</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/chart-apex-radial.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Radial Chart</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="https://bootstrapdemos.adminmart.com/matdash/dist/default-sidebar/chart-apex-radar.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Radar Chart</span>
                  </a>
                </li>
              </ul>
            </li>

            <li className="sidebar-item">
              <a
                className="sidebar-link has-arrow"
                href="javascript:void(0)"
                aria-expanded="false"
              >
                <span className="rounded-3">
                  <iconify-icon
                    icon="solar:airbuds-case-minimalistic-line-duotone"
                    className="ti"
                  ></iconify-icon>
                </span>
                <span className="hide-menu">Multi DD</span>
              </a>
              <ul aria-expanded="false" className="collapse first-level">
                <li className="sidebar-item">
                  <a
                    href="https://adminmart.github.io/premium-documentation/bootstrap/matdash/index.html"
                    className="sidebar-link"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Documentation</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a href="javascript:void(0)" className="sidebar-link">
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Page 1</span>
                  </a>
                </li>
                <li className="sidebar-item">
                  <a
                    href="javascript:void(0)"
                    className="sidebar-link has-arrow"
                  >
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Page 2</span>
                  </a>
                  <ul aria-expanded="false" className="collapse second-level">
                    <li className="sidebar-item">
                      <a href="javascript:void(0)" className="sidebar-link">
                        <i className="ti ti-circle"></i>
                        <span className="hide-menu">Page 2.1</span>
                      </a>
                    </li>
                    <li className="sidebar-item">
                      <a href="javascript:void(0)" className="sidebar-link">
                        <i className="ti ti-circle"></i>
                        <span className="hide-menu">Page 2.2</span>
                      </a>
                    </li>
                    <li className="sidebar-item">
                      <a href="javascript:void(0)" className="sidebar-link">
                        <i className="ti ti-circle"></i>
                        <span className="hide-menu">Page 2.3</span>
                      </a>
                    </li>
                  </ul>
                </li>
                <li className="sidebar-item">
                  <a href="javascript:void(0)" className="sidebar-link">
                    <i className="ti ti-circle"></i>
                    <span className="hide-menu">Page 3</span>
                  </a>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
}
export default Header;
