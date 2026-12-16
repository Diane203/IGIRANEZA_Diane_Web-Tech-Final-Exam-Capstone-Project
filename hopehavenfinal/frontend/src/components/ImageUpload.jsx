import { useEffect, useState } from 'react';
import { API_BASE } from '../apiBase';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;

export function resolveImageUrl(path) {
  if (!path) return '';
  try {
    return new URL(path, `${API_BASE}/`).toString();
  } catch {
    return path;
  }
}

export default function ImageUpload({ currentImage = '', onUploadSuccess }) {
  const [imageUrl, setImageUrl] = useState(() => resolveImageUrl(currentImage));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setImageUrl(resolveImageUrl(currentImage));
  }, [currentImage]);

  async function handleUpload(event) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    setError('');
    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Choose a JPEG, PNG, or WebP image.');
      return;
    }

    if (file.size > MAX_BYTES) {
      setError('The image is too large. The limit is 5 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);

    try {
      const response = await fetch(`${API_BASE}/uploads/photo`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error('The image service returned an invalid response.');
      }

      if (!response.ok) {
        throw new Error(result.message || result.error || 'Image upload failed.');
      }
      if (typeof result.url !== 'string' || !result.url) {
        throw new Error('The image service did not return an image URL.');
      }

      setImageUrl(resolveImageUrl(result.url));
      onUploadSuccess(result.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="image-upload">
      <div className="image-upload-preview">
        {imageUrl ? <img src={imageUrl} alt="Child profile preview" crossOrigin="use-credentials" /> : <span>No photo selected</span>}
      </div>
      <div className="image-upload-controls">
        <label htmlFor="child-photo">Profile photo</label>
        <input
          id="child-photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleUpload}
          disabled={uploading}
        />
        <small>JPEG, PNG, or WebP, up to 5 MB</small>
        {uploading && <span role="status">Uploading image…</span>}
        {error && <span className="image-upload-error" role="alert">{error}</span>}
      </div>
    </div>
  );
}
