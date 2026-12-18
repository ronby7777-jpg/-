# GitHub 與排程交接

儲存庫：https://github.com/ronby7777-jpg/- ，分支 main。遠端 README 保留原有儲存庫標題並加入遊戲說明。

0.4 批次同步前讀取的遠端基底為 17adab0706892ad45892041705feef5fbc8d5c42（0.3）。同步採建立完整變更 tree、建立單一 commit，再以 expected_sha 檢查移動 main；保留遠端其他檔案，不強制推送。最新提交以 GitHub main 的實際指向為準，後續工作必須重新讀取，不可將本段基底當成最新提交。

本機 origin 已設定為該儲存庫，但命令列 git fetch 因 github.com DNS 解析失敗，尚未連接本機與遠端提交歷史。兩邊目前有獨立歷史；後續先讀取遠端變更並安全整合，禁止直接 force push。GitHub 連接工具可讀寫檔案，不受這次命令列 DNS 問題影響。

已建立本對話的本機 heartbeat 排程 6a8f4e0a-20ca-48c3-ae4c-a8daf02adf52，四小時間隔，共三次，補齊核心前三關、其餘內容、集中驗收。必須讀取最新 SPEC.md 與 PROGRESS.md，完成後停止。執行取決於本機排程環境可用；不要把排程設定成功描述成遊戲已完成。
