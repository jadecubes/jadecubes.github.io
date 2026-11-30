---
title: 'TLS 中間人攻擊案例研究'
description: '瀏覽器如何發現 Gogo 機上 Wi-Fi 拿自己簽發的憑證冒充 Google、遇到惡意攻擊時團隊該怎麼調查，以及網站開發者能做些什麼。'
pubDate: 2025-01-26
socialImage: '../../../assets/tls-mitm/fig1-gogo-certificate.png'
---

## 攻擊概觀

TLS（Transport Layer Security，傳輸層安全性）為網路上大部分的流量加密。交握時，它用非對稱式加密驗證伺服器，並協商出工作階段金鑰；之後的資料改用較快的對稱式加密。

伺服器要證明身分，得出示憑證，並證明自己持有這張憑證的私鑰。攻擊者如果能讓瀏覽器接受一張偽造的憑證，就能夾在瀏覽器和真正的網站之間，把流量解密、讀取，再重新加密送出。這就是 TLS 中間人（man-in-the-middle，MITM）攻擊。

## Gogo 事件

Gogo 為美國多家航空公司提供機上 Wi-Fi。2015 年 1 月，Chrome 安全工程師 Adrienne Porter Felt 回報，她透過 Gogo 的機上 Wi-Fi 連上 YouTube 時，瀏覽器收到一張簽發給 `*.google.com`、由 Gogo 簽署的憑證。瀏覽器把簽發者標示為不受信任，她把警告畫面的截圖貼上 Twitter（Felt, 2015）。

![Chrome 在 https://www.youtube.com 開啟的憑證檢視器，網址列標示為不安全。憑證的對象是 *.google.com，簽發者是 10.240.31.12，錯誤訊息為「This certificate was signed by an untrusted issuer」（此憑證由不受信任的簽發者簽署）。主體的組織是 Google Inc，簽發者的組織是 Gogo。](../../../assets/tls-mitm/fig1-gogo-certificate.png)

*Felt 的瀏覽器收到的憑證：對象是 `*.google.com`，由 Gogo 簽發。截圖由 Adrienne Porter Felt 於 2015 年 1 月發佈在 Twitter。*

Gogo 表示，它用代理伺服器封鎖特定的影音串流以節省頻寬，並沒有蒐集使用者資訊（McAfee, 2015）。資安上的疑慮，在於這個設計做得到什麼：只要瀏覽器接受那張頂替的憑證並送出 HTTPS 請求，代理伺服器就讀得到這個請求，包括一起送出的 cookie。2015 年 1 月 13 日，Gogo 證實已停用這項做法（Runway Girl Network, 2015）。

開放式 Wi-Fi 還有別的風險：2016 年，一位記者報導說，同一班 Gogo 航班上的另一名乘客讀了他的電子郵件（Petrow, 2016）。評論者認為問題出在他與郵件伺服器之間的連線沒有加密（Gruber, 2016）。在共用網路上，每一條連線都需要 TLS。

## 瀏覽器是怎麼發現的

在典型的完整交握中，不論是當時使用的 TLS 1.2 還是現在的 TLS 1.3，伺服器都會在自己的 hello 訊息之後送出憑證，瀏覽器會先驗證憑證，之後才開始交換應用程式資料（Nohe, 2019）。瀏覽器會檢查三件事：

1. **信任鏈**：憑證必須能一路追溯到瀏覽器信任的根憑證授權單位（CA）。
2. **主機名稱**：憑證必須與正在造訪的網域相符。
3. **有效性**：憑證必須尚未過期，也沒有被撤銷。

![表格列出用戶端與伺服器之間 TLS 1.2 交握的十則訊息：Client Hello、Server Hello、Certificate、Server Key Exchange、Server Hello Done、Client Key Exchange、Change Cipher Spec、Finished、Change Cipher Spec、Finished。伺服器在第 3 步送出憑證。](../../../assets/tls-mitm/fig2-tls12-handshake.png)

*TLS 1.2 的交握（Nohe, 2019）*

![表格列出 TLS 1.3 交握的三個步驟。1：用戶端送出 Client Hello，帶上支援的加密套件、對金鑰協商協定的猜測，以及 key share。2：伺服器回覆 Server Hello、金鑰協商協定、key share 與 Server Finished。3：用戶端檢查憑證、產生金鑰，並送出 Client Finished。](../../../assets/tls-mitm/fig3-tls13-handshake.png)

*TLS 1.3 的交握（Nohe, 2019）*

Felt 收到的憑證由 Gogo 簽發，而不是受信任的 CA，所以信任鏈檢查沒過，瀏覽器就警告了她。這張憑證來自 Gogo 的代理伺服器，不是 Google 的伺服器；任何人只要略過警告繼續連線，代理伺服器就能解密他的流量再轉送出去。

![中間人攻擊的四步驟示意圖。1：終端使用者連往 www.website.com 的連線經過中間人。2：攻擊者與目標網站建立 SSL 工作階段。3：網站回傳自己的 SSL 憑證。4：攻擊者把一張以假亂真的偽造憑證交給終端使用者。](../../../assets/tls-mitm/fig4-mitm.png)

*TLS 中間人攻擊（Shorter, 2014）*

## 調查惡意的中間人攻擊

Gogo 承認了自己在攔截流量，但如果遇到的是惡意攔截，例如內部人員所為，應變團隊該怎麼調查？OODA 循環（observe 觀察、orient 判斷、decide 決策、act 行動）是個簡單的架構。

### 觀察與判斷

1. **保全證據**。從用戶端把偽造的憑證存下來，連同它的簽發者與指紋。封包擷取也有幫助，但 TLS 1.3 交握中的憑證是加密的，所以用戶端手上的那一份才是可靠的紀錄。
2. **找出攔截者**。把憑證的指紋與時間戳記，拿去和營運方的代理伺服器日誌、設定紀錄比對，找出是哪個系統送出這張憑證。單憑一個私有 IP 位址，無法證明裝置由誰營運。
3. **排除偽冒網路**。確認使用者連的是 Gogo 真正的無線基地台，而不是仿冒的「evil twin」（邪惡雙胞胎）熱點。
4. **檢查裝置與代理伺服器的設定**。檢視閘道與代理伺服器上有沒有未經授權的 TLS 攔截規則，並保存它們的日誌與設定。
5. **重現問題**。拿一台乾淨的測試裝置連上去。如果它也收到偽造的憑證，問題就出在網路上。

### 決策與行動

1. **在不中斷服務的前提下控制損害**。讓乘客的連線改走乾淨的網路路徑，並保留受影響的系統以供分析。
2. **查出是誰做的**。如果是內部機器，就用存取與登入紀錄找出是誰設定的。接著評估哪些資料可能外洩、是否要通知使用者，以及法律上的義務。
3. **必要時向外通報**。如果流量被導向外部機器，就追查轉向的路徑，並請該機器所屬的組織介入，必要時也請執法機關介入。

## 事件應變與風險處置

事件應變團隊（CIRT）需要能迅速合作的資安、IT 與法務人員。團隊也應該追問當初為什麼採用攔截的做法，並要求這類決策必須經過審查。

長期來看，ISO 27001 風險評鑑（CERTIKIT, 2021）讓 Gogo 有一套可重複執行的方法來識別、分析與應對風險。每一項風險都會對應到四個 T 之一：treat（處置，即修改風險）、tolerate（容忍，即保留風險）、terminate（終止，即避免風險），或 transfer（轉移，即分擔風險），例如投保。我會把轉移放在最後考慮，因為保險增加了成本，卻無法防止事件發生。

## 給網站開發者的啟示

瀏覽器是靠拒絕偽造的憑證才抓到 Gogo 的。開發者可以讓這層保護更強：

1. **啟用 HSTS**。`Strict-Transport-Security` 標頭（Hodges et al., 2012）讓瀏覽器對你的網域只使用 HTTPS。它能防止連線被降級成明文 HTTP，也不讓使用者略過憑證錯誤繼續連線。請加上 `includeSubDomains`，並考慮加入預先載入清單（preload list），讓第一次造訪也受到保護。
2. **絕對不要停用憑證驗證**。像 Node.js 的 `rejectUnauthorized: false` 或 `curl -k` 這類設定，拿掉的正是讓 Gogo 現形的那一項檢查。在測試環境中，請改為信任你自己指定的測試用 CA。
3. **保護 cookie**。把工作階段 cookie 標上 `Secure`，讓它只透過 HTTPS 傳送；標上 `HttpOnly`，讓指令碼讀不到它；並設定 `SameSite`，限制跨站傳送。
4. **消除混合內容**。每一支指令碼、每一份樣式表、每一次 API 呼叫都要透過 HTTPS 載入；只要有一個 HTTP 資源，攻擊者就有機可乘。CSP 指示詞 `upgrade-insecure-requests` 能幫上忙。
5. **監控你的憑證**。Certificate Transparency（憑證透明度）日誌會列出公開 CA 簽發的憑證，所以你能發現自己網域出現了意料之外的憑證。這能抓到 CA 的失誤或濫用；至於像 Gogo 那種由不受信任的簽發者簽發的憑證，瀏覽器本來就會拒絕。

## 結論

中間人攻擊並不新鮮，但 Gogo 的案例顯示，受信任的服務供應商多麼容易變成那個中間人。瀏覽器的憑證檢查抓到了它，一個看得懂警告的人把事情說了出來。開發者可以讓偽造的憑證一用就大聲報錯；主管則可以訓練團隊把警告當成訊號，而不是雜訊。

## 參考資料

- CERTIKIT. (2021, March 19). ISO 27001 risk assessment. Retrieved from https://certikit.com/iso27001-risk-assessment/
- Felt, A. P. (2015, January 2). *hey @Gogo, why are you issuing \*.google.com certificates on your planes?* [Tweet]. Twitter.
- Gruber, J. (2016, February 26). Gogo Wi-Fi and Email Security. *Daring Fireball*. Retrieved from https://daringfireball.net/linked/2016/02/26/gogo-email-security
- Hodges, J., Jackson, C., & Barth, A. (2012). *HTTP Strict Transport Security (HSTS)* (RFC 6797). IETF. Retrieved from https://www.rfc-editor.org/rfc/rfc6797
- McAfee. (2015, January 12). To Preserve Bandwidth, Gogo Inflight Executes a Man-in-the-Middle Attack. Retrieved from https://www.mcafee.com/blogs/consumer/consumer-threat-reports/gogo-hacking-customers/
- Nohe, P. (2019, April 30). Taking a Closer Look at the SSL/TLS Handshake. Retrieved from https://www.thesslstore.com/blog/explaining-ssl-handshake/
- Petrow, S. (2016, February 24). I got hacked mid-air while writing an Apple-FBI story. Retrieved from https://www.usatoday.com/story/tech/columnist/2016/02/24/got-hacked-my-mac-while-writing-story/80844720/
- Runway Girl Network. (2015, January 13). Gogo no longer issuing fake Google SSL certificates. Retrieved from https://runwaygirlnetwork.com/2015/01/gogo-no-longer-issuing-fake-google-ssl-certificates/
- Shorter, T. (2014, February 22). Apple's SSL Bug: Another Man-in-the-Middle Attack. Retrieved from https://www.keyfactor.com/blog/apples-ssl-flaw-another-man-middle-attack/

### 延伸閱讀

- Rapid7. (n.d.). Man-in-the-Middle (MITM) Attacks. Retrieved from https://www.rapid7.com/fundamentals/man-in-the-middle-attacks/
- Ristic, I. (2014). *Bulletproof SSL and TLS: Understanding and Deploying SSL/TLS and PKI to Secure Servers and Web Applications*. Feisty Duck.
