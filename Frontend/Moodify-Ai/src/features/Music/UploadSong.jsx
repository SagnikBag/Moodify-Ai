
import React from "react";

const UploadSong = () => {

  console.log("UploadSong rendered");
  return (
    <div className="max-w-3xl mx-auto">

      <h1 className="text-3xl font-bold text-white mb-2">
        Upload Your Music 🎵
      </h1>

      <p className="text-zinc-400 mb-8">
        Add your favourite songs to your personal music library.
      </p>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">

        <form className="flex flex-col gap-6">

          {/* Form fields will come here */}

        </form>

      </div>

    </div>
  );
};

export default UploadSong;
