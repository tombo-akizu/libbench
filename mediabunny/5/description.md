# addVideoSampleAndCloseFrame

```ts
const addVideoSampleAndCloseFrame = async (
	frameToEncode: VideoFrame,
	videoSampleSource: VideoSampleSource,
) => void
```

- 引数`frameToEncode`が持つ動画の断片を、引数`videoSampleSource`に追加する

# addAudioSample

```ts
const addAudioSample = async (
	audio: AudioData,
	audioSampleSource: AudioSampleSource,
) => void
```

- 引数`audio`が持つ音声の断片を、引数`audioSampleSource`に追加する
