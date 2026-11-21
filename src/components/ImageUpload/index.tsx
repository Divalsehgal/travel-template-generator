import { useState, useRef } from 'react';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { storage } from '../../config/firebase';
import { useAuth } from '../../hooks/useAuth';
import ImageCropper from '../ImageCropper';
import styles from './styles.module.scss';

export default function ImageUpload({ value, onChange, label = "Upload Image", aspect = 4 / 3, format = 'image/png', maxWidth = 1200 }) {
  const { user } = useAuth();
  const [preview, setPreview] = useState(value || null);
  const [loading, setLoading] = useState(false);
  const [showCropper, setShowCropper] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    setLoading(true);

    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result);
        setShowCropper(true);
        setLoading(false);
      };
      reader.onerror = () => {
        alert('Error reading file');
        setLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error reading image:', error);
      alert('Error reading image');
      setLoading(false);
    }
  };

  // Photos live in Storage and the document keeps only the URL, so documents stay far under Firestore's 1 MB limit.
  const handleCropComplete = async (croppedImage) => {
    setShowCropper(false);
    setPreview(croppedImage);
    setLoading(true);
    try {
      const ext = format === 'image/png' ? 'png' : 'jpg';
      const fileRef = ref(storage, `users/${user.uid}/images/${crypto.randomUUID()}.${ext}`);
      await uploadString(fileRef, croppedImage, 'data_url');
      onChange(await getDownloadURL(fileRef));
    } catch (error) {
      console.error('Image upload failed:', error);
      alert('Could not upload the photo. Check your connection and try again.');
      setPreview(value || null);
    } finally {
      setLoading(false);
    }
  };

  const handleCropCancel = () => {
    setShowCropper(false);
    // Do NOT clear imageSrc in case they just wanted to close the modal without saving
    // Unless they haven't cropped at all yet?
    // If they cancel on the FIRST upload, we should probably keep the file selected but maybe not preview?
    // Actually, if they cancel, we probably shouldn't do anything destructive.
  };

  const handleReCrop = () => {
    // If we have an original imageSrc (from recent upload), use it.
    // If not (existing saved image), use the current preview/value as the source
    // (though re-cropping a cropped image isn't ideal, it's better than nothing).
    if (!imageSrc && preview) {
      setImageSrc(preview);
    }
    setShowCropper(true);
  };

  const handleRemove = () => {
    setPreview(null);
    onChange('');
    setImageSrc(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={styles.upload}>
      {showCropper && (imageSrc || preview) && (
        <ImageCropper
          imageSrc={imageSrc || preview}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspect={aspect}
          format={format}
          maxWidth={maxWidth}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className={styles.upload__input}
      />

      {preview ? (
        <div className={styles.upload__preview}>
          <img src={preview} alt="Preview" className={styles['upload__preview-img']} />
          <div className={styles['upload__preview-overlay']}>
            <button
              type="button"
              className={styles['upload__preview-btn']}
              onClick={handleReCrop}
            >
              <span className="material-symbols-outlined">crop</span>
              Crop
            </button>
            <button
              type="button"
              className={styles['upload__preview-btn']}
              onClick={handleClick}
            >
              <span className="material-symbols-outlined">edit</span>
              Change
            </button>
            <button
              type="button"
              className={styles['upload__preview-btn--danger']}
              onClick={handleRemove}
            >
              <span className="material-symbols-outlined">delete</span>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={styles.upload__button}
          onClick={handleClick}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="material-symbols-outlined">hourglass_empty</span>
              Loading...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined">add_photo_alternate</span>
              {label}
            </>
          )}
        </button>
      )}
    </div>
  );
}
