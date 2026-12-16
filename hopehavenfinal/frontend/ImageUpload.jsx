import { useState } from 'react';

export default function ImageUpload({ onUploadSuccess, currentImage }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8080/api/uploads/photo", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      onUploadSuccess(data.url);
    } catch (error) {
      console.error("Upload failed", error);
      alert("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: '10px' }}>
      <span style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '13px' }}>Profile Photo</span>
      {currentImage && (
        <img 
          src={`http://localhost:8080${currentImage}`} 
          alt="Profile" 
          style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', display: 'block', marginBottom: '10px' }} 
        />
      )}
      <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} style={{ fontSize: '13px' }} />
      {uploading && <p style={{ color: '#7E22CE', fontSize: '12px' }}>Uploading...</p>}
    </div>
  );
}