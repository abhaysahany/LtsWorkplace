import React, { useState } from 'react'
import Header from './Header'
import Sidebar from './Sidebar'

function MainLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    return (
        <>

            <div id="main-wrapper" className={sidebarOpen ? 'show-sidebar' : ''}>
                <Sidebar />
                <div className="page-wrapper">
                    <Header onSidebarToggle={handleSidebarToggle} />
                    {children}
                </div>
                <div className="modal fade" id="exampleModal" tabIndex="-1" aria-hidden="true">
                    <div className="modal-dialog modal-dialog-scrollable modal-lg modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header border-bottom">
                                <input type="search" className="form-control" placeholder="Search here" id="search" />
                                <a href="javascript:void(0)" data-bs-dismiss="modal" className="lh-1">
                                    <i className="ti ti-x fs-5 ms-3"></i>
                                </a>
                            </div>
                            <div className="modal-body message-body" data-simplebar="">
                                <h5 className="mb-0 fs-5 p-1">Quick Page Links</h5>
                                <ul className="list mb-0 py-2">
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Analytics</span>
                                            <span className="fs-2 d-block text-body-secondary">/dashboards/dashboard1</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">eCommerce</span>
                                            <span className="fs-2 d-block text-body-secondary">/dashboards/dashboard2</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">CRM</span>
                                            <span className="fs-2 d-block text-body-secondary">/dashboards/dashboard3</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Contacts</span>
                                            <span className="fs-2 d-block text-body-secondary">/apps/contacts</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Posts</span>
                                            <span className="fs-2 d-block text-body-secondary">/apps/blog/posts</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Detail</span>
                                            <span
                                                className="fs-2 d-block text-body-secondary">/apps/blog/detail/streaming-video-way-before-it-was-cool-go-dark-tomorrow</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Shop</span>
                                            <span className="fs-2 d-block text-body-secondary">/apps/ecommerce/shop</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Modern</span>
                                            <span className="fs-2 d-block text-body-secondary">/dashboards/dashboard1</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Dashboard</span>
                                            <span className="fs-2 d-block text-body-secondary">/dashboards/dashboard2</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Contacts</span>
                                            <span className="fs-2 d-block text-body-secondary">/apps/contacts</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Posts</span>
                                            <span className="fs-2 d-block text-body-secondary">/apps/blog/posts</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Detail</span>
                                            <span
                                                className="fs-2 d-block text-body-secondary">/apps/blog/detail/streaming-video-way-before-it-was-cool-go-dark-tomorrow</span>
                                        </a>
                                    </li>
                                    <li className="p-1 mb-1 bg-hover-light-black rounded px-2">
                                        <a href="javascript:void(0)">
                                            <span className="text-dark fw-semibold d-block">Shop</span>
                                            <span className="fs-2 d-block text-body-secondary">/apps/ecommerce/shop</span>
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div >
            {sidebarOpen && <div className="dark-transparent sidebartoggler" onClick={handleSidebarToggle}></div>}

        </>
    )
}

export default MainLayout