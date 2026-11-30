---
title: '提升對 SSL 警告的理解：直接提問與類比'
description: '直接提問加上熟悉的類比，能不能幫助人們看懂瀏覽器的憑證警告？一個警告原型，以及一份 103 位受訪者的問卷調查。'
pubDate: 2025-01-26
updatedDate: 2026-11-29
socialImage: '../../../assets/ssl-warnings/fig2-proposed-design.png'
---

## 摘要

直接提問加上熟悉的類比，能不能幫助人們看懂瀏覽器的憑證警告？我以網路銀行為情境設計了一個警告，並對 103 位受訪者做問卷調查，了解他們看出了哪些風險、接下來會怎麼做。看過原型之後，84.5% 的受訪者指出資料可能有風險，但也有 35% 表示，如果事情緊急，還是會繼續。有些受訪者覺得標題「Are you the next victim?」（你會是下一個受害者嗎？）很嚇人，或讓人想到防毒軟體的垃圾訊息；也有人希望有明確的下一步。根據這些回饋，我拿掉了這個問句，並加上操作指引。修訂後的原型尚未評估。

## 前言

網際網路是 20 世紀最偉大的發明之一，它加快了資訊與知識的傳播，卻也成了犯罪的溫床。2018 年，美國通報的網路犯罪損失約 27 億美元（FBI, 2019）。為了保護網路空間，人們設計出 SSL/TLS 並導入網站，讓使用者與網站交換的資料不被竊聽或竄改。瀏覽器使用者透過 HTTPS 開啟網頁時，就會建立一條 SSL/TLS 連線。

概略來說，HTTPS 連線的建立過程如下：

1. 與瀏覽器建立 TCP 連線之後，伺服器把自己的憑證傳給瀏覽器，這張憑證由憑證授權單位（Certificate Authority，CA）簽署。
2. 瀏覽器建立一條信任鏈，一路連到儲存在用戶端的根憑證，藉此驗證伺服器的憑證。它也會檢查憑證是否有效，例如主機名稱是否相符、憑證是否已過期。這個步驟稱為憑證驗證。

一切順利的話，HTTPS 頁面就會載入。如果憑證驗證失敗，瀏覽器會改顯示 HTTPS 錯誤警告（圖 1）。

![Edge 的憑證警告，標題為「This site is not secure」（這個網站不安全）](../../../assets/ssl-warnings/fig1a-edge.png)

*圖 1a. Edge 44*

![Chrome 的憑證警告，標題為「Your connection is not private」（你的連線不是私人連線），並顯示錯誤 NET::ERR_CERT_AUTHORITY_INVALID](../../../assets/ssl-warnings/fig1b-chrome.png)

*圖 1b. Chrome 80*

![Safari 的憑證警告，標題為「This Connection Is Not Private」（此連線不是私人連線）](../../../assets/ssl-warnings/fig1c-safari.png)

*圖 1c. Safari*

![Firefox 的憑證警告，標題為「Warning: Potential Security Risk Ahead」（警告：前方有潛在的安全風險）](../../../assets/ssl-warnings/fig1d-firefox.png)

*圖 1d. Firefox 74*

受過訓練的資訊科技專業人員具備相關知識，看得懂 SSL 警告所描述的安全風險。沒受過這類訓練的人未必看得懂，可能就繼續前往網站。個人資訊可能因此外洩。

為了讓人更容易理解這類警告，我另外設計了一個警告，並以理解程度評估它的成效，也就是使用者有多了解繼續前往網站會有的資料風險。

我找了 103 位受訪者，以問卷測試這個新的 SSL 警告設計。看過之後，84.5% 的受訪者指出資料可能有風險。不過，有 35% 表示如果急著要進入網站，還是會繼續；有些受訪者希望下一步更明確。我根據這些回應修改了設計。修訂後的原型尚未測試。

## 動機

我的動機來自我最好的朋友的遭遇。此外，現有的 SSL 警告也還有很大的改進空間。

### 我朋友的故事

2014 年聖誕夜前後，我最好的朋友遇上網路釣魚，一個星期內損失了 $150,000，那是她三年薪水存下來的積蓄。更糟的是，她必須瞞著家人，裝作什麼事都沒發生。她撐過來了，但孤單、屈辱、絕望與悲傷，把她變成一個我幾乎認不出來的人。她的損失與憑證警告無關，卻讓我看到人們多麼容易相信自己在網路上看到的東西，以及誤解一個訊號可能要付出多大的代價。親眼看到這一切之後，我決定用自己的技能與知識，讓網路空間更安全。

### 「理解」的定義

理想上，好的 SSL 警告設計應該讓使用者更理解網路空間的潛在危險。我把這種理解分成以下幾類：

- **威脅來源**：使用者有多清楚，自己的電腦與網站伺服器之間可能有攻擊者。
- **資料風險**：使用者有多清楚，自己的個人資料可能遭竊聽或竄改。
- **誤報**：使用者有多清楚，沒有攻擊時 SSL 警告也可能出現，例如憑證已過期，或裝置的時鐘設錯（Acer et al., 2017）。

但在實務上，一個設計不可能既簡單、簡短又具體，同時還傳達這三種理解。因此必須排出優先順序，只能顧到最關鍵的那一種。資料風險是使用者最切身的問題，所以新設計把重點放在提升對資料風險的理解。取捨如下：

- **威脅來源**：威脅來源要先蒐集到足夠的使用者個人資料，才會發動攻擊或詐騙。因此擋下資料風險的優先順序更高，辨識威脅來源不在我對「理解」的定義之內。
- **誤報**：使用者讀 SSL 警告時，不必意識到可能是誤報；他們可以從修訂版設計的 Solutions（解決方法）連結得知，後面的章節會說明。因此誤報也不在我對「理解」的定義之內。

### 啟發這個設計的文獻

先前的研究顯示，使用者並不完全了解現有 SSL 警告的意思（Dhamija et al., 2006）。理解不夠時，使用者是否遵從警告既不穩定，也難以預測。

#### 理解不足，遵從度就低

對安全警告的理解不夠時，使用者只能用猜的，抱著「反正不會有事」的心態做決定，因而容易做出有風險的選擇。Bravo-Lillo et al. (2011) 建立的心智模型顯示，使用者看不懂安全警告時，決策過程既冗長又容易出錯。Felt et al. (2015) 發現，Chrome 一款立場鮮明（opinionated）的新 SSL 警告，讓聽從警告的使用者多了將近 30%，但理解程度仍然偏低。

#### 自我提問

Daiute and Kruidenier (1985) 提出，自我提問能改善年輕寫作者的修改過程，因為這會讓他們認真讀自己寫的文字。大學生自我提問，也更能理解課堂講授的內容（King, 1989）。

#### 類比

類比是另一種提升學習者理解的策略，教育工作者普遍使用。Hayes and Tierney (1980) 發現，學生可以透過類比增加背景知識。Bean et al. (1985) 則說明了類比如何幫助學生理解不熟悉的科學概念。

## 設計新的警告

我參考不同領域的文獻，為網頁瀏覽器提出一個新的警告設計，如圖 2 所示。這一節說明我是怎麼想出這個設計的。

![我提出的警告：一個紅色問號圖示、標題「Are You the Next Victim?」，以及把網路連線比作一場對話的文字](../../../assets/ssl-warnings/fig2-proposed-design.png)

*圖 2. 我提出的 SSL 警告設計*

### 版面配置

在平面設計中，文字通常靠左對齊，因為整齊的左邊緣比較容易閱讀（Ambrose Designs, 2014），如圖 3 所示。這或許可以解釋，為什麼圖 1 中各個 SSL 警告的標題與段落全都靠左對齊。

![同樣的兩段文字以兩種方式排版。靠左對齊的文字左邊緣整齊，每一行都從同一條邊線開始。置中的文字左邊緣參差不齊，每一行的起點都不同。](../../../assets/ssl-warnings/fig3-alignment-comparison.png)

*圖 3. 靠左對齊與置中對齊段落的比較。資料來源：Ambrose Designs (2014)*

把文字排成靠左對齊的段落很合理。不過，我決定把問號圖片置中。這樣改有兩個原因。

- 這張圖片不是文字，所以人不會把它當成文字來讀。我把它放在中間，讓觀看者清楚知道自己面對的是什麼問題。
- 因為提問有助於觀看者理解，這個 SSL 警告設計直接向觀看者提出一個問題。所以我在標題上方放了一張問號圖片。

### 問號圖片

為了促使使用者在繼續之前多想一下，並提醒他們要為自己的決定負責，我加上了一張問號圖片。它提醒使用者，現在正是做出好決定的時候。

### 提問

具體來說，這個問題是「Are you the next victim?」。它幫助使用者了解自己可能面臨的最壞後果。

### 對話類比

我把網路連線這個概念比作兩方之間的一場對話。在對話中，人們可以散播仇恨，也可以表達感謝，好事壞事都可能發生。網路連線也是如此。

## 驗證

### 問卷設計

#### 問卷題目

新的 SSL 警告設計預期能讓使用者更了解不安全的網路連線中隱藏的資料風險。為了衡量這種理解，我設計了幾道題目，看受訪者能不能把同樣的理解套用到稍微不同的情境。

在問卷中，我先請受訪者想像：他們嘗試連上 Bank of America 的官方網站時，Chrome 出現了 SSL 警告。接著他們回答以下問題：

1. What might happen if you ignore this SSL warning and continue to connect this Bank of America website?（如果你忽略這個 SSL 警告，繼續連上這個 Bank of America 網站，可能會發生什麼事？）
2. Which steps may you take after reading such a SSL warning?（看到這樣的 SSL 警告之後，你可能會採取哪些步驟？）
3. Let's imagine another situation. If you ignored this warning while paying bills online, how likely is it that a hacker could see your bank account balance?（我們來想像另一個情境。如果你在線上繳費時忽略了這個警告，駭客看到你銀行帳戶餘額的可能性有多高？）
4. Do you think this new SSL warning design is more understandable than the original one? Tell us your opinions.（你覺得這個新的 SSL 警告設計比原本的更容易理解嗎？請告訴我們你的看法。）

第 1 題與第 2 題以核取方塊作答。第 3 題採用李克特式五點量表，從「Unlikely」（不太可能，1）到「Very likely」（非常可能，5）。第 4 題是簡答題，用來蒐集受訪者的意見。

### 問卷結果

#### 樣本數

這份問卷共收到 103 份回覆。

#### 受訪者背景

大多數問卷受訪者是 Tufts University 的學生、我的同事或朋友。多數受訪者的年齡介於 18 到 64 歲之間。

#### 討論

看過這個新設計後，84.5% 的受訪者指出了潛在的資料風險（圖 4）。被問到接下來會怎麼做時，最常見的答案（44.7%）是聯絡對方（在這份問卷中是 Bank of America）把事情弄清楚（圖 5）。有意思的是，35% 的受訪者表示，如果事情真的很緊急，他們會繼續這次連線。在繳費的情境中，68% 的受訪者認為駭客看到他們帳戶餘額的可能性偏高（在量表上選 4 或 5）（圖 6）。

![103 份回覆的長條圖：銀行使用者名稱與密碼可能被竊取，87（84.5%）；可能被安裝惡意軟體，40（38.8%）；駭客可能登入你的銀行帳戶，71（68.9%）；銀行帳戶設定可能被變更，71（68.9%）；接到駭客打來的電話，45（43.7%）](../../../assets/ssl-warnings/fig4-q1-responses.png)

*圖 4. 問題「What might happen if you ignore this SSL warning and continue to connect this Bank of America website?」的作答結果*

![103 份回覆的長條圖：聯絡 Bank of America，46（44.7%）；停止連線並等待，40（38.8%）；另有兩個未顯示標籤的選項，分別為 36（35%）與 12（11.7%）；其他四個答案各 1 份回覆](../../../assets/ssl-warnings/fig5-q2-responses.png)

*圖 5. 問題「Which steps may you take after reading such a SSL warning?」的作答結果*

![103 份回覆的長條圖，量表為 1 到 5：1，3（2.9%）；2，6（5.8%）；3，24（23.3%）；4，33（32%）；5，37（35.9%）](../../../assets/ssl-warnings/fig6-q3-responses.png)

*圖 6. 問題「Let's imagine another situation. If you ignored this warning while paying bills online, how likely is it that a hacker could see your bank account balance?」的作答結果*

在簡答題中，有些受訪者表示新設計更有警示效果、更貼近個人，也更容易理解。不過要注意，另一些受訪者覺得新設計的直接提問太嚇人，還說感覺像防毒軟體的垃圾訊息。也有人認為舊設計的驚嘆號圖片更有警示效果，因此比較好。另外還有受訪者提到，不管出現的是哪一種警告設計，他們還是不知道下一步該怎麼做。表 1 彙整了這些回饋。

| | 舊的 SSL 警告設計 | 新的 SSL 警告設計 |
| --- | --- | --- |
| 表達方式 | 不太清楚 | 太嚇人、太像騙點閱的標題、誇大危險 |
| 給人的感受 | 交給你自己決定 | 更貼近個人 |
| 易讀性 | 清楚 | 冗長 |
| 圖片 | 驚嘆號比較清楚／有警示效果 | N/A |

*表 1. 受訪者對新舊警告設計的回饋*

## 改進警告

根據這些回應，我把設計修改成第二個原型（圖 7）。這個修訂後的原型尚未測試。

![修訂後的警告：一個停止標誌、標題「This connection is non-private」（此連線不是私人連線）、一段運用對話類比的簡短說明，以及 Solutions 與 Details（詳細資訊）連結](../../../assets/ssl-warnings/fig7-revised-prototype.png)

*圖 7. 修訂後的原型（尚未測試）*

### 警告圖片

驚嘆號圖片雖然有警示效果，但我改用停止標誌，強調必須停止這次連線。

### 標題

我不再使用直接提問，而是改用與舊 SSL 警告設計相近的標題「This connection is non-private」，避免帶有威脅的語氣。

### 說明

為了保持精簡，說明文字只包含類比與潛在的資料風險。

### Solutions（解決方法）

這個連結會把使用者帶到另一個頁面，上面列出解決這個警告的建議步驟。我建議的清單如下。

1. 不要再繼續。
2. 檢查你使用的有線或無線連線是否安全。
3. 檢查你輸入的網址是否正確。
4. 打電話給網站擁有者尋求協助。
5. 把網頁瀏覽器更新到最新版本。
6. 把作業系統更新到最新版本。
7. 檢查裝置的日期與時間是否正確。

### Details（詳細資訊）

Details 連結會展開這個警告的技術細節。

## 結論

這份報告說明了一種可能：運用人們已經知道的事，來學習新的東西。新知識每天都在出現，但背後的邏輯往往與舊知識背後的邏輯相似。如果設計者能把這套邏輯呈現得好，也許每個人都能發揮潛力，成為懂科技的人。

## 參考文獻

- Acer, M. E., Stark, E., Felt, A. P., Fahl, S., Bhargava, R., Dev, B., Braithwaite, M., Sleevi, R., & Tabriz, P. (2017). Where the wild warnings are: Root causes of Chrome HTTPS certificate errors. In *Proceedings of CCS 2017* (pp. 1407–1420).
- Ambrose Designs. (2014). Align text to read more. Retrieved from https://ambrosedesigns.co.uk/aligning-text/
- Bean, T. W., Singer, H., & Cowan, S. (1985). Analogical study guides: Improving comprehension in science. *Journal of Reading*, 29(3), 246–250.
- Bravo-Lillo, C., Cranor, L. F., Downs, J., & Komanduri, S. (2011). Bridging the gap in computer security warnings: A mental model approach. *IEEE Security & Privacy*, 9(2), 18–26.
- Daiute, C., & Kruidenier, J. (1985). A self-questioning strategy to increase young writers' revising processes. *Applied Psycholinguistics*, 6(3), 307–318.
- Dhamija, R., Tygar, J. D., & Hearst, M. A. (2006). Why phishing works. In *Proceedings of CHI 2006* (pp. 581–590).
- Federal Bureau of Investigation. (2019). *2018 Internet Crime Report*. Internet Crime Complaint Center (IC3).
- Felt, A. P., Ainslie, A., Reeder, R. W., Consolvo, S., Thyagaraja, S., Bettes, A., Harris, H., & Grimes, J. (2015). Improving SSL warnings: Comprehension and adherence. In *Proceedings of CHI 2015* (pp. 2893–2902).
- Hayes, D. A., & Tierney, R. J. (1980). *Increasing background knowledge through analogy: Its effects upon comprehension and learning* (Technical Report No. 186). Center for the Study of Reading, University of Illinois at Urbana-Champaign.
- King, A. (1989). Effects of self-questioning training on college students' comprehension of lectures. *Contemporary Educational Psychology*, 14(4), 366–381.
