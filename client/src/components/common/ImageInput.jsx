// client/src/components/common/ImageInput.jsx
// MAJOR UPDATE: Lets the user either UPLOAD a photo (goes to Firebase
// Storage, returns a URL) OR paste an image URL directly — both end up
// setting the same `value` (a URL string) via onChange.

import { useState } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../services/firebase";

export default function ImageInput({ value, onChange, storagePath, label = "Image" }) {
  const [mode, setMode] = useState("upload"); // "upload" | "url"
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const storageRef = ref(storage, `${storagePath}/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      onChange(url);
    } catch (err) {
      console.error(err);
      setError("Upload failed. Check your Firebase Storage setup, or paste an image URL instead.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div style={{ marginBottom: 12 }}>
      <label>{label}</label>

      <div className="image-input-tabs">
        <button
          type="button"
          className={`image-input-tab ${mode === "upload" ? "active" : ""}`}
          onClick={() => setMode("upload")}
        >
          📤 Upload
        </button>
        <button
          type="button"
          className={`image-input-tab ${mode === "url" ? "active" : ""}`}
          onClick={() => setMode("url")}
        >
          🔗 Paste URL
        </button>
      </div>

      {value && (
        <img src={value} alt="" className="image-input-preview" />
      )}

      {mode === "upload" ? (
        <input type="file" accept="image/*" onChange={handleFileChange} disabled={uploading} />
      ) : (
        <input
          type="text"
          placeholder="https://example.com/photo.jpg"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {uploading && <p className="text-muted">Uploading...</p>}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
