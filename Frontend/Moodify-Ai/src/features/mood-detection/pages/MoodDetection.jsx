
import React, { useRef, useState } from "react";

const MoodDetection = () => {
  const videoRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [error, setError] = useState("");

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
    </div>
  );
};

export default MoodDetection;
