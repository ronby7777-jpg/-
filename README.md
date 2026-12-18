# 島嶼迴圈：台灣環島 Roguelike

**1.0 第一版**。純 HTML、CSS、JavaScript 與 Canvas 的像素動作遊戲：十地區、九 Boss、故事與無盡模式，八武器、十四增益及十技能。原創像素素材與合成音樂均由專案程式產生，不依賴後端或外部套件。

## 開始遊玩

直接用桌面瀏覽器開啟 index.html。或安裝 Node.js 後執行 `node serve.cjs`，開啟 http://127.0.0.1:8765 。GitHub Pages 版本也使用相對路徑。

- WASD 移動／選擇；空白鍵攻擊／確定；左 Shift 技能；E 閃現；ESC 暫停／返回。
- 過場可略過；每波完成選一張強化卡，台南選兩次。故事於金門結束，無盡保留進度回基隆。
- 設定可改鍵、分別調整整體／BGM／音效並保存；選單亦支援滑鼠。失焦自動暫停。
- 暫停時可展開已取得增益說明。台南攻擊鍵暫時改為喝水，新竹須以閃現跨平台。
- 手槍每次按下射一發，沒有射擊冷卻或連點頻率上限。

音樂與音效是原創合成音訊。警察、火雞及「你在哭嗎」使用 zh-TW 合成語音／字幕，**不是迷因原音**；替換方法見 [音訊說明](assets/audio/README.md)。

## 驗證與開發

| 指令 | 用途 |
| --- | --- |
| `node tests/run.cjs` | 85 項機制、介面及呈現回歸 |
| `node tests/browser.cjs` | 10 組實際 Chromium 檢查 |
| `node tests/browser.cjs --campaign` | 14 組，含正常故事及正常三輪無盡 |
| `node tests/campaign-matrix.cjs` | 五種種子正常故事及正常三輪無盡 |
| `node tests/encounters.cjs` | 九 Boss 各用三心、雨傘、無增益／技能獨立開戰 |
| `node tests/campaign.cjs` | 無敵診斷故事與三輪無盡 |

瀏覽器測試需 Node.js 24 與 Chrome／Edge／Chromium。可用 `CHROME_BIN` 指定執行檔；使用獨立、靜音、無視窗設定檔，不操作桌面滑鼠。結果與截圖寫入 .test-artifacts/，不提交臨時檔案；已確認證據保留於 tests/evidence/。

全流程控制器採固定 50 ms 步長，實際移動、攻擊與選卡，沒有改血量或直接呼叫通關。這些是自動測試，**不等於人工難度與聽感驗收**。方法、限制及結果見 [TEST-RESULTS.md](TEST-RESULTS.md)，逐項交付對照見 [ACCEPTANCE.md](ACCEPTANCE.md)。

網址加 `?debug=1` 開啟地區／波次／Boss、裝備、補血、無敵、加速、重建與碰撞框工具；正常網址不顯示。可先開啟碰撞框，再選 Boss、略過演出並出發。

## 原始碼結構

- config.js：地區、裝備、效果說明、波次與主要調整參數。
- game.js／main.js：遊戲狀態、波次、更新與啟動。
- player.js／combat.js：玩家傷害、武器、技能、彈道與目標判定。
- input.js／ui.js／debug.js：鍵盤、設定、選卡及開發者工具。
- regions.js／journey.js／world.js：地區 AI、Boss、警示、地形與路程。
- renderer.js／scenery.js／presentation.js／icons.js：Canvas、地標、四向人物、過場與像素圖示。
- audio.js／music.js／feedback.js：音量、音效、音樂、字幕與戰鬥回饋。

## GitHub Pages

儲存庫：[ronby7777-jpg/-](https://github.com/ronby7777-jpg/-)。到 Settings → Pages，選 Deploy from a branch，分支 main、資料夾 / (root)，儲存後等 GitHub 完成部署。入口為 index.html。專案沒有替你啟用 Pages，也不需要提交 .test-artifacts/ 或本機設定檔。

目前交付採簡潔一致的原創像素美術。沒有外部素材授權或下載需求；語音包則由玩家瀏覽器提供。

原儲存庫標題：`-8888999999999999999999999999999999999999999999999`
