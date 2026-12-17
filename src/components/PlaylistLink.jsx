import React, { useEffect, useRef, useState } from "react";
import {
  getErrorMessage,
  getIngestStatus,
  getPlaylistId,
  ingestPlaylist,
} from "../api/api.js";

const POLL_MS = 5000;

const stageText = {
  starting: "Starting…",
  fetching: "Fetching playlist…",
  downloading: "Downloading audio…",
};

// Turn a job status from the server into one line for the user
const describeJob = (job) => {
  if (job.status === "done") {
    const failed = job.failed?.length || 0;
    return {
      type: failed ? "error" : "success",
      text: `${job.message}: ${job.done}/${job.total} video(s), ${job.totalChunks} chunks${
        failed ? `, ${failed} failed` : ""
      }. You can search now.`,
    };
  }
  if (job.status === "error") {
    return { type: "error", text: job.message || "Ingest failed" };
  }

  if (job.stage !== "transcribing") {
    return { type: "info", text: stageText[job.stage] || "Working…" };
  }

  let text = `Transcribing video ${Math.min(job.done + job.failed.length + 1, job.total)}/${job.total}`;
  if (job.current?.title) text += `: ${job.current.title}`;
  if (job.waitingUntil) {
    const mins = Math.max(1, Math.ceil((job.waitingUntil - Date.now()) / 60000));
    text += ` — paused for Groq's hourly limit, resuming in ~${mins} min`;
  }
  if (job.done > 0) text += `. ${job.done} done, you can already search them.`;
  return { type: "info", text };
};

const PlaylistLink = ({ playlistUrl, setPlaylistUrl }) => {
  const [running, setRunning] = useState(false);
  // { type: "success" | "error" | "info", text }
  const [status, setStatus] = useState(null);
  const pollRef = useRef(null);

  const stopPolling = () => {
    clearInterval(pollRef.current);
    pollRef.current = null;
  };

  useEffect(() => stopPolling, []);

  const showJob = (job) => {
    setStatus(describeJob(job));
    if (job.status !== "running") {
      stopPolling();
      setRunning(false);
    }
  };

  const startPolling = (playlistId) => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const { data } = await getIngestStatus(playlistId);
        showJob(data);
      } catch (error) {
        stopPolling();
        setRunning(false);
        setStatus({ type: "error", text: getErrorMessage(error) });
      }
    }, POLL_MS);
  };

  const handleIngest = async (e) => {
    e.preventDefault();
    if (running) return;

    const playlistId = getPlaylistId(playlistUrl);
    if (!playlistId) {
      setStatus({
        type: "error",
        text: "Enter a valid playlist link (it should contain ?list=...)",
      });
      return;
    }

    setRunning(true);
    setStatus({ type: "info", text: "Starting…" });

    try {
      const { data } = await ingestPlaylist(playlistUrl.trim());
      showJob(data);
      if (data.status === "running") startPolling(playlistId);
    } catch (error) {
      setRunning(false);
      setStatus({ type: "error", text: getErrorMessage(error) });
    }
  };

  const statusColor = {
    success: "text-green-400",
    error: "text-red-400",
    info: "text-gray-400",
  };

  return (
    <form onSubmit={handleIngest} className="flex items-start gap-3 flex-col">
      <label
        htmlFor="playlist_link"
        className="text-gray-500 text-lg sm:text-xl font-semibold"
      >
        ENTER PLAYLIST LINK
      </label>

      <div className="flex w-full items-center gap-3 sm:gap-5">
        <input
          type="text"
          id="playlist_link"
          value={playlistUrl}
          onChange={(e) => {
            setPlaylistUrl(e.target.value);
            if (!running) setStatus(null);
          }}
          disabled={running}
          placeholder="https://www.youtube.com/playlist?list=..."
          className="flex-1 min-w-0 sm:max-w-xl text-lg sm:text-2xl text-white px-3 py-1 rounded focus:ring border border-gray-400 disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={running}
          className="shrink-0 min-w-20 h-10 px-3 flex items-center justify-center rounded bg-red-600 cursor-pointer text-lg sm:text-xl text-white font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {running ? "Ingesting…" : "Ingest"}
        </button>
      </div>

      {status && (
        <p className={`${statusColor[status.type]} text-sm sm:text-base max-w-xl break-words`}>
          {status.text}
        </p>
      )}
    </form>
  );
};

export default PlaylistLink;
