import React, { useState } from "react";
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import FilePondPluginImageExifOrientation from "filepond-plugin-image-exif-orientation";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import toast from "react-hot-toast";
import { apiUrl, token } from "../../../../config";
import { FaQrcode, FaShareAlt, FaWhatsapp, FaTelegram } from "react-icons/fa";

registerPlugin(
  FilePondPluginImageExifOrientation,
  FilePondPluginImagePreview,
  FilePondPluginFileValidateType
);

const EditQrcode = ({ bankData, setBankData }) => {
  const [files, setFiles] = useState([]);

  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
      <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2">
          <div className="p-2 rounded-circle bg-success-subtle text-success">
            <FaQrcode />
          </div>
          <div>
            <h6 className="fw-bold mb-0 text-dark">UPI QR Code & Settlement</h6>
            <small className="text-muted">Instant customer payment reception</small>
          </div>
        </div>
        <span className="badge bg-success-subtle text-success border border-success-subtle">
          Payment Receiver
        </span>
      </div>

      <div className="card-body p-4">
        {bankData.qr_code && (
          <div className="text-center mb-4 p-3 bg-light rounded-4 border">
            <img
              src={bankData.qr_code}
              className="img-fluid rounded-3 shadow-sm mx-auto d-block"
              style={{ maxHeight: "220px", objectFit: "contain" }}
              alt="QR Code"
            />
            {bankData.upi_id && (
              <div className="mt-2 font-monospace fs-2 fw-semibold text-dark">
                UPI: {bankData.upi_id}
              </div>
            )}
          </div>
        )}

        <label className="form-label fw-semibold text-dark fs-2 mb-2">
          {bankData.qr_code ? "Replace QR Code Image" : "Upload UPI QR Code Image"}
        </label>
        <FilePond
          acceptedFileTypes={["image/jpeg", "image/jpg", "image/png"]}
          credits={false}
          files={files}
          onupdatefiles={setFiles}
          allowMultiple={false}
          maxFiles={1}
          server={{
            process: {
              url: `${apiUrl}/save-qrcode-image/${bankData.id}`,
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
              },
              onload: (response) => {
                const res = JSON.parse(response);
                toast.success(res.message || "QR Code updated successfully!");
                setBankData({
                  ...bankData,
                  qr_code: res.bank?.qr_code || bankData.qr_code,
                });
                setFiles([]);
              },
              onerror: (errors) => {
                console.error(errors);
                toast.error("Failed to upload QR code");
              },
            },
          }}
          name="qr_code"
          labelIdle='Drag & Drop QR Image or <span class="filepond--label-action">Browse</span>'
        />
      </div>
    </div>
  );
};

export default EditQrcode;
