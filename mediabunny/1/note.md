# コード分析

```ts
new VideoSampleSource({
  codec: "avc",
  bitrate: QUALITY_HIGH,
});
```

Codecとはデータの圧縮技術のこと。
H.264 = AVCは現在の動画圧縮のデファクトスタンダード。
コード中のコメントによると、AVCにおいて動画の横・縦の画素数はともに偶数である必要がある。

ビットレートは動画の品質に繋がる。1の実装では、5段階中2番目のビットレートを選択している。

```ts
new Mp4OutputFormat({
  fastStart: "in-memory",
});
```

https://mediabunny.dev/api/IsobmffOutputFormatOptions

Fast Startはメタデータをファイルの最初に配置する手法。
中でも`'in-memory'`は全データをメモリ中に保持する形式。
他のオプションとして、fast startしない`false`や、fmp4にする`'fragmented'`がある。
fast startするものでも、データの一部をストレージ上に保持する`'reserve'`もある。

# テスト作成に際して

- 圧縮技術は機能要求として伝えるべき
- fast startの実行も伝えるべき
  - in-memoryまで指定するのは想定シナリオから離れる
