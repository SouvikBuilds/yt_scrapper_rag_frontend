import React, { useState } from "react";
import Navbar from "./Navbar.jsx";
import PlaylistLink from "./PlaylistLink.jsx";
import SearchSection from "./SearchSection.jsx";
import Answer from "./Answer.jsx";
import ResponseSection from "./ResponseSection.jsx";
import Video from "./Video.jsx";
import { getPlaylistId } from "../api/api.js";

const Home = () => {
  const [playlistUrl, setPlaylistUrl] = useState("");
  // Search result from POST /search: { covered, answer, results, message }
  const [searchResult, setSearchResult] = useState(null);
  const [player, setPlayer] = useState({
    videoId: null,
    start: 0,
    autoplay: false,
  });

  // A playlist ingested earlier can be searched without ingesting again
  const playlistId = getPlaylistId(playlistUrl);

  const playAt = (ts, videoId = player.videoId) =>
    setPlayer({ videoId, start: ts, autoplay: true });

  const handleSearchResult = (data) => {
    setSearchResult(data);
    // Cue up the best match, but don't autoplay it
    const top = data?.results?.[0];
    if (data?.covered && top) {
      setPlayer({
        videoId: top.payload.videoId,
        start: top.payload.start,
        autoplay: false,
      });
    }
  };

  return (
    <div className="p-12 w-full">
      <Navbar />

      <div className="mt-10 grid grid-cols-1 xl:grid-cols-2 gap-12 items-start">
        {/* Left: inputs + results */}
        <div className="flex flex-col gap-10 min-w-0">
          <PlaylistLink
            playlistUrl={playlistUrl}
            setPlaylistUrl={setPlaylistUrl}
          />
          <SearchSection
            playlistId={playlistId}
            onResult={handleSearchResult}
          />
          {searchResult && <Answer result={searchResult} />}
          {searchResult?.covered && (
            <ResponseSection
              results={searchResult.results}
              onPlay={playAt}
            />
          )}
        </div>

        {/* Right: player, stays in view while scrolling results */}
        <div className="xl:sticky xl:top-12 flex flex-col gap-3">
          <h2 className="text-xl font-bold text-yellow-500">NOW PLAYING</h2>
          <Video
            videoId={player.videoId}
            start={player.start}
            autoplay={player.autoplay}
          />
        </div>
      </div>
    </div>
  );
};

export default Home;
