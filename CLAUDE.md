# 世新教室 3D 地圖

給世新大學大一新生的找教室工具。輸入教室代碼，3D 畫面會飛到那一棟、亮起那一層。
GitHub：https://github.com/xuwei5820-human/shu-classroom-3d-map（公開）

請用繁體中文回覆。

## 目前狀態

- 正在做舍我樓（R＋S）的寫實化。計畫在 `docs/3D-realism-plan.md`，2026-12-22 已核准，第 8 節 4 題都採建議。
- 步驟 1～5 已完成（舍我樓外觀、山洞口、廣電大樓工地、周邊）。剩步驟 6：使用者用自己的手機實測。
- 其他 11 棟的外觀也已重做，在 `js/buildings/halls.js`；共用構件和色號在 `js/scene/massing.js`。
- 校園外的房屋在 `js/buildings/town.js` 和 `data/town.json`。只有 `near` 的照街景做，其他是推估。
- 校園外 700 公尺內的其他房屋、道路、河和山坡在 `js/buildings/surround.js`。資料 `data/surround.json` 由 `tools/build-surround.py` 產生，不要手改。
- 試院路兩側的店面、萊爾富和校外的新苑宿舍在 `js/buildings/street.js`，資料在 `data/street.json`。店名只放使用者確認還在的，倒掉或不確定的招牌留白。
- 傳播學院大門（兩道鐵門、字牌牆、圍牆）在 `js/buildings/commgate.js`，照 2025 年 4 月街景做。
- 試院路南側的圍牆、學校側門（萊爾富對面的機車出口）、試院路校門和操場球場在 `js/buildings/northwall.js`，照 2025 年街景做。
- 言論廣場的舍我爺爺（成舍我銅像）在 `js/buildings/statue.js`，模型 `data/statue.glb` 由 `tools/build-statue.py`（Blender 5）產生，不要手改。地標資料在 `data/campus.json` 的 `landmarks`，搜尋用 `findPlaces()`，不經過 `find()`；改了要跑 `node tests/places.mjs`。
- 銅像右邊的木平台、白色膜頂棚、往地下的車道，和通識大樓前的播客直播間、圓形遮棚在 `js/buildings/forum.js`，照 2026 年 9～12 月照片做。車道的洞是地面材質挖空的，範圍在 `data/campus.json` 的 `site.forum.pit`。
- 學校廣場的樹、石椅、涼亭、舞台和管院噴水雕塑在 `js/buildings/plaza.js`。
- 新介面 `island-test/` 是正式版；舊介面 `index.html` 保留，不加功能。兩個介面共用 `js/scene/index.js`，差別由 `app` 傳進去（`pad`、`cover`、`tour`、`sky`），改場景後兩個介面都要看過。
- 搜尋的關鍵字和推薦在 `js/suggest.js`（只有新介面用），改了要跑 `node tests/keywords.mjs`。
- 7-ELEVEN、郵局、摩斯、萊爾富、門外吃的店、影印店、提款機和噴水雕塑是「搜得到、不放標籤」的地點，資料在 `data/campus.json` 的 `site.places`（門口位置、視角、別名），改了一樣跑 `node tests/keywords.mjs`。提款機自己一筆，不寫在 7-ELEVEN 的說明裡（2026-12-25 使用者決定）。
- 行政大樓下層分三個檔，都由 `adfront.js` 呼叫：郵局門面、公告欄和階梯狀的牆在 `js/buildings/postoffice.js`（2024、2025 年街景）；7-ELEVEN 那排店面在 `seven.js`；東端紅磚附屬樓、電梯塔、公布欄牆和圖書館入口在 `annex.js`（2017 年街景）。
- 郵局那一排只畫郵局和 7-ELEVEN。喔A咖啡的位置不在那裡，不要畫；摩斯只留招牌，不另外加強（2026-12-25 使用者決定）。
- 帶路時藍點跟著人走（2026-12-28 使用者決定，取代原本的「只抓一次」）：判斷規則和門檻在 `island-test/follow.js` 的 `RULE`，持續定位是 `route.js` 的 `watch()`，3D 的藍點是 `js/scene/index.js` 的 `guide()`、`move()`。改了要跑 `node tests/follow.mjs`。人站著不動時不重繪。
- 冰水地圖：計算在 `island-test/water.js`，資料在 `data/water.json`，改了要跑 `node tests/water.mjs`。
- 分享預覽圖有白天、黃昏、晚上三張（`island-test/og-*.jpg`），由 Vercel 函式 `api/og.mjs` 依台灣時間選，改了要跑 `node tests/og.mjs`。主標用英文「Where's R602?」，網站標題維持中文（2026-12-25 使用者決定）。
- 「遇到問題？」回報（只有新介面）：檢查和送出在 `island-test/report.js`，表單畫面在 `island-test/ui.js` 的 `report()`，存在自己的 Firebase 專案 `shu-classroom-3d`（2026-12-27 使用者決定不和 SHU EATS 共用）。規則是 `firestore.rules`：誰都能送，從網站讀不到、改不了，只能在 Firebase 主控台看。改了要跑 `node tests/report.mjs`；改規則要先開模擬器跑 `node tests/report-rules.mjs`，再到主控台發布。學號、姓名是個人資料，不可抄進 repo。
- 時間、天氣和雨在 `island-test/` 的 `dashboard.js`、`clock.js`、`weather.js`、`rain.js`，改了要跑 `node tests/weather.mjs`。
- 舍我樓在 `js/buildings/shewo.js`，中庭（外梯、拱廊、花園）在 `shewo-court.js`，穿廊、南面正門和海報廊在 `shewo-front.js`，山洞口在 `gate.js`，廣電大樓工地在 `studio.js`，量體尺寸在 `data/buildings/shewo.json` 的 `model`。
- 程式在 `js/`，資料在 `data/`。要用本機伺服器開，不能直接雙擊 `index.html`。
- 改搜尋或資料後要跑 `node tests/search.mjs`。
- 使用者要求加快：相關步驟可以合併做完再回報，不必每一步停下來。

## 不可更動

- `find()` 的查詢結果不變，搬移時前後要一致。關鍵字和推薦加在 `find()` 外面（2026-12-23 使用者決定），清單在 `docs/search-keywords.md`。
- 保留 OpenStreetMap 授權標示和「學生自製，非官方」。

## 視覺規範

- 有照片、影片或街景可以看，就照著做，不要自己假設。OSM 和照片不一致時，以照片為準。
- 1 unit = 1 meter。圖上讀不出的尺寸用畫面比例換算，並註明是估計。
- 不描摹 Google Maps 或 Google Earth 的畫面，只能拿來肉眼核對。
- FOV 36–42°（手機的地面視角以面板上方看得到的範圍計算）。
- 禁止：粉彩或高飽和色、單一方塊當大樓、棒棒糖樹、平面貼圖當窗戶。
- 只用 `MeshStandardMaterial`，材質集中管理、共用。
- 色彩貼圖用 `SRGBColorSpace`；roughness、bump 用 `NoColorSpace`。
- 重複物件用 `InstancedMesh`。
- 近看才看得到的小東西（海報、桌椅、欄杆細桿）用 `Kit` 的 `detail(x,z,距離)` 另開一份，離太遠就不畫。

## 手機效能

- `setPixelRatio(Math.min(window.devicePixelRatio, 2))`
- 靜止時不得重繪。例外：新介面（`island-test/`）的搜尋框開著時，校園以空拍視角持續環繞（2026-12-22 使用者要求）；選到教室或碰到地圖就要停，停下後重繪 0 次。
- 單棟不超過 60 draw calls、12 萬三角形。
- 整個畫面的三角形上限：手機 35 萬、電腦 48 萬（2026-12-23 使用者決定，原本是 30 萬和 40 萬）。

## 資料

- 教室位置不知道時，`anchor` 填 `null`，不可猜。
- 目前只有 R601、R602、R603 有確切位置。R605、R607 的 OSM 隔間落在實景的中庭上，已改成只標樓層，原始座標留在 `osmOutline`。
- `reference/` 放實拍照片，已設為不進 Git。
