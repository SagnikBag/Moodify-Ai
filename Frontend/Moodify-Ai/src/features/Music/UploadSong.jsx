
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
          <div>
            <label>
              Song Title
            </label>

            <input 
            type="text"
            placeholder="Enter song title"
            className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-purple-500"
             />
          </div>

          <div>
            <label>
              Atirst Name
            </label>
            <input 
            type="text"
            placeholder="Enter atirst name"
            className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-purple-500" />
          </div>

          <div>
            <label>
              Audio File
            </label>
            <input 
            type="text"
            accept="audio/*"
            className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white" />
          </div>

          <div>
            <label>
              Cover Image
            </label>
            <input 
            type="text"
            accept="image/*"
            className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white" />
          </div>

          <div>
            <label>
              Select Song Mood
            </label>
            <select  className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-purple-500">
              <option value="">Choose Song mood</option>
              <option value="happy">Happy</option>
              <option value="sad">Sad</option>
              <option value="angry">angry</option>
              <option value="neutral">neutral</option>
            </select>
          </div>

        </form>

      </div>

    </div>
  );
};

export default UploadSong;
