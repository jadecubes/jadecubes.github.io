---
title: '提升对 SSL 警告的理解：直接提问与类比'
description: '一个直接的问题加上一个熟悉的类比，能否帮助人们看懂浏览器的证书警告？一个警告原型，以及一项有 103 位受访者参与的问卷调查。'
pubDate: 2025-01-26
updatedDate: 2026-11-29
socialImage: '../../../assets/ssl-warnings/fig2-proposed-design.png'
---

## 摘要

一个直接的问题加上一个熟悉的类比，能否帮助人们看懂浏览器的证书警告？我针对网上银行场景设计了一个警告，并对 103 位受访者做了问卷调查，了解他们识别出了哪些风险、接下来会怎么做。看过原型之后，84.5% 的受访者指出数据可能面临风险，但也有 35% 表示，如果事情紧急，仍会继续。一些受访者认为标题“Are you the next victim?”（你会是下一个受害者吗？）很吓人，或者让人联想到杀毒软件的垃圾信息；另一些人希望有明确的下一步。根据这些反馈，我去掉了这个问句，并补充了操作指引。修订后的原型尚未评估。

## 引言

互联网是 20 世纪最伟大的发明之一，它加快了信息和知识的传播，却也成了滋生犯罪的温床。2018 年，美国上报的网络犯罪损失约 27 亿美元（FBI, 2019）。为了保护网络空间，人们设计了 SSL/TLS 并部署到网站上，让用户与网站交换的数据不被窃听或篡改。浏览器用户通过 HTTPS 打开网页时，就会建立一个 SSL/TLS 连接。

概括地说，HTTPS 连接的建立过程如下：

1. 与浏览器建立 TCP 连接之后，服务器把自己的证书发送给浏览器，该证书由证书颁发机构（Certificate Authority，CA）签名。
2. 浏览器构建一条信任链，一直追溯到存储在客户端的根证书，以此验证服务器的证书。它还会检查证书是否有效，例如主机名是否匹配、证书是否已过期。这一步称为证书验证。

如果一切顺利，HTTPS 页面就会加载出来。如果证书验证失败，浏览器会改为显示 HTTPS 错误警告（图 1）。

![Edge 的证书警告，标题为“This site is not secure”（此站点不安全）](../../../assets/ssl-warnings/fig1a-edge.png)

*图 1a. Edge 44*

![Chrome 的证书警告，标题为“Your connection is not private”（您的连接不是私密连接），并显示错误 NET::ERR_CERT_AUTHORITY_INVALID](../../../assets/ssl-warnings/fig1b-chrome.png)

*图 1b. Chrome 80*

![Safari 的证书警告，标题为“This Connection Is Not Private”（此连接非私密连接）](../../../assets/ssl-warnings/fig1c-safari.png)

*图 1c. Safari*

![Firefox 的证书警告，标题为“Warning: Potential Security Risk Ahead”（警告：前方有潜在的安全风险）](../../../assets/ssl-warnings/fig1d-firefox.png)

*图 1d. Firefox 74*

受过专业训练的信息技术人员具备相应的知识，能够理解 SSL 警告所描述的安全风险。没有受过这类训练的人未必看得懂警告，可能会继续访问网站。个人信息可能因此泄露。

为了让这类警告更容易理解，我另外设计了一个警告，并用理解程度来衡量它的效果，也就是用户有多了解继续访问网站会有的数据风险。

我找了 103 位受访者，用问卷测试这个新的 SSL 警告设计。看过之后，84.5% 的受访者指出数据可能面临风险。不过，有 35% 表示如果急需访问该网站，仍会继续；还有一些受访者希望下一步更明确。我根据这些回答修改了设计。修订后的原型尚未测试。

## 动机

我的动机来自我最好的朋友的遭遇。此外，现有的 SSL 警告也还有很大的改进空间。

### 我朋友的故事

2014 年平安夜前后，我最好的朋友遭遇网络钓鱼，一周之内损失了 $150,000，那是她三年工资攒下的积蓄。更糟的是，她还得瞒着家人，装作一切如常。她挺过来了，但孤独、屈辱、绝望和悲伤，把她变成了一个我几乎认不出来的人。她的损失与证书警告无关，却让我看到人们多么容易相信自己在网上看到的东西，以及误解一个信号可能要付出多大的代价。目睹了这一切，我决定用自己的技能和知识，让网络空间更安全。

### “理解”的定义

理想情况下，好的 SSL 警告设计应当让用户更理解网络空间的潜在危险。我把这种理解分为以下几类：

- **威胁来源**：用户有多清楚，自己的电脑与网站服务器之间可能有攻击者。
- **数据风险**：用户有多清楚，自己的个人数据可能遭窃听或篡改。
- **误报**：用户有多清楚，没有攻击时 SSL 警告也可能出现，例如证书已过期，或设备的时钟设错（Acer et al., 2017）。

但在实践中，一个设计不可能既简单、简短、具体，又同时传达这三类理解。因此必须排出优先级，只能顾及最关键的那一类。数据风险是用户最切身的问题，所以新设计把重点放在加深对数据风险的理解上。具体取舍如下：

- **威胁来源**：威胁来源要先收集到足够多的用户个人数据，才会发起攻击或诈骗。因此，阻断数据风险的优先级更高，识别威胁来源不在我对“理解”的定义之内。
- **误报**：用户在阅读 SSL 警告时，不必意识到误报的可能；他们可以通过修订版设计中的 Solutions（解决方法）链接了解这一点，后文会有说明。因此，误报也不在我对“理解”的定义之内。

### 启发这一设计的文献

已有研究表明，用户并不完全理解现有 SSL 警告的含义（Dhamija et al., 2006）。理解不够时，用户是否遵从警告既不稳定，也难以预测。

#### 理解不足，遵从度就低

如果对安全警告理解不够，用户只能靠猜，抱着“应该不会有事”的心态做决定，因而容易做出有风险的选择。Bravo-Lillo et al. (2011) 建立的心智模型表明，用户看不懂安全警告时，决策过程既漫长又容易出错。Felt et al. (2015) 发现，Chrome 一款立场鲜明（opinionated）的新 SSL 警告，让听从警告的用户多了将近 30%，但理解程度依然偏低。

#### 自我提问

Daiute and Kruidenier (1985) 提出，自我提问能够改善年轻写作者的修改过程，因为它能促使他们认真阅读自己写下的文字。大学生自我提问，也更能理解课堂讲授的内容（King, 1989）。

#### 类比

类比是另一种帮助学习者加深理解的策略，教育工作者广泛使用。Hayes and Tierney (1980) 发现，学生可以借助类比扩充背景知识。Bean et al. (1985) 则展示了类比如何帮助学生理解陌生的科学概念。

## 设计新的警告

我参考了不同领域的文献，为网页浏览器提出了一个新的警告设计，如图 2 所示。本节介绍这个设计是怎么来的。

![我提出的警告：一个红色问号图标、标题“Are You the Next Victim?”，以及把网络连接比作一场对话的文字](../../../assets/ssl-warnings/fig2-proposed-design.png)

*图 2. 我提出的 SSL 警告设计*

### 布局

在平面设计中，文字通常采用左对齐，因为整齐的左边缘更便于阅读（Ambrose Designs, 2014），如图 3 所示。这或许可以解释，为什么图 1 中各个 SSL 警告的标题和段落全都是左对齐的。

![同样的两段文字采用两种排版方式。左对齐的文字左边缘整齐，每一行都从同一条边线开始。居中的文字左边缘参差不齐，每一行的起始位置各不相同。](../../../assets/ssl-warnings/fig3-alignment-comparison.png)

*图 3. 左对齐与居中对齐段落的比较。来源：Ambrose Designs (2014)*

把文字排成左对齐的段落是合理的。不过，我决定让问号图片居中。这样改有两个原因。

- 这张图片不是文字，所以人不会把它当作文字来读。我把它放在中间，让观看者清楚地知道自己面对的是什么问题。
- 提问有助于观看者理解，所以这个 SSL 警告设计直接向观看者提出一个问题。因此我在标题上方放了一张问号图片。

### 问号图片

为了促使用户在继续之前多想一想，并提醒他们要为自己的决定负责，我加了一张问号图片。它提醒用户，现在正是做出明智决定的时候。

### 提问

具体来说，这个问题是“Are you the next victim?”。它帮助用户了解自己可能面临的最坏后果。

### 对话类比

我把网络连接这个概念比作双方之间的一场对话。在对话中，人们可以散播仇恨，也可以表达感激，好事坏事都可能发生。网络连接同样如此。

## 验证

### 问卷设计

#### 问卷题目

新的 SSL 警告设计预期能让用户更了解不安全的网络连接中隐藏的数据风险。为了衡量这种理解，我设计了几道题目，看受访者能否把同样的理解运用到略有不同的情境中。

在问卷中，我先请受访者设想：他们尝试连接 Bank of America 的官方网站时，Chrome 弹出了 SSL 警告。随后他们回答以下问题：

1. What might happen if you ignore this SSL warning and continue to connect this Bank of America website?（如果你忽略这个 SSL 警告，继续连接这个 Bank of America 网站，可能会发生什么？）
2. Which steps may you take after reading such a SSL warning?（看到这样的 SSL 警告之后，你可能会采取哪些步骤？）
3. Let's imagine another situation. If you ignored this warning while paying bills online, how likely is it that a hacker could see your bank account balance?（我们来设想另一种情况。如果你在网上缴费时忽略了这个警告，黑客看到你银行账户余额的可能性有多大？）
4. Do you think this new SSL warning design is more understandable than the original one? Tell us your opinions.（你认为这个新的 SSL 警告设计比原来的更容易理解吗？请告诉我们你的看法。）

第 1 题和第 2 题以复选框作答。第 3 题采用李克特式五点量表，从“Unlikely”（不太可能，1）到“Very likely”（非常可能，5）。第 4 题是简答题，用于收集受访者的意见。

### 问卷结果

#### 样本量

本次问卷共收到 103 份答卷。

#### 受访者构成

问卷受访者大多是 Tufts University 的学生、我的同事或朋友。多数受访者的年龄在 18 到 64 岁之间。

#### 讨论

看过这个新设计后，84.5% 的受访者识别出了潜在的数据风险（图 4）。被问到接下来会怎么做时，最常见的回答（44.7%）是联系对方（在本问卷中即 Bank of America）把情况弄清楚（图 5）。有意思的是，35% 的受访者表示，如果事情确实很紧急，他们会继续这次连接。在缴费的情境中，68% 的受访者认为黑客看到自己账户余额的可能性偏高（在量表上选择 4 或 5）（图 6）。

![103 份答卷的柱状图：银行用户名和密码可能被盗，87（84.5%）；可能被安装恶意软件，40（38.8%）；黑客可能登录你的银行账户，71（68.9%）；银行账户设置可能被更改，71（68.9%）；接到黑客打来的电话，45（43.7%）](../../../assets/ssl-warnings/fig4-q1-responses.png)

*图 4. 问题“What might happen if you ignore this SSL warning and continue to connect this Bank of America website?”的作答情况*

![103 份答卷的柱状图：联系 Bank of America，46（44.7%）；停止连接并等待，40（38.8%）；另有两个未显示标签的选项，分别为 36（35%）和 12（11.7%）；其他四个回答各 1 份](../../../assets/ssl-warnings/fig5-q2-responses.png)

*图 5. 问题“Which steps may you take after reading such a SSL warning?”的作答情况*

![103 份答卷的柱状图，量表为 1 到 5：1，3（2.9%）；2，6（5.8%）；3，24（23.3%）；4，33（32%）；5，37（35.9%）](../../../assets/ssl-warnings/fig6-q3-responses.png)

*图 6. 问题“Let's imagine another situation. If you ignored this warning while paying bills online, how likely is it that a hacker could see your bank account balance?”的作答情况*

在简答题中，一些受访者表示新设计更有警示性、更贴近个人，也更容易理解。但要注意，另一些受访者觉得新设计的直接提问太吓人，说它像杀毒软件的垃圾信息。还有人认为旧设计中的感叹号图片更有警示性，因而更好。也有受访者提到，无论出现的是哪一种警告设计，他们仍然不知道下一步该怎么做。表 1 汇总了这些反馈。

| | 旧的 SSL 警告设计 | 新的 SSL 警告设计 |
| --- | --- | --- |
| 表达方式 | 不太清楚 | 太吓人、太像标题党、夸大危险 |
| 给人的感受 | 让你自己拿主意 | 更贴近个人 |
| 可读性 | 清楚 | 啰嗦 |
| 图片 | 感叹号更清楚／有警示性 | N/A |

*表 1. 受访者对新旧警告设计的反馈*

## 改进警告

根据这些回答，我把设计修改成了第二个原型（图 7）。这个修订后的原型尚未测试。

![修订后的警告：一个停止标志、标题“This connection is non-private”（此连接不是私密连接）、一段使用对话类比的简短说明，以及 Solutions 和 Details（详细信息）链接](../../../assets/ssl-warnings/fig7-revised-prototype.png)

*图 7. 修订后的原型（尚未测试）*

### 警告图片

感叹号图片固然有警示性，但我改用停止标志，以强调必须停止这次连接。

### 标题

我不再使用直接提问，而是采用与旧版 SSL 警告设计相近的标题“This connection is non-private”，避免带有威胁的语气。

### 说明

为了保持简洁，说明文字只包含类比和潜在的数据风险。

### Solutions（解决方法）

这个链接会把用户带到另一个页面，上面列出了解决该警告的建议步骤。我建议的清单如下。

1. 不要继续访问。
2. 检查你使用的有线或无线连接是否安全。
3. 检查你输入的网址是否正确。
4. 致电网站所有者寻求帮助。
5. 把网页浏览器更新到最新版本。
6. 把操作系统更新到最新版本。
7. 检查设备的日期和时间是否正确。

### Details（详细信息）

Details 链接会展开该警告的技术细节。

## 结论

这份报告展示了一种可能：借助人们已有的知识来学习新东西。新知识每天都在出现，但背后的逻辑往往与旧知识背后的逻辑相似。如果设计者能把这种逻辑呈现好，也许每个人都能发挥潜力，成为懂技术的人。

## 参考文献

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
