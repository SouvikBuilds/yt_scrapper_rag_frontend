import React from "react";

// 95.4 -> "1:35", 3730 -> "1:02:10"
const formatTime = (seconds) => {
  const total = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

const ResponseSection = ({ results = [], onPlay }) => {
  if (!results.length) return null;

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-xl">
      {results.map((r) => {
        const { title, videoId, start, end, text } = r.payload;
        return (
          <div
            key={`${videoId}-${start}`}
            className="flex items-start gap-2 flex-col bg-yellow-500 rounded-xl border border-red-300 px-3 py-2 w-full"
          >
            <h1 className="text-lg sm:text-xl font-bold text-black wrap-break-word">
              {title}
            </h1>
            {text && (
              <p className="text-black/80 text-sm line-clamp-3 wrap-break-word">
                {text}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <button
                type="button"
                onClick={() => onPlay?.(start, videoId)}
                className="rounded bg-black text-green-300 text-sm text-center cursor-pointer px-4 h-10 whitespace-nowrap"
              >
                Play {formatTime(start)}
                {end ? ` – ${formatTime(end)}` : ""}
              </button>
              <a
                href={r.link}
                target="_blank"
                rel="noreferrer"
                className="text-black text-sm underline"
              >
                Open on YouTube
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ResponseSection;
