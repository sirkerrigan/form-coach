import './style.css'

const button = document.querySelector("#camera_onoff_button")
const video = document.querySelector<HTMLVideoElement>("#camera_feed")

let stream: MediaStream | null = null


button?.addEventListener("click", async () => {
  if (stream){
    for (const track of stream.getTracks()){
      track.stop()
    }
    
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
      console.log(stream)
    }
    catch(error){
      console.log(error)
    }
  }
})