import { list } from '@vercel/blob';

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Phương thức không được hỗ trợ.' });
  }

  try {
    let cursor;
    let latestImage;

    do {
      const page = await list({ prefix: 'hero/', cursor, limit: 1000 });
      for (const blob of page.blobs) {
        if (!latestImage || blob.uploadedAt > latestImage.uploadedAt) {
          latestImage = blob;
        }
      }
      cursor = page.cursor;
    } while (cursor);

    response.setHeader('Cache-Control', 'no-store, max-age=0');
    return response.status(200).json({ url: latestImage?.url ?? null });
  } catch (error) {
    console.error('Loading current image failed:', error);
    return response.status(503).json({ error: 'Kho ảnh chưa được cấu hình trên Vercel.' });
  }
}
