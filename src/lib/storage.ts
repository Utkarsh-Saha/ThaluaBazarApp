import { supabase } from './supabase';

/**
 * Supported MIME types and maximum file size (5MB)
 */
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadStorageOptions {
  base64?: string | null;
  mimeType?: string | null;
}

export interface UploadResult {
  success: boolean;
  url: string;
  path?: string;
  error?: string;
}

/**
 * Pure-JS base64 decoder that works reliably across Android/iOS Hermes and Web.
 */
export function base64ToArrayBuffer(base64Input: string): ArrayBuffer {
  const cleaned = base64Input
    .replace(/^data:[^;]+;base64,/i, '')
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .replace(/[^A-Za-z0-9+/=]/g, '');

  const len = cleaned.length;
  let padding = 0;
  if (len >= 2 && cleaned[len - 1] === '=' && cleaned[len - 2] === '=') {
    padding = 2;
  } else if (len >= 1 && cleaned[len - 1] === '=') {
    padding = 1;
  }

  const byteLength = Math.floor((len * 3) / 4) - padding;
  const bytes = new Uint8Array(Math.max(0, byteLength));
  const lookup =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  let byteIdx = 0;
  for (let i = 0; i < len; i += 4) {
    const c1 = lookup.indexOf(cleaned[i]);
    const c2 = lookup.indexOf(cleaned[i + 1]);
    const c3 = cleaned[i + 2] === '=' ? 0 : lookup.indexOf(cleaned[i + 2]);
    const c4 = cleaned[i + 3] === '=' ? 0 : lookup.indexOf(cleaned[i + 3]);

    if (c1 < 0 || c2 < 0 || c3 < 0 || c4 < 0) continue;

    const triple = (c1 << 18) | (c2 << 12) | (c3 << 6) | c4;
    if (byteIdx < bytes.length) bytes[byteIdx++] = (triple >> 16) & 0xff;
    if (byteIdx < bytes.length) bytes[byteIdx++] = (triple >> 8) & 0xff;
    if (byteIdx < bytes.length) bytes[byteIdx++] = triple & 0xff;
  }

  return bytes.buffer;
}

/**
 * Reads a local file://, content://, blob:, or http(s):// URI as an ArrayBuffer via XMLHttpRequest.
 */
function readUriAsArrayBuffer(uri: string): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = () => {
      const isOk =
        (xhr.status >= 200 && xhr.status < 300) ||
        (xhr.status === 0 && !uri.startsWith('http'));
      if (isOk && xhr.response instanceof ArrayBuffer) {
        resolve(xhr.response);
      } else {
        reject(new Error(`XHR failed with status ${xhr.status} for ${uri.slice(0, 64)}`));
      }
    };
    xhr.onerror = () => reject(new Error('Network/file read error in XMLHttpRequest'));
    xhr.responseType = 'arraybuffer';
    xhr.open('GET', uri, true);
    xhr.send(null);
  });
}

/**
 * Verifies image magic bytes so error strings (e.g. "File not found") are never uploaded.
 */
export function isValidImageBuffer(buf: ArrayBuffer): boolean {
  if (!buf || buf.byteLength < 64) return false;
  const bytes = new Uint8Array(buf, 0, Math.min(buf.byteLength, 16));

  // JPEG: FF D8
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return true;
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
  // RIFF (WebP): 52 49 46 46
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) return true;
  // GIF: 47 49 46 38
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return true;
  // ISO BMFF (HEIC / HEIF / AVIF): "ftyp" at offset 4..7
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) return true;

  return false;
}

function resolveMimeAndExt(
  bucket: 'product-images' | 'seller-documents' | 'chat-audio',
  uri: string,
  optionMime?: string | null
): { mimeType: string; fileExt: string } {
  if (bucket === 'chat-audio') {
    return { mimeType: 'audio/m4a', fileExt: 'm4a' };
  }

  let detectedMime = optionMime?.toLowerCase().trim() || '';
  if (!detectedMime && uri.startsWith('data:')) {
    const match = uri.match(/^data:([^;]+);/i);
    if (match?.[1]) detectedMime = match[1].toLowerCase();
  }

  if (detectedMime === 'image/png') return { mimeType: 'image/png', fileExt: 'png' };
  if (detectedMime === 'image/webp') return { mimeType: 'image/webp', fileExt: 'webp' };
  if (detectedMime === 'image/gif') return { mimeType: 'image/gif', fileExt: 'gif' };
  if (detectedMime === 'application/pdf') return { mimeType: 'application/pdf', fileExt: 'pdf' };
  if (detectedMime === 'image/jpeg' || detectedMime === 'image/jpg') {
    return { mimeType: 'image/jpeg', fileExt: 'jpg' };
  }
  if (detectedMime.startsWith('image/')) {
    return { mimeType: 'image/jpeg', fileExt: 'jpg' };
  }

  const cleanUri = uri.split('?')[0].split('#')[0];
  const rawExt = (cleanUri.split('.').pop() || '').toLowerCase();

  if (rawExt === 'png') return { mimeType: 'image/png', fileExt: 'png' };
  if (rawExt === 'webp') return { mimeType: 'image/webp', fileExt: 'webp' };
  if (rawExt === 'gif') return { mimeType: 'image/gif', fileExt: 'gif' };
  if (rawExt === 'pdf') return { mimeType: 'application/pdf', fileExt: 'pdf' };
  if (rawExt === 'jpeg' || rawExt === 'jpg' || rawExt === 'heic' || rawExt === 'heif') {
    return { mimeType: 'image/jpeg', fileExt: 'jpg' };
  }

  // Fallback for content:// or blob: URIs without an explicit extension
  return { mimeType: 'image/jpeg', fileExt: 'jpg' };
}

/**
 * Uploads an image or document from a local URI (or base64 payload) to Supabase Storage with strict validation.
 */
export async function uploadToSupabaseStorage(
  bucket: 'product-images' | 'seller-documents' | 'chat-audio',
  uri: string,
  prefix: string = 'file',
  options?: UploadStorageOptions
): Promise<string> {
  try {
    const { mimeType, fileExt } = resolveMimeAndExt(bucket, uri, options?.mimeType);

    if (!ALLOWED_EXTENSIONS.includes(fileExt) && bucket !== 'chat-audio') {
      console.warn(`[Storage] Rejected upload: unsupported extension ".${fileExt}"`);
      return uri;
    }

    // 1. Resolve binary bytes cleanly (preferring base64 from ImagePicker over RN fetch)
    let arrayBuffer: ArrayBuffer;
    if (options?.base64 && options.base64.trim().length > 0) {
      arrayBuffer = base64ToArrayBuffer(options.base64);
    } else if (uri.startsWith('data:')) {
      arrayBuffer = base64ToArrayBuffer(uri);
    } else {
      arrayBuffer = await readUriAsArrayBuffer(uri);
    }

    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      console.warn('[Storage] Rejected upload: empty binary payload');
      return uri;
    }

    if (arrayBuffer.byteLength > MAX_FILE_SIZE_BYTES) {
      console.warn(
        `[Storage] Rejected upload: file size ${arrayBuffer.byteLength} exceeds maximum 5MB limit`
      );
      return uri;
    }

    if (mimeType.startsWith('image/') && !isValidImageBuffer(arrayBuffer)) {
      console.warn(
        `[Storage] Rejected upload: invalid image payload (${arrayBuffer.byteLength} bytes)`
      );
      return uri;
    }

    const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `${fileName}`;

    // 2. Upload binary ArrayBuffer to target bucket
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, arrayBuffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      console.warn('[Storage] Upload error:', error.message);
      return uri;
    }

    // 3. Return appropriate URL based on bucket privacy
    if (bucket === 'product-images') {
      const { data: publicUrlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path);
      return publicUrlData.publicUrl || uri;
    }

    // Private buckets (seller-documents, chat-audio): return path or signed URL
    const { data: signedData, error: signError } = await supabase.storage
      .from(bucket)
      .createSignedUrl(data.path, 60 * 60 * 24); // 24-hour signed access

    if (signError || !signedData?.signedUrl) {
      return data.path;
    }

    return signedData.signedUrl;
  } catch (err: any) {
    console.warn('[Storage] Failed to upload asset:', err?.message || err);
    return uri;
  }
}
