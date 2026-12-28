import './style.css'
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision"

const button = document.querySelector("#camera_onoff_button")
const video = document.querySelector<HTMLVideoElement>("#camera_feed")
const errorMessage = document.querySelector("#error_message")
const skeleton = document.querySelector<HTMLCanvasElement>("#skeleton")
const ctx = skeleton?.getContext("2d") // brush for drawing

let stream: MediaStream | null = null
let landmarker: PoseLandmarker | null = null

//loading model for skeleton
const loadModel = async () => {
  const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm")
  landmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task"
    },
    runningMode: "VIDEO",
    numPoses: 1
  })
  console.log(landmarker)
}

loadModel()

// handling on/off camera
button?.addEventListener("click", async () => {
  if (stream){
    for (const track of stream.getTracks()){
      track.stop()
    }
    
    button.textContent = "Turn on camera"

    stream = null
    
    if(video){
      video.srcObject = null 
    }

  }else {

    try {
      stream = await navigator.mediaDevices.getUserMedia({video: true, audio: false})
      if (video) {
        video.srcObject = stream
      }
      button.textContent = "Turn off camera"
      if (errorMessage){
        errorMessage.textContent = ""
      }
    }
    catch(error){
      console.log(error)
      if (errorMessage){
        errorMessage.textContent = "Couldn't turn on the camera. Check that it's connected and allowed in your browser."
      }
    }
  }
})

//detect one frame
video?.addEventListener("loadeddata", () => {
  console.log("data loaded")
  detectPose(video)
})

//pose detection
function detectPose(video: HTMLVideoElement){
  if (!stream) return// is camera is off, don't run
  
  if (landmarker){
    const poseResult = landmarker.detectForVideo(video,performance.now())
    if(poseResult.landmarks.length > 0){
      const nose = poseResult.landmarks[0][0]// nose position
      if (skeleton && ctx){
        ctx.fillRect(nose.x*skeleton.width, nose.y*skeleton.height,5,5)
      }
    }
  }
  requestAnimationFrame(() => detectPose(video))
}