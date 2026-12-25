# 世新教室 3D 地圖

給世新大一新生用的找教室工具。輸入課表上的代碼，例如 `R602`，畫面會飛到那一棟、亮起那一層，並告訴你怎麼走。

學生自製，不是世新大學的官方服務。

## 使用方式

直接開網址：**https://shu-classroom-3d-map.vercel.app/**

新介面是正式版。舊介面保留，不再加功能。兩個介面用同一份大樓模型和 3D 場景：

| 介面 | 位置 | 特色 |
|---|---|---|
| 新介面（正式版） | `island-test/`，網址打開就是 | 以手機為主，可以從目前位置帶路到大樓旁邊，搜尋認得俗稱和各種打法 |
| 舊介面 | `index.html` | 可以按樓層瀏覽，附 Google 街景連結 |

要在自己的電腦上開，不需要編譯，但不能直接雙擊 `index.html`，要用本機伺服器。在這個資料夾執行：

```
python -m http.server 8000 --bind 127.0.0.1
```

再用瀏覽器開 `http://127.0.0.1:8000/island-test/`（新介面）或 `http://127.0.0.1:8000`（舊介面）。頁面會從網路載入 three.js 等程式，所以要連線。

網址後面加上代碼可以直接開到那間教室，例如 `https://shu-classroom-3d-map.vercel.app/#CB101`。

## 目前做到哪裡

- 可以用教室代碼、系所或大樓名稱搜尋
- 新介面會猜你要找什麼：打 `602`、`管院303`、`新聞大樓`、`註冊組`、`便利商店` 都有推薦；廁所、影印、ATM 還沒有資料，會直接說
- 可以從目前位置帶路到大樓旁邊，畫出路線、距離和分鐘數（新介面）。位置只抓一次，不上傳、不儲存；校內有幾段走線是推估的
- 可以瀏覽每一棟的教室；舊介面可以點大樓、選樓層，只看那一層
- 可以打開冰水地圖（新介面右下角圓鈕 →「冰水地圖」）：地圖換成 13 台冰水機，並自動說出走路最近的一台和距離。位置參考網路貼文，還沒到現場核對
- 可以搜尋「舍我爺爺」，看言論廣場的成舍我銅像
- 可以從山洞口一路看到舍我樓：山洞口、山洞裡、出山洞、廣電大樓工地、言論廣場、舍我樓中庭
- 舍我樓、山洞口和廣電大樓工地的外觀照實拍照片、影片和街景重做，可以拿手機對照眼前的大樓；其他 11 棟照官網、維基共享的照片和街景重做，沒拍到的面是推估
- 可以看從校內小門走到管理學院的路（要刷學生證），一步一步站在路上看；舊介面另外連到 Google 街景看實景
- 可以站在傳播學院大門（試院路）看傳播大廈，鐵門、字牌牆、水池和圍牆照街景重做
- 可以站在試院路看大禮堂、學校側門（機車出口）和校門，圍牆照 2025 年街景重做
- 可以看傳播大廈門外的店面、萊爾富和新苑宿舍，外觀照 2025 年街景目測
- 校園外 700 公尺內的房屋、道路、景美溪、橋和山坡都有，可以對照附近的街道
- 查 B 或 T 開頭的教室，會提醒廣電大樓改建中
- 只有 R601、R602、R603 標得出確切位置，其他教室只標到樓層

## 待確認

- 真手機上順不順、定位準不準（目前只用電腦模擬手機尺寸和假座標測過）
- 學校廣場、操場、圖書館前的實際走線，以及各棟大樓的入口位置
- 舍我爺爺的確切位置（誤差約 3 公尺）
- 圖書館拱窗和外側樓梯的實際方位、入口電梯塔的確切位置
- 新聞大廈擋土牆的高度和樓梯位置
- R605、R607 的位置（地圖上的隔間和實景不符）
- 舍我樓「出電梯左邊 R、右邊 S」是不是每層都一樣

## 接下來

- 補上各棟入口、電梯和樓梯的位置，讓帶路更清楚
- 用各樓層的逃生平面圖，補上每間教室的位置
- 在大樓入口和電梯口貼 QR code，掃了就知道人在哪裡

## 修改資料

- `data/buildings/shewo.json`：舍我樓（R、S）的輪廓、樓層和教室
- `data/campus.json`：其他大樓、道路、地形和地標（`landmarks`）
- `data/town.json`：緊鄰校園的房屋和樹
- `data/street.json`：試院路兩側的店面。換店名改 `t`，拿掉 `t` 招牌就會留白
- `data/surround.json`：校園外 700 公尺內的房屋、道路、河和山坡。由 `tools/build-surround.py` 產生，不要手改
- `data/statue.glb`：舍我爺爺銅像。由 `tools/build-statue.py`（Blender 5）產生，不要手改
- `js/suggest.js`：搜尋的關鍵字和俗稱，表格在檔案開頭
- `data/water.json`：冰水機位置
- `island-test/og-day.jpg`、`og-dusk.jpg`、`og-night.jpg`：貼到 LINE 時的預覽圖。`api/og.mjs` 依台灣時間選一張，只在 Vercel 上有作用，改了要執行 `node tests/og.mjs`
- `island-test/map.js`、`island-test/route.js`：校內步道和帶路
- `js/buildings/halls.js`：其他大樓的外觀；配色在 `js/scene/massing.js` 的 `PAL`

每間教室是 `rooms` 裡的一筆，例如 `{"roomCode":"J405","floor":4,"use":"器材室","anchor":null,"confidence":"floor-only"}`。地下樓層用負數。不知道確切位置時，`anchor` 填 `null`。

改完執行 `node tests/search.mjs`，確認搜尋結果沒有意外變動。如果是刻意修改教室資料，`tests/search.json` 裡對應的結果也要更新。改地標要執行 `node tests/places.mjs`，改關鍵字要執行 `node tests/keywords.mjs`，改冰水要執行 `node tests/water.mjs`，改時間和天氣要執行 `node tests/weather.mjs`。

## 資料來源

- 教室與樓層：[世新大學大樓樓層資訊](https://www.shu.edu.tw/SHU-Building.aspx)，2026 年 12 月 22 日查詢
- 建築輪廓、位置與步道：© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，採 ODbL 授權
- 周邊山坡：[Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)（Mapzen）。SRTM、GMTED2010 由美國地質調查局（USGS）提供，ETOPO1 由美國國家海洋暨大氣總署（NOAA）提供
- 部分走法：[Dcard 學生整理的教室地圖](https://www.dcard.tw/f/shu/p/256647315)、[新生大小事](https://www.dcard.tw/f/shu/p/253092578)
- 3D 繪圖：[three.js](https://threejs.org/)，採 MIT 授權
- 新介面的玻璃效果：[amazing-glass](https://github.com/tomacco/amazing-glass)，採 MIT 授權

樓高和山坡是示意，不是實測。大樓外觀照圖重建，尺寸是從畫面比例估的，照片沒拍到的面是推估。周邊房屋的輪廓是真的，外觀是推估；地圖上沒寫樓層的，取附近大小相近房屋的中位數。
