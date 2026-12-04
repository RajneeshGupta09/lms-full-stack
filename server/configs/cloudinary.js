
import { v2 as cloudinary } from 'cloudinary';

const connectCloudinary = async () => {
    try {
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_SECRET_KEY,
            secure: true
        });

        const config = cloudinary.config();

        console.log("Cloudinary Configuration:", {
            cloud_name: config.cloud_name,
            api_key_loaded: Boolean(config.api_key),
            api_secret_loaded: Boolean(config.api_secret)
        });

        if (!config.cloud_name || !config.api_key || !config.api_secret) {
            throw new Error("Cloudinary environment variables are missing");
        }

        console.log("Cloudinary Configured Successfully");

    } catch (error) {
        console.error("Cloudinary Configuration Error:", error.message);
        throw error;
    }
};

export default connectCloudinary;
