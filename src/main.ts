import './style.css'
import { FilesetResolver, PoseLandmarker, type NormalizedLandmark } from "@mediapipe/tasks-vision"

const button = document.querySelector("#camera_onoff_button")
const video = document.querySelector<HTMLVideoElement>("#camera_feed")
const errorMessage = document.querySelector("#error_message")
const skeleton = document.querySelector<HTMLCanvasElement>("#skeleton")
const pen = skeleton?.getContext("2d") // brush for drawing

let stream: MediaStream | null = null
let landmarker: PoseLandmarker | null = null

//loading model for skeleton
const loadModel = async () => {
  const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm")
  landmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task"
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

    clearSkeleton()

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

  if(skeleton){
    skeleton.width = video.videoWidth
    skeleton.height = video.videoHeight
  }
  detectPose(video)
})

//pose detection
function detectPose(video: HTMLVideoElement){
  if (!stream || !(skeleton && pen)) return// is camera is off or no (skeleton and brush), don't run
  
  clearSkeleton()
  
  if (landmarker){
    const poseResult = landmarker.detectForVideo(video,performance.now())

    if(poseResult.landmarks.length > 0){
      const points = poseResult.landmarks[0]// body points position
      
      drawSkeleton(points)
    }
  }
  requestAnimationFrame(() => detectPose(video))
}

function drawSkeleton(points: NormalizedLandmark[]){
  if (pen && skeleton){
    for(let point of points){
      pen.fillRect(point.x*skeleton.width, point.y*skeleton.height,5,5)// draw square on points
    }

    for(const pair of PoseLandmarker.POSE_CONNECTIONS){ //connect dots with lines POSE_CONNECTIONS is a list of dots that need to be connected
      const from = points[pair.start]// POSE_CONNECTIONS doesn't have coordinates, just the numbers of points
      const to = points[pair.end]
      pen.beginPath()
      pen.moveTo(from.x*skeleton.width, from.y*skeleton.height)
      pen.lineTo(to.x*skeleton.width, to.y*skeleton.height)
      pen.stroke()
    }
  }
}

function clearSkeleton(){
  if (pen && skeleton){
    pen.clearRect(0,0,skeleton.width,skeleton.height)
  }
}