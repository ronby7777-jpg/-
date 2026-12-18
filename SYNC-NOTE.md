# GitHub 與排程交接

儲存庫 https://github.com/ronby7777-jpg/- ，分支 main。1.0 同步前基底為 6edd3131320c23b856225577e20444d339c2e56d（0.6）；最新提交應讀取遠端 main，不把此基底當成最新版本。

本機與遠端有獨立提交歷史。使用 GitHub 連接工具以最新遠端 tree 為基底、逐檔比對 blob SHA、建立 commit 並用 expected_sha 更新 main；禁止 force push。個人資訊、臨時設定檔與 .test-artifacts/ 不上傳。

1.0 功能及驗證見 PROGRESS.md、ACCEPTANCE.md、TEST-RESULTS.md。完成交付後暫停原「完成台灣環島遊戲並同步 GitHub」製作排程（id 6a8f4e0a-20ca-48c3-ae4c-a8daf02adf52），避免交付後重複修改。若重新開工，先讀上述文件與遠端狀態。不要啟用前景瀏覽器或修改游標；Pages 尚未啟用。
