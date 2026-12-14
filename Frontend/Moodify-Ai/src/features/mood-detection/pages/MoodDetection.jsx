import React, { useRef, useState,useEffect } from "react";
import { getAllSongs } from "../../Music/services/music.api.js";
import { createFaceLandmarker } from "../../mood-detection/pages/service/facedetection.js";

const MoodDetection = () => {
  const videoRef = useRef(null);
  const faceLandmarkerRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [error, setError] = useState("");
  const [faceDetected,setFaceDetected] = useState(false);
  const [facialExpression, setFacialExpression] = useState("Unknown");
  const [detectedMood, setDetectedMood] = useState("Unknown");

  const [songs, setSongs] = useState([]);
  const [loadingSongs, setLoadingSongs] = useState(true);
  const [recommendedSongs, setRecommendedSongs] = useState([]);


  useEffect(() => {
  let isMounted = true;

  const loadModel = async () => {
    try {
      const model = await createFaceLandmarker();

      if (!isMounted) {
        model.close();
        return;
      }

      faceLandmarkerRef.current = model;

      console.log("Face Detection Model Ready!");
    } catch (error) {
      console.error("Model Loading Error:", error);
      setError("Failed to load AI model.");
    }
  };

  loadModel();

  return () => {
    isMounted = false;
    faceLandmarkerRef.current?.close();
  };
}, []);
  useEffect(() => {
  const fetchSongs = async () => {
    try {
      const response = await getAllSongs();

      console.log("Mood Detection Songs:", response);

      setSongs(response.songs || []);
    } catch (error) {
      console.error("Failed to load songs:", error);
    } finally {
      setLoadingSongs(false);
    }
  };

  fetchSongs();
}, []);

useEffect(() => {
  if (detectedMood === "Unknown") {
    setRecommendedSongs([]);
    return;
  }

  const matchingSongs = songs.filter(
    (song) => song.finalMood === detectedMood.toLowerCase()
  );

  setRecommendedSongs(matchingSongs);

  console.log("Recommended Songs:", matchingSongs);
}, [detectedMood, songs]);
  const startCamera = async () => {
    try {
      setError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      videoRef.current.srcObject = stream;
      setCameraOn(true);

    } catch (error) {
      console.log("Camera Error:", error);
      setError("Unable to access camera. Please allow camera permission.");
    }
  };
  const stopCamera = () => {
  const stream = videoRef.current?.srcObject;

  if (stream) {
    stream.getTracks().forEach((track) => {
      track.stop();
    });

    videoRef.current.srcObject = null;
  }

  setCameraOn(false);
  };
const recommendSongs = (mood) => {
  const matchingSongs = songs.filter(
    (song) => song.finalMood === mood.toLowerCase()
  );

  setRecommendedSongs(matchingSongs);

  console.log("Recommended Songs:", matchingSongs);
};

const detectFace = () => {
  const video = videoRef.current;
  const faceLandmarker = faceLandmarkerRef.current;

  if (!video || !faceLandmarker) return;

  if (video.readyState < 2) return;

  const results = faceLandmarker.detectForVideo(
    video,
    performance.now()
  );

  const hasFace = results.faceLandmarks.length > 0;

  setFaceDetected(hasFace);

  // If no face is detected
  if (!hasFace) {
    setFacialExpression("Unknown");
    setDetectedMood("Unknown");
    return;
  }

  console.log("Face Detected!");
  console.log("Face Landmarks:", results.faceLandmarks);

  // Get facial expression scores
  if (results.faceBlendshapes.length > 0) {
    const categories = results.faceBlendshapes[0].categories;

    const getScore = (name) =>
      categories.find(
        (item) => item.categoryName === name
      )?.score || 0;

    const smileScore =
      (getScore("mouthSmileLeft") +
        getScore("mouthSmileRight")) / 2;

    const frownScore =
      (getScore("mouthFrownLeft") +
        getScore("mouthFrownRight")) / 2;

    const browDownScore =
      (getScore("browDownLeft") +
        getScore("browDownRight")) / 2;

    const mouthPressScore =
      (getScore("mouthPressLeft") +
        getScore("mouthPressRight")) / 2;

    // Experimental expression rules
    if (smileScore > 0.5) {
      setFacialExpression("Smiling 😊");
      setDetectedMood("Happy");

    } else if (frownScore > 0.5) {
      setFacialExpression("Frowning 😟");
      setDetectedMood("Sad");
    } else if (
      browDownScore > 0.5 &&
      mouthPressScore > 0.5
    ) {
      setFacialExpression("Angry Expression 😠");
      setDetectedMood("Angry");

    } else {
      setFacialExpression("Neutral Expression 😐");
      setDetectedMood("Neutral");
      
    }
  }
};

  useEffect(() => {
  let animationId;

  const detectLoop = () => {
    if (cameraOn && faceLandmarkerRef.current) {
      detectFace();
    }

    if (cameraOn) {
      animationId = requestAnimationFrame(detectLoop);
    }
  };

  if (cameraOn) {
    animationId = requestAnimationFrame(detectLoop);
  }

  return () => {
    cancelAnimationFrame(animationId);
  };
}, [cameraOn]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <h1 className="text-3xl font-bold">
        AI Mood Detection 🎭
      </h1>

      <p className="text-zinc-400 mt-3">
        Let AI detect your facial expression using your webcam.
      </p>

      <div className="mt-8 bg-zinc-900 p-6 rounded-xl">
        <h2 className="text-xl font-semibold mb-4">
          Camera Preview
        </h2>

        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full max-w-xl rounded-lg bg-black"
        />
<button
  onClick={cameraOn ? stopCamera : startCamera}
  className="mt-5 bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-lg"
>
  {cameraOn ? "Stop Camera" : "Start Camera"}
</button>

        {error && (
          <p className="text-red-400 mt-3">{error}</p>
        )}
      </div>
      <div className="mt-5 p-4 bg-zinc-800 rounded-lg">
  <h3 className="text-lg font-semibold">
    Face Detection Status
  </h3>
 

  {cameraOn ? (
    faceDetected ? (
      <p className="text-green-400 mt-2">
        Face Detected! 😊
      </p>
    ) : (
      <p className="text-yellow-400 mt-2">
        No Face Detected
      </p>
    )
  ) : (
    <p className="text-zinc-400 mt-2">
      Camera is Off
    </p>
  )}
</div>

<p className="text-purple-400 mt-3">
  Facial Expression: {facialExpression}
</p>

<p className="text-green-400 mt-3">
  Detected Mood: {detectedMood}
</p>
<div className="mt-8 bg-zinc-900 p-6 rounded-xl">
  <h2 className="text-2xl font-bold mb-4">
    Recommended Songs 🎵
  </h2>

  {loadingSongs ? (
    <p className="text-zinc-400">
      Loading songs...
    </p>
  ) : recommendedSongs.length === 0 ? (
    <p className="text-zinc-400">
      No matching songs found.
    </p>
  ) : (
    <div className="flex flex-col gap-4">
      {recommendedSongs.map((song) => (
        <div
          key={song._id}
          className="bg-zinc-800 p-4 rounded-lg"
        >
          <h3 className="text-white font-semibold">
            {song.title}
          </h3>

          <p className="text-zinc-400">
            {song.artist}
          </p>

          <span className="text-green-400 text-sm">
            {song.finalMood}
          </span>
        </div>
      ))}
    </div>
  )}
</div>
</div>
  );
};

export default MoodDetection;
