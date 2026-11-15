import axios from 'axios';

/**
 * File size validation constants
 * Max 100 MB for video files
 * Max 10 MB for image files
 */
export const MAX_VIDEO_SIZE_MB = 100;
export const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024; // 100 MB

export const MAX_IMAGE_SIZE_MB = 10;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024; // 10 MB

/**
 * Validate file size before upload
 * @param {File} file - DOM File object
 * @param {string} [platformOrType='image'] - 'video', 'instagram', 'facebook', or 'image'
 * @returns {{ valid: boolean, error?: string }}
 */
export const validateFileSize = (file, platformOrType = 'image') => {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const isVideo =
    platformOrType === 'video' ||
    (file.type && file.type.startsWith('video/')) ||
    (file.name && /\.(mp4|mov|webm|avi|mkv|ogg)$/i.test(file.name));

  const maxBytes = isVideo ? MAX_VIDEO_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;
  const maxMb = isVideo ? MAX_VIDEO_SIZE_MB : MAX_IMAGE_SIZE_MB;

  if (file.size > maxBytes) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `${isVideo ? 'Video' : 'Image'} file size (${sizeMb} MB) exceeds maximum allowed limit of ${maxMb} MB.`,
    };
  }

  return { valid: true };
};

/**
 * Convert a File or Blob into a Base64 Data URL.
 * Works 100% offline and in all modern browsers without requiring any external service or API key.
 * 
 * @param {File|Blob} file 
 * @returns {Promise<string>} Data URL string (e.g. data:image/png;base64,...)
 */
export const fileToDataUrl = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file provided to convert to Data URL.'));
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Retrieve active Cloudinary configuration (Cloud Name & Upload Preset).
 * Reads from user settings in localStorage first, then falls back to environment variables.
 * Checks both VITE_ prefixed and standard variables.
 * Note: Never includes API secrets or tokens.
 */
export const getCloudinaryConfig = () => {
  let cloudName = (
    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME ||
    import.meta.env.CLOUDINARY_CLOUD_NAME ||
    ''
  ).trim();

  let uploadPreset = (
    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET ||
    import.meta.env.CLOUDINARY_UPLOAD_PRESET ||
    ''
  ).trim();

  // Strip known non-functional placeholders
  if (cloudName === 'dgh137s8i') cloudName = '';
  if (uploadPreset === 'social_media_preset') uploadPreset = '';

  const savedSettings = localStorage.getItem('user_settings');
  if (savedSettings) {
    try {
      const parsed = JSON.parse(savedSettings);
      if (parsed.cloudinaryCloudName && parsed.cloudinaryCloudName.trim() !== '') {
        const cn = parsed.cloudinaryCloudName.trim();
        if (cn !== 'dgh137s8i') {
          cloudName = cn;
        }
      }
      if (parsed.cloudinaryUploadPreset && parsed.cloudinaryUploadPreset.trim() !== '') {
        const up = parsed.cloudinaryUploadPreset.trim();
        if (up !== 'social_media_preset') {
          uploadPreset = up;
        }
      }
    } catch (e) {
      // Ignore JSON parse errors
    }
  }

  return { cloudName, uploadPreset };
};

/**
 * Check whether Cloudinary has valid credentials configured.
 */
export const isCloudinaryConfigured = () => {
  const { cloudName, uploadPreset } = getCloudinaryConfig();
  return Boolean(cloudName && uploadPreset);
};

/**
 * Test a Cloudinary Cloud Name and Upload Preset combination directly.
 * Useful in the Settings page to verify configuration before saving.
 */
export const testCloudinaryConnection = async (cloudName, uploadPreset) => {
  const cleanName = (cloudName || '').trim();
  const cleanPreset = (uploadPreset || '').trim();

  if (!cleanName) {
    throw new Error('Please enter a Cloudinary Cloud Name.');
  }
  if (!cleanPreset) {
    throw new Error('Please enter an Unsigned Upload Preset name.');
  }

  // 1x1 transparent PNG data url for testing upload
  const test1x1Png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const formData = new FormData();
  formData.append('file', test1x1Png);
  formData.append('upload_preset', cleanPreset);

  const endpoint = `https://api.cloudinary.com/v1_1/${cleanName}/image/upload`;

  try {
    const response = await axios.post(endpoint, formData, { timeout: 15000 });
    return {
      success: true,
      secure_url: response.data?.secure_url,
      message: 'Cloudinary credentials verified successfully!',
    };
  } catch (error) {
    const rawMsg = error.response?.data?.error?.message || error.message;
    let friendly = rawMsg;
    if (rawMsg.includes('Unknown API key')) {
      friendly = 'Unknown API key / Invalid Preset. In Cloudinary Console (Settings > Upload > Upload presets), ensure your preset Signing Mode is set to "Unsigned" and that your Cloud Name is exact.';
    } else if (rawMsg.includes('Upload preset not found')) {
      friendly = `Upload preset "${cleanPreset}" was not found in Cloudinary account "${cleanName}". Check spelling or create the preset in Cloudinary Settings.`;
    }
    const err = new Error(friendly);
    err.raw = rawMsg;
    throw err;
  }
};

/**
 * Upload a local File object to Cloudinary using an Unsigned Upload Preset via XMLHttpRequest.
 * Uses XMLHttpRequest (not fetch) to support granular 0-100% upload progress monitoring.
 * Dispatches to /video/upload for videos and /image/upload for images.
 * 
 * @param {File} file - Raw DOM File object selected by user
 * @param {Function} [onProgress] - Callback function receiving upload percentage (0-100)
 * @param {string} [explicitResourceType] - Optional 'video' or 'image' override
 * @returns {Promise<{success: boolean, secure_url: string, public_id: string, resource_type: string, format: string, data: object}>}
 */
export const uploadToCloudinaryXHR = (file, onProgress, explicitResourceType) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file provided for upload.'));
    }

    const { cloudName, uploadPreset } = getCloudinaryConfig();

    if (!cloudName) {
      return reject(new Error('Cloudinary Cloud Name is not configured. Please add it in Settings or .env file.'));
    }

    if (!uploadPreset) {
      return reject(new Error('Cloudinary Upload Preset is not configured. Please add an unsigned preset in Settings or .env file.'));
    }

    // Determine resource type: 'video' for video files, 'image' for images
    let resourceType = explicitResourceType;
    if (!resourceType) {
      const isVideo =
        (file.type && file.type.startsWith('video/')) ||
        (file.name && /\.(mp4|mov|webm|avi|mkv|ogg)$/i.test(file.name));
      resourceType = isVideo ? 'video' : 'image';
    }

    // Validate size before starting upload
    const sizeCheck = validateFileSize(file, resourceType);
    if (!sizeCheck.valid) {
      return reject(new Error(sizeCheck.error));
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

    // Build FormData for unsigned Cloudinary upload (file, upload_preset)
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    // Track real upload progress (0-100%)
    if (xhr.upload) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          const percentComplete = Math.round((e.loaded / e.total) * 100);
          onProgress(percentComplete);
        }
      });
    }

    xhr.onreadystatechange = () => {
      if (xhr.readyState === XMLHttpRequest.DONE) {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            if (data && data.secure_url) {
              if (onProgress) onProgress(100);
              resolve({
                success: true,
                secure_url: data.secure_url,
                public_id: data.public_id,
                resource_type: data.resource_type || resourceType,
                format: data.format,
                data: data,
              });
            } else {
              reject(new Error('Cloudinary response did not contain a valid secure_url.'));
            }
          } catch (err) {
            reject(new Error('Failed to parse Cloudinary response JSON.'));
          }
        } else {
          let errorMsg = `Upload failed with HTTP status ${xhr.status}`;
          try {
            const errorData = JSON.parse(xhr.responseText);
            if (errorData?.error?.message) {
              const raw = errorData.error.message;
              if (raw.includes('Unknown API key')) {
                errorMsg = 'Unknown API key: Ensure your Cloud Name is correct and your Upload Preset is set to "Unsigned" in Cloudinary Console (Settings > Upload > Upload presets).';
              } else if (raw.includes('Upload preset not found')) {
                errorMsg = `Upload preset "${uploadPreset}" not found in Cloudinary account "${cloudName}".`;
              } else {
                errorMsg = raw;
              }
            }
          } catch (e) {
            // Keep status fallback
          }
          const err = new Error(errorMsg);
          err.status = xhr.status;
          err.responseText = xhr.responseText;
          reject(err);
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during Cloudinary upload. Please verify your internet connection.'));
    };

    xhr.ontimeout = () => {
      reject(new Error('Cloudinary upload timed out after 3 minutes. Please try again.'));
    };

    // 3 minute timeout for large files (e.g. 100MB videos)
    xhr.timeout = 180000;

    xhr.send(formData);
  });
};

/**
 * Default upload method, delegates to XMLHttpRequest implementation
 */
export const uploadToCloudinary = (file, onProgress, explicitResourceType) => {
  return uploadToCloudinaryXHR(file, onProgress, explicitResourceType);
};
