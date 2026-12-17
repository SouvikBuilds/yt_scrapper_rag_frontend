import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: 0,
  headers: {
    "Content-Type": "application/json",
  },
});

// Pull a readable message out of the server's ApiError / ApiResponse shape
export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  (error?.request && !error?.response
    ? "Can't reach the server. Is it running?"
    : error?.message) ||
  "Something went wrong";

// Mirrors the server's getPlaylistId: the "list" query param of the URL
export const getPlaylistId = (url) => {
  try {
    return new URL(url.trim()).searchParams.get("list");
  } catch {
    return null;
  }
};

// POST /ingest starts a background job and returns its status at once:
// { playlistId, status, stage, total, done, totalChunks, failed, current, waitingUntil, message }
export const ingestPlaylist = async (playlistUrl) => {
  const res = await api.post("/ingest", { playlistUrl });
  return res.data; // ApiResponse: { statusCode, data, message, success }
};

// GET /ingest/:playlistId -> same job status shape, for polling
export const getIngestStatus = async (playlistId) => {
  const res = await api.get(`/ingest/${encodeURIComponent(playlistId)}`);
  return res.data;
};

// POST /search -> { covered, answer?, results?, message? }
export const searchTopic = async (query, playlistId) => {
  const res = await api.post("/search", { query, playlistId });
  return res.data;
};
