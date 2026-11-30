---
title: 'TLS 中间人攻击案例分析'
description: '浏览器是怎样发现 Gogo 机上 Wi-Fi 用自己颁发的证书冒充 Google 的，换成恶意攻击时团队该如何调查，以及 Web 开发者能做些什么。'
pubDate: 2025-01-26
socialImage: '../../../assets/tls-mitm/fig1-gogo-certificate.png'
---

## 攻击概述

TLS（Transport Layer Security，传输层安全协议）为互联网上的大部分流量加密。握手时，它用非对称加密验证服务器，并协商出会话密钥；之后的数据改用更快的对称加密。

服务器要证明身份，得出示证书，并证明自己持有这张证书的私钥。攻击者如果能让浏览器接受一张伪造的证书，就可以夹在浏览器和真正的网站之间，把流量解密、读取，再重新加密发出去。这就是 TLS 中间人（man-in-the-middle，MITM）攻击。

## Gogo 事件

Gogo 为美国多家航空公司提供机上 Wi-Fi。2015 年 1 月，Chrome 安全工程师 Adrienne Porter Felt 报告说，她通过 Gogo 的机上 Wi-Fi 访问 YouTube 时，浏览器收到了一张颁发给 `*.google.com`、由 Gogo 签名的证书。浏览器把颁发者标记为不受信任，她把警告界面的截图发到了 Twitter 上（Felt, 2015）。

![Chrome 在 https://www.youtube.com 上打开的证书查看器，地址栏标记为不安全。证书颁发给 *.google.com，颁发者是 10.240.31.12，错误信息为“This certificate was signed by an untrusted issuer”（此证书由不受信任的颁发者签名）。主体的组织是 Google Inc，颁发者的组织是 Gogo。](../../../assets/tls-mitm/fig1-gogo-certificate.png)

*Felt 的浏览器收到的证书：颁发给 `*.google.com`，颁发者是 Gogo。截图由 Adrienne Porter Felt 于 2015 年 1 月发布在 Twitter 上。*

Gogo 表示，它用代理屏蔽特定的视频流以节省带宽，并没有收集用户信息（McAfee, 2015）。安全隐患在于这种设计能做到什么：只要浏览器接受那张顶替的证书并发出 HTTPS 请求，代理就能读到这个请求，包括随请求一起发送的 cookie。2015 年 1 月 13 日，Gogo 证实已经停用这一做法（Runway Girl Network, 2015）。

开放 Wi-Fi 还有别的风险：2016 年，一名记者报道说，同一个 Gogo 航班上的另一位乘客读了他的电子邮件（Petrow, 2016）。评论人士认为，问题出在他与邮件服务器之间的连接没有加密（Gruber, 2016）。在共享网络上，每一条连接都需要 TLS。

## 浏览器是怎么发现的

在典型的完整握手中，无论是当时使用的 TLS 1.2 还是如今的 TLS 1.3，服务器都会在自己的 hello 消息之后发送证书，浏览器会先校验证书，之后才开始交换应用数据（Nohe, 2019）。浏览器会检查三件事：

1. **信任链**：证书必须能一路追溯到浏览器信任的根证书颁发机构（CA）。
2. **主机名**：证书必须与正在访问的域名匹配。
3. **有效性**：证书必须没有过期，也没有被吊销。

![表格列出客户端与服务器之间 TLS 1.2 握手的十条消息：Client Hello、Server Hello、Certificate、Server Key Exchange、Server Hello Done、Client Key Exchange、Change Cipher Spec、Finished、Change Cipher Spec、Finished。服务器在第 3 步发送证书。](../../../assets/tls-mitm/fig2-tls12-handshake.png)

*TLS 1.2 的握手（Nohe, 2019）*

![表格列出 TLS 1.3 握手的三个步骤。1：客户端发送 Client Hello，带上支持的密码套件、对密钥协商协议的猜测，以及 key share。2：服务器回复 Server Hello、密钥协商协议、key share 和 Server Finished。3：客户端检查证书、生成密钥，并发送 Client Finished。](../../../assets/tls-mitm/fig3-tls13-handshake.png)

*TLS 1.3 的握手（Nohe, 2019）*

Felt 收到的证书由 Gogo 颁发，而不是受信任的 CA，所以信任链检查没通过，浏览器就警告了她。这张证书来自 Gogo 的代理，不是 Google 的服务器；谁要是无视警告继续访问，代理就能解密他的流量再转发出去。

![中间人攻击的四步示意图。1：终端用户到 www.website.com 的连接经过中间人。2：攻击者与目标网站建立 SSL 会话。3：网站返回自己的 SSL 证书。4：攻击者把一张以假乱真的伪造证书交给终端用户。](../../../assets/tls-mitm/fig4-mitm.png)

*TLS 中间人攻击（Shorter, 2014）*

## 调查恶意的中间人攻击

Gogo 承认了自己在拦截流量，但如果碰上的是恶意拦截，比如内部人员所为，响应团队该怎么调查？OODA 循环（observe 观察、orient 判断、decide 决策、act 行动）是个简单的框架。

### 观察与判断

1. **留存证据**。从客户端把伪造的证书保存下来，连同它的颁发者和指纹。抓包也有帮助，但 TLS 1.3 握手中的证书是加密的，所以客户端手里的那一份才是可靠的记录。
2. **定位拦截者**。把证书的指纹和时间戳，与运营方的代理日志、配置记录比对，找出是哪个系统下发了这张证书。仅凭一个私有 IP 地址，无法证明设备由谁运营。
3. **排除假冒网络**。确认用户连接的是 Gogo 真正的接入点，而不是仿冒的“evil twin”（邪恶双胞胎）热点。
4. **检查设备和代理的配置**。排查网关和代理上有没有未经授权的 TLS 拦截规则，并保全它们的日志和配置。
5. **复现问题**。用一台干净的测试设备连上去。如果它也收到伪造的证书，问题就出在网络上。

### 决策与行动

1. **在不中断服务的前提下遏制事件**。让乘客的连接改走干净的网络路径，并保留受影响的系统以供分析。
2. **查明是谁干的**。如果是内部机器，就通过访问记录和登录记录找出是谁配置的。然后评估哪些数据可能泄露、是否需要通知用户，以及法律上的义务。
3. **必要时向外通报**。如果流量被导向了外部机器，就追查重定向的路径，并让该机器所属的组织介入，必要时也让执法机构介入。

## 事件响应与风险处置

事件响应团队（CIRT）需要能够迅速协作的安全、IT 和法务人员。团队还应该追问当初为什么采用拦截的做法，并要求此类决策必须经过评审。

从长远看，ISO 27001 风险评估（CERTIKIT, 2021）给了 Gogo 一套可重复执行的方法，用来识别、分析和应对风险。每一项风险都对应四个 T 之一：treat（处置，即改变风险）、tolerate（容忍，即保留风险）、terminate（终止，即规避风险），或 transfer（转移，即分担风险），例如购买保险。我会把转移放在最后考虑，因为保险增加了成本，却不能防止事件发生。

## 给 Web 开发者的启示

浏览器是靠拒绝伪造的证书才抓住 Gogo 的。开发者可以让这层保护更牢固：

1. **启用 HSTS**。`Strict-Transport-Security` 响应头（Hodges et al., 2012）让浏览器对你的域名只使用 HTTPS。它能防止连接被降级为明文 HTTP，也不让用户跳过证书错误继续访问。请加上 `includeSubDomains`，并考虑加入预加载列表（preload list），让首次访问也受到保护。
2. **绝不要关闭证书校验**。Node.js 的 `rejectUnauthorized: false` 或 `curl -k` 这类设置，去掉的恰恰是让 Gogo 暴露的那项检查。在测试环境中，应改为信任你指定的测试 CA。
3. **保护 cookie**。给会话 cookie 加上 `Secure`，让它只通过 HTTPS 发送；加上 `HttpOnly`，让脚本读不到它；并设置 `SameSite`，限制跨站发送。
4. **消除混合内容**。每一个脚本、每一份样式表、每一次 API 调用都要通过 HTTPS 加载；只要有一个 HTTP 资源，攻击者就有了可乘之机。CSP 指令 `upgrade-insecure-requests` 可以帮上忙。
5. **监控你的证书**。Certificate Transparency（证书透明度）日志会列出公共 CA 颁发的证书，所以你能发现自己域名下出现了意料之外的证书。这可以发现 CA 的失误或滥用；至于像 Gogo 那样由不受信任的颁发者颁发的证书，浏览器本来就会拒绝。

## 结论

中间人攻击并不新鲜，但 Gogo 的案例说明，受信任的服务提供商多么容易变成那个中间人。浏览器的证书检查发现了它，一个看得懂警告的人把事情说了出来。开发者可以让伪造的证书一用就大声报错；管理者则可以训练团队把警告当作信号，而不是噪音。

## 参考资料

- CERTIKIT. (2021, March 19). ISO 27001 risk assessment. Retrieved from https://certikit.com/iso27001-risk-assessment/
- Felt, A. P. (2015, January 2). *hey @Gogo, why are you issuing \*.google.com certificates on your planes?* [Tweet]. Twitter.
- Gruber, J. (2016, February 26). Gogo Wi-Fi and Email Security. *Daring Fireball*. Retrieved from https://daringfireball.net/linked/2016/02/26/gogo-email-security
- Hodges, J., Jackson, C., & Barth, A. (2012). *HTTP Strict Transport Security (HSTS)* (RFC 6797). IETF. Retrieved from https://www.rfc-editor.org/rfc/rfc6797
- McAfee. (2015, January 12). To Preserve Bandwidth, Gogo Inflight Executes a Man-in-the-Middle Attack. Retrieved from https://www.mcafee.com/blogs/consumer/consumer-threat-reports/gogo-hacking-customers/
- Nohe, P. (2019, April 30). Taking a Closer Look at the SSL/TLS Handshake. Retrieved from https://www.thesslstore.com/blog/explaining-ssl-handshake/
- Petrow, S. (2016, February 24). I got hacked mid-air while writing an Apple-FBI story. Retrieved from https://www.usatoday.com/story/tech/columnist/2016/02/24/got-hacked-my-mac-while-writing-story/80844720/
- Runway Girl Network. (2015, January 13). Gogo no longer issuing fake Google SSL certificates. Retrieved from https://runwaygirlnetwork.com/2015/01/gogo-no-longer-issuing-fake-google-ssl-certificates/
- Shorter, T. (2014, February 22). Apple's SSL Bug: Another Man-in-the-Middle Attack. Retrieved from https://www.keyfactor.com/blog/apples-ssl-flaw-another-man-middle-attack/

### 延伸阅读

- Rapid7. (n.d.). Man-in-the-Middle (MITM) Attacks. Retrieved from https://www.rapid7.com/fundamentals/man-in-the-middle-attacks/
- Ristic, I. (2014). *Bulletproof SSL and TLS: Understanding and Deploying SSL/TLS and PKI to Secure Servers and Web Applications*. Feisty Duck.
