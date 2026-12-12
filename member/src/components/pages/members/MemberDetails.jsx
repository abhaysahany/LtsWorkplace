import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaUserPlus,
  FaCheckCircle,
  FaPhoneAlt,
  FaEnvelope,
  FaBuilding,
  FaMapMarkerAlt,
  FaGlobe,
  FaCity,
  FaFlag,
  FaIdBadge,
  FaUsers,
  FaCopy,
} from "react-icons/fa";
import toast from "react-hot-toast";
import {
  getMemberDetails,
  addMemberToMe,
} from "../../../services/AuthServices";

const isEmpty = (v) => v === null || v === undefined || String(v).trim() === "";

const getInitials = (name) => {
  if (isEmpty(name)) return "M";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const cleanPhone = (phone) => String(phone || "").replace(/[^\d+]/g, "");

const MemberDetails = () => {
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addedCount, setAddedCount] = useState(0);
  const [isAdded, setIsAdded] = useState(false);
  const [addedByOthers, setAddedByOthers] = useState([]);
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    try {
      setAdding(true);
      const res = await addMemberToMe(id);
      setAddedCount(res.data?.added_count || 0);
      setIsAdded(true);
      toast.success(res.data?.message || "Member added successfully");
    } catch (error) {
      if (error.response?.status === 409) {
        setIsAdded(true);
        setAddedCount(error.response.data?.added_count || 0);
        toast.error("You have already added this member");
      } else {
        toast.error(error.response?.data?.message || "Failed to add member");
      }
    } finally {
      setAdding(false);
    }
  };

  const handleCopy = (label, value) => {
    if (isEmpty(value)) return;
    navigator.clipboard.writeText(String(value));
    toast.success(`${label} copied`);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getMemberDetails(id);
        setMember(res.data?.data || null);
        setAddedCount(res.data?.added_count || 0);
        setIsAdded(Boolean(res.data?.is_added));
        setAddedByOthers(res.data?.added_by_others || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load member");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const companyName = member?.Company_name ?? member?.company_name;

  const InfoRow = ({ icon, iconBg, label, value, copyable, href }) => (
    <div className="d-flex align-items-start justify-content-between gap-3 py-3 border-bottom">
      <div className="d-flex align-items-start gap-3">
        <div
          className={`rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 ${iconBg}`}
          style={{ width: 40, height: 40 }}
        >
          {icon}
        </div>
        <div>
          <div className="text-muted small mb-1">{label}</div>
          {isEmpty(value) ? (
            <span className="text-muted fst-italic">Not provided</span>
          ) : href ? (
            <a
              href={href}
              className="fw-semibold text-dark text-decoration-none text-break"
            >
              {value}
            </a>
          ) : (
            <div className="fw-semibold text-dark text-break">{value}</div>
          )}
        </div>
      </div>
      {copyable && !isEmpty(value) && (
        <button
          type="button"
          className="btn btn-sm btn-light text-muted border-0 flex-shrink-0"
          onClick={() => handleCopy(label, value)}
          title={`Copy ${label}`}
        >
          <FaCopy />
        </button>
      )}
    </div>
  );

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Top Breadcrumb Bar */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div>
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb mb-0 small">
                  <li className="breadcrumb-item text-muted">Marketing</li>
                  <li className="breadcrumb-item">
                    <Link
                      to="/members/all-members"
                      className="text-decoration-none"
                    >
                      All Members
                    </Link>
                  </li>
                  <li className="breadcrumb-item active" aria-current="page">
                    Member #{id}
                  </li>
                </ol>
              </nav>
            </div>
            <Link
              to="/members/all-members"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2 rounded-pill px-3"
            >
              <FaArrowLeft /> Back to All Members
            </Link>
          </div>

          {loading ? (
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body py-5 text-center">
                <div
                  className="spinner-border text-primary mb-3"
                  role="status"
                />
                <p className="text-muted mb-0">Loading member profile...</p>
              </div>
            </div>
          ) : !member ? (
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body py-5 text-center">
                <h5 className="fw-bold text-danger mb-2">Member Not Found</h5>
                <p className="text-muted mb-3">
                  No record exists for Member ID #{id}.
                </p>
                <Link
                  to="/members/all-members"
                  className="btn btn-primary rounded-pill px-4"
                >
                  Return to All Members
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Hero Profile Header Card */}
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                <div
                  style={{
                    height: 110,
                    background:
                      "linear-gradient(135deg, #4f46e5 0%, #6366f1 55%, #06b6d4 100%)",
                  }}
                />
                <div className="card-body px-4 pb-4 pt-0">
                  <div className="d-flex flex-wrap align-items-end justify-content-between gap-3">
                    {/* Avatar + Identity */}
                    <div className="d-flex flex-wrap align-items-end gap-3">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow"
                        style={{
                          width: 88,
                          height: 88,
                          marginTop: -44,
                          fontSize: 30,
                          background:
                            "linear-gradient(135deg, #4338ca 0%, #7c3aed 100%)",
                          border: "4px solid #fff",
                        }}
                      >
                        {getInitials(member.name)}
                      </div>
                      <div className="pt-2">
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          <h4 className="fw-bold text-dark mb-0">
                            {isEmpty(member.name) ? "Unnamed Member" : member.name}
                          </h4>
                          <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1">
                            ID #{member.id}
                          </span>
                        </div>
                        <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
                          {!isEmpty(companyName) && (
                            <span className="d-inline-flex align-items-center gap-1">
                              <FaBuilding className="text-primary" />
                              {companyName}
                            </span>
                          )}
                          {!isEmpty(member.country) && (
                            <span className="d-inline-flex align-items-center gap-1">
                              <FaGlobe className="text-info" />
                              {[member.city, member.state, member.country]
                                .filter((x) => !isEmpty(x))
                                .join(", ")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Action Buttons */}
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <span className="badge bg-light text-dark border px-3 py-2 rounded-pill d-inline-flex align-items-center gap-2 fs-2">
                        <FaUsers className="text-primary" />
                        Added by: <strong>{addedCount}</strong>
                      </span>

                      {isAdded ? (
                        <button
                          type="button"
                          className="btn btn-success rounded-pill px-4 d-inline-flex align-items-center gap-2 shadow-sm"
                          disabled
                        >
                          <FaCheckCircle /> Added to My List
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary rounded-pill px-4 d-inline-flex align-items-center gap-2 shadow-sm"
                          onClick={handleAdd}
                          disabled={adding}
                        >
                          <FaUserPlus />
                          {adding ? "Adding..." : "Add Member"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Structured Details Grid */}
              <div className="row g-4">
                {/* Contact & Company Card */}
                <div className="col-12 col-lg-6">
                  <div className="card border-0 shadow-sm rounded-4 h-100">
                    <div className="card-header bg-transparent border-bottom py-3 px-4">
                      <h6 className="mb-0 fw-bold text-dark">
                        Contact &amp; Company Information
                      </h6>
                    </div>
                    <div className="card-body px-4 py-2">
                      <InfoRow
                        icon={<FaPhoneAlt />}
                        iconBg="bg-primary-subtle text-primary"
                        label="Mobile Number"
                        value={member.mobile}
                        href={
                          !isEmpty(member.mobile)
                            ? `tel:${cleanPhone(member.mobile)}`
                            : null
                        }
                        copyable
                      />
                      <InfoRow
                        icon={<FaEnvelope />}
                        iconBg="bg-info-subtle text-info"
                        label="Email Address"
                        value={member.email}
                        href={
                          !isEmpty(member.email)
                            ? `mailto:${member.email}`
                            : null
                        }
                        copyable
                      />
                      <InfoRow
                        icon={<FaBuilding />}
                        iconBg="bg-warning-subtle text-warning"
                        label="Company Name"
                        value={companyName}
                        copyable
                      />
                      <div className="d-flex align-items-start gap-3 py-3">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 bg-secondary-subtle text-secondary"
                          style={{ width: 40, height: 40 }}
                        >
                          <FaIdBadge />
                        </div>
                        <div>
                          <div className="text-muted small mb-1">Member ID</div>
                          <div className="fw-semibold text-dark">
                            #{member.id}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location & Address Card */}
                <div className="col-12 col-lg-6">
                  <div className="card border-0 shadow-sm rounded-4 h-100">
                    <div className="card-header bg-transparent border-bottom py-3 px-4">
                      <h6 className="mb-0 fw-bold text-dark">
                        Location &amp; Address
                      </h6>
                    </div>
                    <div className="card-body px-4 py-2">
                      <InfoRow
                        icon={<FaMapMarkerAlt />}
                        iconBg="bg-danger-subtle text-danger"
                        label="Full Address"
                        value={member.address}
                      />
                      <InfoRow
                        icon={<FaCity />}
                        iconBg="bg-success-subtle text-success"
                        label="City"
                        value={member.city}
                      />
                      <InfoRow
                        icon={<FaFlag />}
                        iconBg="bg-primary-subtle text-primary"
                        label="State"
                        value={member.state}
                      />
                      <div className="d-flex align-items-start gap-3 py-3">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 bg-info-subtle text-info"
                          style={{ width: 40, height: 40 }}
                        >
                          <FaGlobe />
                        </div>
                        <div>
                          <div className="text-muted small mb-1">Country</div>
                          {isEmpty(member.country) ? (
                            <span className="text-muted fst-italic">
                              Not provided
                            </span>
                          ) : (
                            <div className="fw-semibold text-dark">
                              {member.country}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Also Added By Other Team Members Card */}
                <div className="col-12">
                  <div className="card border-0 shadow-sm rounded-4">
                    <div className="card-header bg-transparent border-bottom py-3 px-4 d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center gap-2">
                        <FaUsers className="text-primary" />
                        <h6 className="mb-0 fw-bold text-dark">
                          Also Added By Other Users
                        </h6>
                      </div>
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1">
                        {addedByOthers.length} {addedByOthers.length === 1 ? "User" : "Users"}
                      </span>
                    </div>
                    <div className="card-body p-4">
                      {addedByOthers.length === 0 ? (
                        <p className="text-muted mb-0 fst-italic">
                          No other user has added this member to their list yet.
                        </p>
                      ) : (
                        <div className="row g-3">
                          {addedByOthers.map((u) => (
                            <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={u.id}>
                              <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 h-100 border">
                                <div
                                  className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                                  style={{
                                    width: 42,
                                    height: 42,
                                    fontSize: 14,
                                    background:
                                      "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                                  }}
                                >
                                  {getInitials(u.name)}
                                </div>
                                <div className="overflow-hidden">
                                  <div className="fw-semibold text-dark text-truncate">
                                    {u.name || "Unknown User"}
                                  </div>
                                  <div className="text-muted small">
                                    ID: #{u.id}
                                    {u.userid ? ` (${u.userid})` : ""}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default MemberDetails;
