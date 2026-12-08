import {FilesetResolver,FaceLandmarker} from "@mediapipe/tasks-vision"

export const createFaceLandmarker = async () =>{
    const vision = await FilesetResolver.forVisionTasks(
         "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    )

    const faceLandmarker = await FaceLandmarker.createFromOptions(
        vision,
        {
            baseOptions:{
                modelAssetPath:
                 "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            },
            runningMode: "VIDEO",
            numFaces:1,
            outputFaceBlendshapes:true
        }
    );
    return faceLandmarker;
}