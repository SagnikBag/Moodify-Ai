import React, { useRef, useState,useEffect } from "react";

const MoodDetection = () => {
  const videoRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [error, setError] = useState("");
  const [faceDetected,setFaceDetected] = useState(false);
  const [facialExpression, setFacialExpression] = useState("Unknown");
  const [detectedMood, setDetectedMood] = useState("Unknown");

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
  const detectFace = ()=>{
    const video = videoRef.current;
    const faceLandmarker = faceLandmarker.current;

    if(!video || !faceLandmarker){
      return;
    }

    if(video.readyState >=2) {
      const results = faceLandmarker.detectForVideo(
        video,
        performance.now()

      );

      const hasFace = results.faceLandmarks.length>0;

      setFaceDetected(hasFace);

      if(hasFace){
        console.log("Face Detected!");
      }else{
        console.log("No face Detected")
      }

      if(results.faceLandmarks.length > 0){
        console.log("Face Detected!");
        console.log("Face Landmarks:", results.faceLandmarks)
      }else{
        console.log("No Face Detected")
      }
    }

    const results = faceLandmarker.detectForVideo(
  video,
  performance.now()
);

console.log("Blendshapes:", results.faceBlendshapes);
if (results.faceBlendshapes.length > 0) {
  const categories = results.faceBlendshapes[0].categories;

  const smileLeft =
    categories.find(item => item.categoryName === "mouthSmileLeft")?.score || 0;

  const smileRight =
    categories.find(item => item.categoryName === "mouthSmileRight")?.score || 0;

  const smileScore = (smileLeft + smileRight) / 2;

  if (smileScore > 0.5) {
     setFacialExpression("Smiling 😊");
  setDetectedMood("Happy");
} else {
  setFacialExpression("Neutral Expression 😐");
  setDetectedMood("Neutral");
}
}
}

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
</div>
  );
};

export default MoodDetection;
