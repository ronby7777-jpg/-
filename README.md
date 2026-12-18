# 島嶼迴圈：台灣環島 Roguelike

純前端像素動作遊戲，包含十個地區、故事與無盡模式。目前為 **0.4 開發版**，尚未通過原規格的全部實玩驗收。差異與剩餘工作見 [PROGRESS.md](PROGRESS.md)。

本版新增苗栗實體坡道與繞路、台北／台南連續捲動、嘉義三段前進戰鬥、地方食物、完整強化效果說明與特色語音回饋。

## 開始遊玩

直接以瀏覽器開啟 index.html，不需要安裝套件。也可在有 Node.js 的環境執行 `node serve.cjs`，再開啟 http://127.0.0.1:8765 。

WASD 移動；空白鍵攻擊／確定；左 Shift 技能；E 閃現；ESC 暫停。選單支援滑鼠，設定內可修改按鍵及音量。過場可按「略過演出」。音樂是原創合成旋律；彩蛋是瀏覽器合成語音，不是迷因原音。

## 測試與開發

`node tests/run.cjs` 執行 61 項測試，不需要安裝套件；有 npm 的環境也可用 npm test。測試為 Node 模擬 DOM／Canvas／音訊 API，不等同完整瀏覽器實玩驗收。測試紀錄見 [TEST-RESULTS.md](TEST-RESULTS.md)。

網址加上 `?debug=1` 顯示地區、波次、Boss、裝備、補血、無敵等工具；正常模式不顯示。

- config.js：內容資料與按鍵。
- combat.js：共用受擊目標、彈道、爆炸、強化套用。
- game.js：核心狀態、UI、輸入與一般繪圖。
- regions.js／journey.js：地區專屬機制。
- world.js：地形碰撞、坡道、繞路、路程與捲動相機。
- audio.js／music.js：音效與合成 BGM。
- feedback.js：強化說明、食物、語音字幕、大砲演出；替換原音的方法見 [assets/audio/README.md](assets/audio/README.md)。
- scenery.js／presentation.js：地標、角色與過場／結局演出。

## GitHub Pages

儲存庫為 https://github.com/ronby7777-jpg/- 。在 GitHub Settings → Pages 選主分支根目錄即可發布，入口 index.html，資源採相對路徑。此開發流程尚未替你啟用 Pages。

原儲存庫標題：`-8888999999999999999999999999999999999999999999999`
