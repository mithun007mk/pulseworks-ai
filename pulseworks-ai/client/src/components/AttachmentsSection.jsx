import React, { useRef, useState } from "react";
import { formatFileSize } from "./Badges";
import { getFileUrl } from "../services/api";

const ALLOWED_TYPES = ["image/png", "image/jpeg"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function AttachmentsSection({
  attachments,
  onUpload,
  onDelete,
  uploading,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const validateAndUpload = async (file) => {
    setErrorMsg("");
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg("Unsupported file format. Only PNG and JPG images are allowed.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg("File exceeds the 5 MB maximum size limit.");
      return;
    }

    try {
      await onUpload(file);
    } catch (err) {
      setErrorMsg(err.message || "Failed to upload file.");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndUpload(file);
  };

  return (
    <section className="detail-section">
      <h3 className="section-subtitle">Attachments</h3>

      {errorMsg && <div className="error-banner">{errorMsg}</div>}

      <div className="attachment-list">
        {attachments.length === 0 ? (
          <p className="muted-text">No attachments uploaded yet.</p>
        ) : (
          attachments.map((att) => (
            <div key={att._id} className="attachment-row">
              <a
                href={getFileUrl(att.url)}
                target="_blank"
                rel="noreferrer"
                className="attachment-info"
              >
                <span className="attachment-name">{att.originalName}</span>
                <span className="attachment-size">
                  {formatFileSize(att.size)}
                </span>
              </a>
              <button
                type="button"
                className="attachment-remove-btn"
                onClick={() => onDelete(att._id)}
                title="Remove attachment"
                aria-label={`Remove ${att.originalName}`}
              >
                x
              </button>
            </div>
          ))
        )}
      </div>

      <div
        className={`dropzone ${isDragging ? "dropzone-active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,image/png,image/jpeg"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            validateAndUpload(file);
            e.target.value = "";
          }}
        />
        <span>
          {uploading
            ? "Uploading attachment..."
            : "Drop PNG / JPG here (max 5 MB)"}
        </span>
      </div>
    </section>
  );
}
