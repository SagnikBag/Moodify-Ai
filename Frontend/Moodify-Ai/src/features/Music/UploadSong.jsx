import React from "react";
import { useState } from "react";
import {uploadSong} from './services/music.api.js'


const UploadSong = () => {

  const [title,setTitle] = useState("");
  const [artist,setArtist] = useState("");
  const [audioFile,setAudioFile] = useState(null);
  const [coverImage,setCoverImage] = useState(null);
  const [mood,setMood] = useState("neutral");

  const handleSubmit = async (e)=>{
    e.preventDefault();

    if(!title.trim()){
      alert("Please enter song title");
      return
    }

    if(!audioFile){
      alert("Please select audio file")
    }

     console.log("Song Title:", title);
  console.log("Artist:", artist);
  console.log("Audio File:", audioFile);
  console.log("Cover Image:", coverImage);
  console.log("Mood:", mood);

  const formData = new FormData();

formData.append("title", title);
formData.append("artist", artist);
formData.append("audio", audioFile);

try{
  const response =await uploadSong(formData);

  console.log("Upload Response:", response);

  alert("song uploaded successfully!");
}catch(error){
  console.error("Upload Error:",error)

  alert(error.response?.data?.message || "Song upload failed")
}
  }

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

        <form className="flex flex-col gap-6"
        
        onSubmit={handleSubmit}>

          {/* Form fields will come here */}
         <div className="flex flex-col gap-2">

  <label className="text-sm font-medium text-zinc-300">
    Song Title
  </label>

  <input
    type="text"
    placeholder="Enter song title"
    value={title}
    onChange={(e)=>setTitle(e.target.value)}
    className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-purple-500"
  />

</div>

         <div className="flex flex-col gap-2">

  <label className="text-sm font-medium text-zinc-300">
    Artist Name
  </label>

  <input
    type="text"
    placeholder="Enter artist name"
    value={artist}
    onChange={(e)=>setArtist(e.target.value)}
    className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-purple-500"
  />

</div>

        <div className="flex flex-col gap-2">

  <label className="text-sm font-medium text-zinc-300">
    Audio File
  </label>

  <input
    type="file"
    accept="audio/*"
    
    onChange={(e)=>setAudioFile(e.target.files[0])}
    className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white"
  />

</div>
        <div className="flex flex-col gap-2">

  <label className="text-sm font-medium text-zinc-300">
    Cover Image
  </label>

  <input
    type="file"
    accept="image/*"
    onChange={(e)=>setCoverImage(e.target.files[0])}
    className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white"
  />

</div>
          <div className="flex flex-col gap-2">

  <label className="text-sm font-medium text-zinc-300">
    Select Song Mood
  </label>

  <select
    className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-purple-500"
  >
    <option value="">Choose song mood</option>
    <option value="happy">Happy 😊</option>
    <option value="sad">Sad 😢</option>
    <option value="angry">Angry 😠</option>
    <option value="neutral">Neutral 😐</option>
    <option value="relaxed">Relaxed 😌</option>
  </select>
  <button
  type="submit"
  className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition duration-200"
>
  Upload Song 🎵
</button>

</div>

        </form>

      </div>

    </div>
  );
};

export default UploadSong;
