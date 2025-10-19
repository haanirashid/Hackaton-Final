const cloudinary = require('../config/cloudinary');
const stream = require('stream');

class CloudinaryService {
  async uploadFile(fileBuffer, originalName, folder = 'healthmate') {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: 'auto',
          public_id: this.generatePublicId(originalName),
          allowed_formats: ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      // Create readable stream from buffer
      const bufferStream = new stream.PassThrough();
      bufferStream.end(fileBuffer);
      bufferStream.pipe(uploadStream);
    });
  }

  async deleteFile(publicId) {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return result;
    } catch (error) {
      console.error('Error deleting file from Cloudinary:', error);
      throw error;
    }
  }

  generatePublicId(originalName) {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = originalName.split('.').pop();
    return `file_${timestamp}_${randomString}`;
  }

  generateSignedUrl(publicId, options = {}) {
    return cloudinary.url(publicId, {
      secure: true,
      sign_url: true,
      ...options
    });
  }
}

module.exports = new CloudinaryService();