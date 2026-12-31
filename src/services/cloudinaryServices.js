import axios from "axios";
import { BASE_URL_DEV } from "../App";

//Upload Cgs to Cloudinary Folders
export async function UploadImages(file, gameId, charId) {
    if (!file || gameId == null || charId == null) {
        return null;
    }

    try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await axios.post(`${BASE_URL_DEV}/cloudinary/${gameId}/${charId}`, formData);
        if (response.status == 200) {
            return response.data;
        } else {
            return null;
        }
    } catch(error) {
        console.error(error.message);
        return null;
    }
}

// Fetch Cgs from Cloudinary Folders
export async function FetchImages(gameId, charId) {
    if (gameId == null || charId == null) {
        console.error("Empty Game Id or Character Id");
        return [];
    }
    try {
        const response = await axios.get(`${BASE_URL_DEV}/cloudinary/${gameId}/${charId}`)
        if(response.status == 200) {
            return response.data.data;
        } else {
            return [];
        }
    } catch(error) {
        console.error(error.message);
        return [];
    }
}

//Delete Image from Folder by Public Id
export async function DeleteImages(publicId) {
    if (publicId == null) return null;
    try {
        const response = await axios.delete(`${BASE_URL_DEV}/cloudinary/${encodeURIComponent(publicId)}`)
        if (response.status == 200) {
            return response.data;
        } else {
            return null;
        }
    } catch(error) {
        console.error(error.message);
        return null;
    }
}