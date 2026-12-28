import './style.css'

const button = document.querySelector("#camera_onoff_button")
const video = document.querySelector<HTMLVideoElement>("#camera_feed")

button?.addEventListener("click", async () => {
    const stream = await navigator.mediaDevices.getUserMedia({video: true, audio: false})
    if (video) {
      video.srcObject = stream
    }
    console.log(stream)
  })