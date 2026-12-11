import React from 'react'

function SettingCanvas() {
    return (
        <>
            <button className="btn btn-danger p-3 rounded-circle d-flex align-items-center justify-content-center customizer-btn"
                type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasExample" aria-controls="offcanvasExample">
                <i className="icon ti ti-settings fs-7"></i>
            </button>
            <div className="offcanvas customizer offcanvas-end" tabIndex="-1" id="offcanvasExample"
                aria-labelledby="offcanvasExampleLabel">
                <div className="d-flex align-items-center justify-content-between p-3 border-bottom">
                    <h4 className="offcanvas-title fw-semibold" id="offcanvasExampleLabel">
                        Settings
                    </h4>
                    <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
                </div>
                <div className="offcanvas-body" data-simplebar style={{ height: 'calc(100vh - 80px)' }}>

                </div>
            </div>
        </>
    )
}

export default SettingCanvas