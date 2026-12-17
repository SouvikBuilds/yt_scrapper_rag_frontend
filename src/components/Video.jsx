import React from "react";

// "1:35" | "1:02:10" | 95 -> seconds

const toSeconds = (ts) => {
  if (typeof ts === "number") return Math.max(0, Math.floor(ts));
  if (!ts) return 0;
  return String(ts)
    .split(":")
    .map(Number)
    .reduce((acc, n) => acc * 60 + (Number.isFinite(n) ? n : 0), 0);
};

const Video = ({ videoId, start = 0, autoplay = false }) => {
  if (!videoId) {
    return (
      <div className="w-full aspect-video rounded-xl border border-dashed border-gray-700 flex items-center justify-center text-gray-500">
        Search a topic to load the lecture
      </div>
    );
  }

  const params = new URLSearchParams({
    start: String(toSeconds(start)),
    autoplay: autoplay ? "1" : "0",
    rel: "0",
    modestbranding: "1",
  });

  return (
    <div className="w-full overflow-hidden rounded-xl border border-gray-800 bg-black shadow-2xl shadow-red-900/20">
      <iframe
        // key forces a fresh load so a new start time always takes effect
        key={`${videoId}-${start}`}
        src={`https://www.youtube.com/embed/${videoId}?${params}`}
        title="Lecture player"
        className="block w-full aspect-video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
};

export default Video;
