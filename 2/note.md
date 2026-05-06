mediabunnyに依存する関数は...

- getOrCreateState
  - mapを引くだけで、mediabunnyを使っているとは言い難い
- createAudioDecoder
  - mediabunnyの`AudioDecoder`を作っている
- self.onmessage
  - ファイル内で定義されたロジックが主
- handleConfigure
  - `Input`, `EncodedPacketSink`を初期化している
  - ノイズが多すぎる
- handlePreseek
  - `EncodedPacketSink.getKeyPacket`を呼び出している
  - やっぱりノイズが多い
- handleIterate
  - `EncodedPacketSink.getKeyPacket`, `EncodedPacketSink.packets`を使用
- dispose
  - null代入するだけ

スライシングした方がいいか。
