# PWA + GitHub Pages

## アプリを入れる
1. `index.html` の「PWA設定 ここから〜ここまで」を、自分のHTMLの `<head>` に貼る(元の viewport 指定は消す)。
2. そのHTMLを `index.html` として、このフォルダのファイルと同じ場所に置く。
3. アプリ名「マイアプリ」を `index.html` と `manifest.webmanifest` で書き換える。
4. アイコンを変える場合は、同じファイル名・サイズのPNGで差し替える。

自分のファイルへのリンクは `/style.css` ではなく `style.css` のような相対パスにする。

## 公開する
1. GitHubでリポジトリを作り、全ファイルを一番上の階層にアップロードする。
2. Settings → Pages → Source「Deploy from a branch」→ `main` / `/(root)` → Save。
3. 数分後、`https://ユーザー名.github.io/リポジトリ名/` で開ける。

## ホーム画面に追加する
- iPhone: Safariで開き、共有 → ホーム画面に追加
- Android: Chromeで開き、メニュー → ホーム画面に追加

追加後、一度オンラインで起動するとオフラインでも使える。
