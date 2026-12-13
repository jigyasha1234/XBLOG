const streamifier = require("streamifier");
const cloudinary = require("../config/cloudinary");

module.exports = (buffer, folder = "xblogapp") =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => (error ? reject(error) : resolve(result.secure_url))
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });