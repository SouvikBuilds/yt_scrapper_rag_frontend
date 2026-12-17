import React, { useState } from "react";
import { getErrorMessage, searchTopic } from "../api/api.js";

const SearchSection = ({ playlistId, onResult }) => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!playlistId) {
      setError("Enter a playlist link above first.");
      return;
    }
    if (!query.trim()) {
      setError("Enter a topic to search.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const { data } = await searchTopic(query.trim(), playlistId);
      onResult?.(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSearch} className="flex items-start gap-3 flex-col">
      <label htmlFor="search_topic" className="text-gray-500 text-xl font-semibold">
        ENTER TOPIC TO SEARCH
      </label>

      <div className="flex items-center justify-center gap-5">
        <input
          type="text"
          id="search_topic"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Prim's algorithm"
          className="text-2xl w-xl text-white px-3 py-1 rounded focus:ring border border-gray-400"
        />

        <button
          type="submit"
          disabled={loading}
          className="min-w-20 h-10 px-3 flex items-center justify-center rounded bg-red-600 cursor-pointer text-xl text-white font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </div>

      {error && <p className="text-red-400 text-md">{error}</p>}
    </form>
  );
};

export default SearchSection;
