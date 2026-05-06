# class `PlayableVideoEncoder`

動画のフレームとなる`ImageBitmap`を順番に受け取り、mediabunnyの機能によって動画の`Blob`を作成する。

## fields

少なくとも以下のフィールドを持つ。

- `output: Output`
- `bitmapSource: VideoSampleSource`

## constructor

```ts
constructor(private image: ImageBitmap, fps: number)
```

- 出力する動画の縦横の画素数は、`image`と等しくなる。
- 出力する動画のfpsは、`fps`と等しくなる。

## method `init`

```ts
async init()
```

- 以下の要件を満たす動画を作成するために、フィールド`output`, フィールド`bitmapSource`を初期化する。
  - fast start形式のMP4
  - 圧縮方式はAVC
  - ビットレートは高くする

## method `addFrame`

```ts
async addFrame(image: ImageBitmap)
```

- 引数`image`の画像を、作成中の動画の末尾に追加する。
  - 画像のサイズが動画のサイズと一致しない場合、画像を`resizeQuality: 'high'`でリサイズしてから追加する。
- 各画像は、コンストラクタに与えられた`fps`の逆数秒だけ表示される。

## method `finalize`

```ts
async finalize(): Blob
```

- 作成中の動画から、video/mp4形式の`Blob`を作成し、返す。

## method `close`

```ts
close();
```

- フィールドのメモリ領域を解放する。
