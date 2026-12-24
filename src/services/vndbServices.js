import axios from "axios";
import { VNDB_URL } from "../App";

// Returns Image Url for Specific Game Based on Title
export async function GetGameThumbnail(title) {
    if (typeof title !== "string" || !title.trim()) {
        return null;
    }

    try {
        const { data } = await axios.post(`${VNDB_URL}/vn`, {
            filters: ["search", "=", title.trim()],
            fields: "title, image.url",
            sort: "searchrank",
            results: 1,
        });

        return data.results?.[0]?.image?.url ?? null;
    } catch (error) {
        console.error("VNDB error:", error.response?.data || error.message);
        return null;
    }
}

// Get All Images from the Game
export async function GetCGs(title) {
    if (typeof title !== "string" || !title.trim()) {
        return null;
    }

    try {
        const { data } = await axios.post(`${VNDB_URL}/vn`, {
            "filters": ["search", "=", title.trim()],
            "fields": "title, image.url, screenshots.url"
        });

        return data.results?.[0]?.screenshots ?? null;
    } catch (error) {
        console.error("VNDB error:", error.response?.data || error.message);
        return null;
    }
}

// Get Image Portrait of Character
export async function GetProfilePicture(name) {
    if (typeof name !== "string" || !name.trim()) {
        return null;
    }

    try {
        const { data } = await axios.post(`${VNDB_URL}/character`, {
            "filters": ["search", "=", name.trim()],
            "fields": "image.url",
            results: 1,
        });

        return data.results?.[0]?.image?.url ?? null;
    } catch (error) {
        console.error("VNDB error:", error.response?.data || error.message);
        return null;
    }
}
