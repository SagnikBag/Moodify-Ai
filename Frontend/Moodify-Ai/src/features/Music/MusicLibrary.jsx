import React,{useState,useEffect} from "react";
import { getAllSongs } from "./services/music.api";


const MusicLibrary = () => {

  const [songs,setSongs] = useState([]);
  const [loading,setLoading] = useState(true);
  const [currentSong,setCurrentSong] = useState(null)
  

  useEffect(()=>{
    const fetchSongs = async() =>{
      try {
        const response = await getAllSongs();

        console.log("Songs:",response)

        setSongs(response.songs);
      }catch(error){
        console.error("Failed to fetch songs:",error)
      }finally{
        setLoading(false)
      }
    }

    fetchSongs()
  },[])
  return (
    
    <>
    {loading ? (
  <p className="text-zinc-400 mt-6">
    Loading songs...
  </p>
) : songs.length === 0 ? (
  <p className="text-zinc-400 mt-6">
    No songs found. Upload your first song!
  </p>
) : (
  <p className="text-green-400 mt-6">
    Total Songs: {songs.length}
  </p>
)}
<div className="mt-6">
  <p className="text-green-400 mb-4">
    Total Songs: {songs.length}
  </p>

  <div className="flex flex-col gap-4">
    {songs.map((song) => (
      <div
        key={song._id}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"
      >
        <h2 className="text-white text-lg font-semibold">
          {song.title}
        </h2>

        <p className="text-zinc-400">
          {song.artist}
        </p>
       <div className="mt-3">
  <span
    className={`px-3 py-1 rounded-full text-sm font-medium ${
      song.suggestedMood === "happy"
        ? "bg-green-500/20 text-green-400"
        : song.suggestedMood === "sad"
        ? "bg-blue-500/20 text-blue-400"
        : song.suggestedMood === "angry"
        ? "bg-red-500/20 text-red-400"
        : "bg-zinc-500/20 text-zinc-400"
    }`}
  >
    {song.suggestedMood === "happy"
      ? "😊 Happy"
      : song.suggestedMood === "sad"
      ? "😢 Sad"
      : song.suggestedMood === "angry"
      ? "😠 Angry"
      : "😐 Neutral"}
  </span>
</div>
        <button
            onClick={() => setCurrentSong(song._id)}
            className="mt-3 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
          >
          Play
        </button>
        {currentSong === song._id && (
  <audio
    src={song.audioUrl}
    controls
    autoPlay
    className="mt-3 w-full"
  />
)}
      </div>
    ))}
  </div>
</div>
    </>
  
  );
  
};

export default MusicLibrary;