# makeOutputWithCleanup

```ts
const makeOutputWithCleanup = <T extends OutputFormat, U extends Target>(
	options: OutputOptions<T, U>,
): {output: Output<T, U>; [Symbol.dispose]: () => void}
```

- 引数`options`から`Output`インスタンスを作成し、オブジェクトにラップして返す。
- `[Symbol.dispose]`を使用して、このオブジェクトがスコープを外れた時に、自動的にメモリを解放する

# makeVideoSampleSourceCleanup

```ts
const makeVideoSampleSourceCleanup = (
	encodingConfig: VideoEncodingConfig,
): {
	videoSampleSource: VideoSampleSource;
	[Symbol.dispose]: () => void;
}
```

- 引数`encodingConfig`から`VideoSampleSource`インスタンスを作成し、オブジェクトにラップして返す。
- `[Symbol.dispose]`を使用して、このオブジェクトがスコープを外れた時に、自動的にメモリを解放する
