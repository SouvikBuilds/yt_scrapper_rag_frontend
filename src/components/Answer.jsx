import React from "react";

const Answer = ({ result }) => {
  if (!result) return null;

  if (!result.covered) {
    return (
      <div className="flex items-start flex-col gap-2 w-full max-w-xl">
        <h1 className="text-lg sm:text-xl font-bold text-yellow-500">ANSWER</h1>
        <p className="text-red-400 text-sm break-words">
          {result.message || "Topic is not covered in this playlist"}
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-start flex-col gap-2 w-full max-w-xl">
      <h1 className="text-lg sm:text-xl font-bold text-yellow-500">ANSWER</h1>
      <p className="text-green-300 text-sm break-words">
        {result.answer || "Relevant clips found below."}
      </p>
    </div>
  );
};

export default Answer;
