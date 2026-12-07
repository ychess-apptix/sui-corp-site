# 株式会社翠 コーポレートサイト（3-B2 版）計画

元にしたもの：
- デザイン：暖簾デザイン 3-B2（実写・厚手の帆布の暖簾を、人が押してくぐる動き）`ci-guide/noren-variants.html`
- 原稿：`2026-11-18株式会社翠_ホームページコンテンツ原稿 (1).docx`（2026年9月 改訂版）
- CI：`corporate-identity-chatgpt.md`（色・ロゴ・写真のルール）

## 1. サイトの考え方

**「暖簾をくぐって、店の中に入る」** をサイト全体の流れにします。

- トップの最初の画面は、3-B2 の実写の暖簾（3枚）です。クリックした場所に合わせて、厚い暖簾が人に押されるように奥へ動き、店の中（`real-inside.jpg`）が見えます。
- 3枚の暖簾は、そのまま **3つの事業**（酒類卸売／酒販EC／EC構築支援）の入口です。
- 下の階層のページは、どれも上に短い暖簾の帯（布の質感と切れ目）を付け、「店の中にいる」感じを続けます。
- 色：生成り `#F4F1E8` の地、墨 `#18221C` の文字、翠 `#01511C` の見出し・ボタン、帆布 `#0F3A22` の帯、若竹 `#7CC495` はアクセントだけ。白木の色は写真に任せます。
- 文字：見出しは明朝（Shippori Mincho）、本文はゴシック（Zen Kaku Gothic New）。英字の小見出しは明朝のイタリックにしない、字間を広げた大文字。

## 2. ページ構成（原稿どおり）

| URL | ページ | 写真 |
|---|---|---|
| `/` | トップ（暖簾の入口、Who We Are、Our Services、About Us、CTA） | 暖簾3枚（既存）、P01、P02、P03、P04、CI-08 |
| `/company/` | 事業部 | P10、P02、P15、P04 |
| `/company/message.html` | トップメッセージ・沿革 | P09 |
| `/company/overview.html` | 会社概要（表・地図） | CI-08、Google マップ |
| `/service/` | サービス一覧 | P01、P02、P15、P04 |
| `/service/wholesale.html` | 酒類卸売事業 | P02、P06、P08、P13 |
| `/service/ec.html` | 酒販ECサイト運営事業 | P15、P03、P07、P13 |
| `/service/ec-support.html` | ECサイト構築支援 | P04、P10、P08 |
| `/recruit/` | 採用情報 | P11、P06 |
| `/contact/` | お問い合わせ（フォーム） | CI-06 |
| `/privacy/` | プライバシーポリシー | なし |

原稿の【写真・イメージ画像挿入】は 33 か所あります。同じ写真を違うトリミングで使い回し、**新しく作る写真は 12 枚**、既存の CI 見本を 2 枚使います。
地図は画像ではなく Google マップの埋め込みにします。メンバーは原稿どおりイニシャルだけで、顔写真は作りません（実在の社員と違う顔を出さないため）。

## 3. 写真の作り方

- **Gemini（Nano Banana）**：人や場面の写真（ロゴなし）10 枚。
- **ChatGPT（GPT Image）**：ロゴが入る写真 2 枚。CI ガイドのとおり、CI 見本とロゴ PNG を添付して「添付した見本と同じデザイン・同じロゴで」と頼みます。
- 「Natural Photo」という名前のスキルは Gemini にも ChatGPT にも見つからなかったので、両方の写真生成で「自然な実写」になるように、下の共通の指示を全部のプロンプトに付けます。

### 共通の指示（全部のプロンプトの最後に付ける）

```
Style: an honest, unposed documentary photograph taken on a real full-frame camera, natural window daylight, warm but calm white balance, gentle film-like grain, true-to-life colour with slightly muted greens. Materials look real: pale hinoki and cedar wood with visible grain, off-white plaster walls, washi paper, canvas, glass with real reflections. People are Japanese adults (late 20s to 50s), with natural skin texture, ordinary work clothes, relaxed expressions, never looking at the camera. Sake bottles are green or brown glass with plain off-white washi labels that carry no readable text. No logos, no readable text, no signs, no watermark.
```

## 4. プロンプト

### P01 who-we-are（3:2）Gemini
```
A photorealistic close-up of a Japanese staff member's hands, sleeves of a deep forest-green canvas apron visible at the edge of the frame, carefully placing a 720 ml green-glass sake bottle onto a long pale hinoki wooden shelf in a small, bright Tokyo office. Other bottles and two plain washi-paper gift boxes stand on the shelf, softly out of focus. Soft morning daylight from a window on the left. 50 mm lens, f/2.8, shallow depth of field, eye level with the shelf. Calm, careful, respectful mood.
```

### P02 wholesale（3:2）Gemini
```
A photorealistic medium shot inside a small Japanese restaurant before opening time. Across a plain light-wood counter, a sake wholesaler in a white shirt and deep-green canvas apron presents two 720 ml sake bottles with plain washi labels to the restaurant owner, a chef in a white chef's coat, who tastes from a small white ceramic cup. A few dishes of seasonal food and a notebook lie on the counter. Soft afternoon light through a paper shoji screen behind them. 35 mm lens, eye level, both people seen in three-quarter view, natural conversation, warm and trusting atmosphere.
```

### P03 ec-packing（3:2）ChatGPT ＋添付：ci-02-carton.png、ci-03-giftbox.png、logo-horizontal-green.png
```
添付した見本と同じデザイン・同じロゴで。
Create a realistic photograph of an e-commerce packing table at a small Japanese sake shop. On a pale wooden table: an open kraft shipping box like the attached carton sample, with the attached deep-green logo printed once on its side as one-colour flexo ink, copied exactly; inside it a washi-paper gift box like the attached gift-box sample, with a bottle of sake wrapped in thin paper; a roll of paper tape, a folded message card that is blank, and a cool pack. A staff member's hands in a deep-green canvas apron are closing the gift box lid. Soft daylight from a window, 40 mm lens, slightly from above at 45 degrees.
The logo appears only once, on the box side facing the camera. The bottle label is plain and unreadable. No other text.
```

### P04 ec-support（3:2）Gemini
```
A photorealistic photograph of a consulting meeting at a pale wooden table in a calm Tokyo office. Two adults are seen from over the shoulder: one points at a laptop screen showing an online shop layout with a grid of product photos (the screen softly blurred, nothing readable), the other sketches a simple website wireframe with boxes and arrows in a plain notebook with a pencil. A cup of green tea, a sake bottle with a plain label as a product sample, and sticky notes are on the table. Bright soft daylight, 35 mm lens, shallow depth of field focused on the hands and the notebook. Focused, collaborative mood.
```

### P06 kura-visit（3:2）Gemini
```
A photorealistic photograph inside a traditional Japanese sake brewery in winter. Tall enamel fermentation tanks, wooden ladders and cedar koji trays in the background. A brewer in white work clothes and a white head cloth explains something while holding a small glass of freshly pressed sake up to the light, and a visitor in a dark coat with a notebook listens closely. Steam drifts in a beam of cold daylight from a high window. 35 mm lens, eye level, the brewer in focus, the visitor in three-quarter back view. Quiet, respectful, authentic.
```

### P07 warehouse（3:2）ChatGPT ＋添付：ci-02-carton.png、logo-horizontal-green.png
```
添付した見本と同じデザイン・同じロゴで。
Create a realistic photograph of a small temperature-controlled sake storeroom in Tokyo: grey steel shelving with neatly stacked kraft shipping boxes like the attached carton sample, wooden crates of 1.8 L sake bottles with plain unreadable labels, a light grey epoxy floor, a small wall thermometer, and a pale wooden packing table in front. The attached deep-green logo is printed as one-colour ink on the two or three boxes facing the camera only, copied exactly. One staff member in a deep-green canvas apron, seen from the side, checks a box. Bright, even, cool-white light; clean and orderly. 28 mm lens, eye level, straight verticals. No other text, no barcodes, no forklifts.
```

### P08 tasting（3:2）Gemini
```
A photorealistic photograph of a small sake study session in a bright Tokyo office. On a long pale wooden table, a neat row of six small white porcelain tasting cups, each with a little sake, in front of six 720 ml bottles with plain washi labels. Three adults in casual work clothes sit along the table: one smells a cup, one writes tasting notes, one listens to the speaker. Soft daylight from the side, 35 mm lens, slightly above eye level, focus on the cups and the hand holding one. Curious, friendly, learning atmosphere.
```

### P09 message（3:2）Gemini
```
A photorealistic still life on a pale hinoki desk by a window in a small Tokyo office, early morning. A single 720 ml green-glass sake bottle with a plain washi label, one small white ceramic cup, a closed hardcover notebook, a fountain pen and a small vase with one green branch. Soft low sunlight from the right casts long gentle shadows across the wood grain; a sheer curtain glows behind. Plenty of empty space on the left side of the frame for text. 50 mm lens, eye level with the desk, shallow depth of field. Quiet, sincere, hopeful mood.
```

### P10 team-office（3:2）Gemini ＋添付：ci-08-office-entrance.jpg（内装の参考）
```
Use the attached photo only as a reference for the interior design, materials and light. Same office, seen from the other side: three Japanese staff members at pale wooden desks working naturally — one checks orders on a laptop, one discusses a printed list with a colleague, one examines a sake bottle with a plain label while taking notes. A pale wooden shelf of sake bottles and green plants softly out of focus behind them. Bright, soft daylight, 28 mm lens, eye level, straight verticals. No logo, no readable screens.
```

### P11 recruit（16:9）Gemini
```
A photorealistic wide photograph of four young Japanese colleagues (late 20s to 40s, two women and two men) laughing together around a pale wooden table in a small, bright office with plants and a shelf of sake bottles behind them. One holds a tablet, one leans in to point at something, cups of tea on the table. Natural, candid moment, nobody looking at the camera. Soft daylight from large windows, 35 mm lens, eye level, slight background blur. Warm, open, energetic mood with lots of empty wall space at the top of the frame.
```

### P13 voice-pop（3:2）Gemini
```
A photorealistic close-up of a staff member's hand writing a handmade shop card with a brush pen on a small sheet of thick washi paper on a pale wooden counter. The brush strokes are loose and abstract, not readable letters. Beside it stands a 720 ml sake bottle with a plain washi label and a small dish of seasonal food. Soft daylight from the left, 60 mm macro lens, shallow depth of field focused on the brush tip. Thoughtful, crafted atmosphere.
```

### P15 ec-home（3:2）Gemini
```
A photorealistic photograph of a relaxed evening at home in Japan: on a light wooden dining table, an opened washi-paper gift box, a 720 ml sake bottle with a plain washi label, two small glass cups and a few plates of home cooking. An adult couple in their 40s sits at the table, one pours sake for the other, both smiling naturally. Warm pendant lamp light mixed with blue dusk from the window. 35 mm lens, eye level, shallow depth of field, focus on the pouring bottle. Cosy, happy, grown-up mood.
```

### 既存の CI 見本を使う写真
- CI-08 `ci-guide/img/ci-08-office-entrance.jpg`：会社概要、トップの About Us
- CI-06 `ci-guide/img/ci-06-stationery.jpg`：お問い合わせ

## 5. 確認が必要なこと
- 代表の写真・社員の顔写真を出すか（今はイニシャルのみ、顔写真なし）。
- 写真はすべて AI で作ったイメージです。公開前に「イメージ写真」として扱うか、実際の撮影に差し替えるかを決めてください。
- 原稿の「沿革」は設立の1行だけです。
- お問い合わせフォームは見た目だけで、送信先がありません（WordPress 化のとき Contact Form 7 などにつなぎます）。
