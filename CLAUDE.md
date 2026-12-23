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
- 舍我樓在 `js/buildings/shewo.js`，山洞口在 `gate.js`，廣電大樓工地在 `studio.js`，量體尺寸在 `data/buildings/shewo.json` 的 `model`。
- 程式在 `js/`，資料在 `data/`。要用本機伺服器開，不能直接雙擊 `index.html`。
- 改搜尋或資料後要跑 `node tests/search.mjs`。
- 使用者要求加快：相關步驟可以合併做完再回報，不必每一步停下來。

## 不可更動

- 搜尋行為不變。搬移 `find()` 等程式時，前後的查詢結果要一致。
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

## 手機效能

- `setPixelRatio(Math.min(window.devicePixelRatio, 2))`
- 靜止時不得重繪。例外：新介面（`island-test/`）的搜尋框開著時，校園以空拍視角持續環繞（2026-12-22 使用者要求）；選到教室或碰到地圖就要停，停下後重繪 0 次。
- 單棟不超過 60 draw calls、12 萬三角形。

## 資料

- 教室位置不知道時，`anchor` 填 `null`，不可猜。
- 目前只有 R601、R602、R603 有確切位置。R605、R607 的 OSM 隔間落在實景的中庭上，已改成只標樓層，原始座標留在 `osmOutline`。
- `reference/` 放實拍照片，已設為不進 Git。
