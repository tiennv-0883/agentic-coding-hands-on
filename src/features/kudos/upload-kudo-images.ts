/**
 * Uploads local image assets to the `kudos-photos` Supabase Storage bucket.
 * Returns the public URLs for each uploaded image.
 *
 * Called from the submit handler in the Write Kudo screen — not from a hook.
 * Each file is read via fetch → blob → ArrayBuffer and uploaded in parallel.
 */
import { supabase } from '../../lib/supabase';

const BUCKET = 'kudos-photos';

export interface ImageAsset {
  uri: string;
  /** MIME type from the picker (e.g. 'image/jpeg', 'image/png'). Defaults to 'image/jpeg'. */
  type?: string;
}

/**
 * Convert a local file URI to an ArrayBuffer using the Fetch API (works in RN).
 */
async function uriToArrayBuffer(uri: string): Promise<ArrayBuffer> {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error(`Failed to read image at ${uri}: ${response.status}`);
  }
  return response.arrayBuffer();
}

/**
 * Derive a file extension from a MIME type string.
 * Falls back to 'jpg' for unknown types.
 */
function extFromMime(mimeType: string): string {
  const sub = mimeType.split('/')[1] ?? 'jpeg';
  // Normalise heic/heif → jpg for storage compatibility
  if (sub === 'heic' || sub === 'heif') return 'jpg';
  if (sub === 'jpeg') return 'jpg';
  return sub;
}

/**
 * Upload an array of local image assets to Supabase Storage in parallel.
 * Path pattern: `{uid}/{timestamp}-{index}.{ext}`
 *
 * @param assets - Local image assets from react-native-image-picker.
 * @returns Array of public HTTPS URLs in the same order as the input.
 * @throws On auth failure, upload error, or file read error.
 */
export async function uploadKudoImages(assets: ImageAsset[]): Promise<string[]> {
  if (assets.length === 0) return [];

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User must be authenticated to upload images');
  }

  const uid = user.id;
  const timestamp = Date.now();

  const uploads = assets.map(async (asset, i) => {
    const mimeType = asset.type ?? 'image/jpeg';
    const ext = extFromMime(mimeType);
    const path = `${uid}/${timestamp}-${i}.${ext}`;

    const arrayBuffer = await uriToArrayBuffer(asset.uri);

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, arrayBuffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Failed to upload image ${i}: ${uploadError.message}`);
    }

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return urlData.publicUrl;
  });

  return Promise.all(uploads);
}
