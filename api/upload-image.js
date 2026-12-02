import { randomUUID, timingSafeEqual } from 'node:crypto';
import { put } from '@vercel/blob';

const maxImageSize = 4 * 1024 * 1024;
const allowedTypes = {
  'image/jpeg': {
    extension: 'jpg',
    matches: (image) => image.length >= 3 && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff
  },
  'image/png': {
    extension: 'png',
    matches: (image) => image.length >= 8 && image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  },
  'image/webp': {
    extension: 'webp',
    matches: (image) => image.length >= 12 && image.toString('ascii', 0, 4) === 'RIFF' && image.toString('ascii', 8, 12) === 'WEBP'
  }
};

export const config = {
  api: {
    bodyParser: false
  }
};

async function readImage(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maxImageSize) {
      request.resume();
      const error = new Error('Ảnh tối đa 4 MB.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(buffer);
  }

  return Buffer.concat(chunks);
}

function matchesPassword(expected, received) {
  if (!expected || typeof received !== 'string') return false;
  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(received);
  return expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Phương thức không được hỗ trợ.' });
  }

  if (!process.env.UPLOAD_PASSWORD) {
    return response.status(503).json({ error: 'Chưa cấu hình mật khẩu upload trên Vercel.' });
  }

  if (!matchesPassword(process.env.UPLOAD_PASSWORD, request.headers['x-upload-password'])) {
    return response.status(401).json({ error: 'Mật khẩu upload không đúng.' });
  }

  const contentType = request.headers['content-type'];
  const imageType = allowedTypes[contentType];
  if (!imageType) {
    return response.status(415).json({ error: 'Chỉ nhận ảnh JPG, PNG hoặc WebP.' });
  }

  try {
    const image = await readImage(request);
    if (!image.length || !imageType.matches(image)) {
      return response.status(415).json({ error: 'File không phải ảnh hợp lệ.' });
    }

    const blob = await put(`hero/${Date.now()}-${randomUUID()}.${imageType.extension}`, image, {
      access: 'public',
      contentType
    });

    return response.status(200).json({ url: blob.url });
  } catch (error) {
    if (error.statusCode === 413) {
      return response.status(413).json({ error: error.message });
    }
    console.error('Image upload failed:', error);
    return response.status(500).json({ error: 'Không upload được ảnh. Kiểm tra cấu hình Blob trên Vercel.' });
  }
}
