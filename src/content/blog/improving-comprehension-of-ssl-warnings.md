---
title: 'Improving Comprehension of SSL Warnings: Direct Question Asking and Analogy'
description: 'Can a direct question and a familiar analogy help people understand a browser certificate warning? A prototype warning and a survey of 103 respondents.'
pubDate: 2025-01-26
updatedDate: 2026-11-29
socialImage: '../../assets/ssl-warnings/fig2-proposed-design.png'
---

## Abstract

Can a direct question and a familiar analogy help people understand a browser certificate warning? I designed a warning for an online banking scenario and surveyed 103 respondents about the risks they recognized and what they would do next. After viewing the prototype, 84.5% identified a potential data risk, while 35% said they would continue if the task were urgent. Some respondents described the headline, "Are you the next victim?", as frightening or reminiscent of antivirus spam. Others wanted a clear next step. Based on that feedback, I removed the question and added guidance. The revised prototype has not yet been evaluated.

## Introduction

The internet, one of the greatest inventions of the 20th century, speeds up the spread of information and knowledge, but it has also become a hotbed of crime. In 2018, reported losses from internet crime in the United States reached about $2.7 billion (FBI, 2019). To secure cyberspace, SSL/TLS was designed and introduced to websites to protect the data that users exchange with them from eavesdropping and tampering. An SSL/TLS connection is set up when a browser user opens a web page through HTTPS.

At a high level, an HTTPS connection is set up as follows:

1. After setting up a TCP connection with the browser, the server sends the browser its certificate, signed by a Certificate Authority (CA).
2. The browser verifies the server's certificate by building a chain of trust up to a root certificate stored on the client. It also checks the certificate's validity, for example whether the hostname matches and whether the certificate has expired. This step is called certificate validation.

The HTTPS page loads if everything goes well. If the certificate validation fails, the browser shows an HTTPS error warning instead (Figure 1).

![Edge certificate warning titled "This site is not secure"](../../assets/ssl-warnings/fig1a-edge.png)

*Figure 1a. Edge 44*

![Chrome certificate warning titled "Your connection is not private" with the error NET::ERR_CERT_AUTHORITY_INVALID](../../assets/ssl-warnings/fig1b-chrome.png)

*Figure 1b. Chrome 80*

![Safari certificate warning titled "This Connection Is Not Private"](../../assets/ssl-warnings/fig1c-safari.png)

*Figure 1c. Safari*

![Firefox certificate warning titled "Warning: Potential Security Risk Ahead"](../../assets/ssl-warnings/fig1d-firefox.png)

*Figure 1d. Firefox 74*

Trained information technology professionals have the knowledge to understand the security risk that an SSL warning describes. People without that training may not understand the warning and might continue to the website. This can expose their personal information.

To increase understanding of this warning, I designed another warning. I evaluated its effectiveness by comprehension: how well a user understands the data risk of continuing to the website.

I tested my new SSL warning design with 103 survey respondents. After viewing it, 84.5% identified a potential data risk. However, 35% said they would proceed if they urgently needed to access the website, and some respondents asked for clearer next steps. Based on these responses, I revised the design. The revised prototype has not yet been tested.

## Motivation

I was motivated by my best friend's experience. The current SSL warnings also have a lot of room for improvement.

### My Friend's Story

Around Christmas Eve in 2014, my best friend was phished and lost $150,000 in a week: the savings she had built up from three years of salary. Worse, she had to hide it from her family and pretend everything was fine. She survived, but loneliness, humiliation, desperation, and sadness turned her into someone I barely recognized. Her loss didn't involve a certificate warning, but it showed me how easily people trust what they see online, and how much one misunderstood signal can cost. Witnessing this, I decided to use my skills and knowledge to make cyberspace safer.

### Definition of Comprehension

Ideally, a good SSL warning design should increase the user's comprehension of potential danger in cyberspace. I divide this comprehension into the following categories:

- **Threat source.** The extent to which the user realizes that an attacker may be in the middle between the user's computer and the website's server.
- **Data risk.** The extent to which the user realizes that their personal data is at risk of eavesdropping or tampering.
- **False positives.** The extent to which the user realizes that the SSL warning might display in the absence of an attack, for example when a certificate has expired or the device's clock is set incorrectly (Acer et al., 2017).

In practice, however, a design can't be simple, brief, and specific while also conveying all three types of comprehension. So comprehension has to be prioritized, and only the most crucial type can be achieved. Data risk is the most immediate concern for the user, so the new design focuses on increasing understanding of data risk. The trade-offs are listed below:

- **Threat source.** A threat source launches attacks or scams once it has collected enough of the user's personal data. So stopping the data risk is the higher priority, and recognizing the threat source is not in my definition of comprehension.
- **False positives.** The user doesn't have to realize the possibility of false positives when reading the SSL warning; they can learn about it from the Solutions link in the revised design, described in a later section. So false positives are not in my definition of comprehension.

### Motivating Literature

Prior studies have shown that users don't fully understand the meaning of current SSL warnings (Dhamija et al., 2006). Without enough comprehension, adherence is fragile and unpredictable.

#### Little Comprehension Leads to Less Adherence

Without enough comprehension of a security warning, a user can only guess and decide with an everything-will-be-okay mindset, and so tends to make a risky decision. Bravo-Lillo et al. (2011) built a mental model showing that, when a user doesn't understand a security warning, the decision-making process is long and error-prone. Felt et al. (2015) found that a new, opinionated Chrome SSL warning led nearly 30% more users to heed the warning, but comprehension remained low.

#### Self-Questioning

Daiute and Kruidenier (1985) proposed that self-questioning can improve young writers' revising, because it engages them in reading their own texts. For college students, self-questioning can also increase comprehension of lectures (King, 1989).

#### Analogy

Analogy, another strategy to increase learners' comprehension, is used extensively by educators. Hayes and Tierney (1980) found that students can increase background knowledge through analogy. Bean et al. (1985) illustrated how analogies can help students understand unfamiliar concepts in science.

## Designing a New Warning

Based on literature from different fields, I propose a new warning design for web browsers. Figure 2 shows my proposed design. In this section, I describe how I came up with it.

![Proposed warning: a red question-mark icon, the headline "Are You the Next Victim?", and text comparing an internet connection to a conversation](../../assets/ssl-warnings/fig2-proposed-design.png)

*Figure 2. My proposed SSL warning design*

### Layout

In graphic design, text is usually left-aligned because a straight left edge is easier to read (Ambrose Designs, 2014), as Figure 3 shows. This may explain why the titles and paragraphs of the SSL warnings in Figure 1 are all left-aligned.

![The same two paragraphs set two ways. Left-aligned text has a straight left edge, so each line starts at the same edge. Centered text has a ragged left edge, so each line starts at a different edge.](../../assets/ssl-warnings/fig3-alignment-comparison.png)

*Figure 3. The comparison of left-aligned and center-aligned paragraphs. Source: Ambrose Designs (2014)*

It's reasonable to display text in left-aligned paragraphs. However, I decided to center the question-mark image. There are two reasons for this change.

- The image is not text, so it is not read as text. I placed it in the middle to give the viewer a clear idea of the issue they are facing.
- Because asking a question helps the viewer understand, this SSL warning design asks the viewer a direct question. So I show a question-mark image above the title.

### The Question-Mark Image

To prompt users to think more before they move on, and to alert them that they are responsible for their decisions, I added a question-mark image. It reminds them that now is the time to make a good decision.

### Question Asking

Specifically, the question is, "Are you the next victim?" This question helps users understand the worst consequence they might face.

### The Conversation Analogy

I convert the concept of an internet connection into a conversation between two parties. In a conversation, people can spread hatred or show gratitude — either good or bad things can happen. The same is true of an internet connection.

## Verification

### Survey Design

#### Survey Questions

The new SSL warning design is expected to increase the user's understanding of the data risk hidden in an insecure network connection. To measure that understanding, I designed questions to see if the respondent could apply the same understanding to slightly different situations.

In the survey, respondents were first asked to imagine that an SSL warning appears in Chrome when they try to connect to Bank of America's official site. Then they answered the questions below:

1. What might happen if you ignore this SSL warning and continue to connect this Bank of America website?
2. Which steps may you take after reading such a SSL warning?
3. Let's imagine another situation. If you ignored this warning while paying bills online, how likely is it that a hacker could see your bank account balance?
4. Do you think this new SSL warning design is more understandable than the original one? Tell us your opinions.

Questions 1 and 2 provide checkboxes for answers. Question 3 has a five-point Likert-style scale, ranging from "Unlikely" (1) to "Very likely" (5). Question 4 is a short-answer question to collect respondents' opinions.

### Survey Results

#### Sample Size

The survey received 103 responses.

#### Demographics

Most of the survey respondents were Tufts University students, colleagues, or friends of mine. The majority of respondents were between 18 and 64 years old.

#### Discussion

With this new design, 84.5% of respondents identified the potential data risk (Figure 4). When asked what they would do next, the most common answer (44.7%) was to contact the other party, Bank of America in this survey, to figure things out (Figure 5). Interestingly, 35% of respondents said they would continue this connection if things were really urgent. In the bill-paying situation, 68% rated it likely (4 or 5 on the scale) that a hacker could see their account balance (Figure 6).

![Bar chart of 103 responses: bank username and password might be stolen, 87 (84.5%); malware might be installed, 40 (38.8%); hackers might log in to your bank account, 71 (68.9%); bank account configuration might be changed, 71 (68.9%); phone calls from hackers, 45 (43.7%)](../../assets/ssl-warnings/fig4-q1-responses.png)

*Figure 4. Responses to the question, "What might happen if you ignore this SSL warning and continue to connect this Bank of America website?"*

![Bar chart of 103 responses: contact Bank of America, 46 (44.7%); stop connecting and wait, 40 (38.8%); 36 (35%) and 12 (11.7%) for two options whose labels are not shown; four other answers with 1 response each](../../assets/ssl-warnings/fig5-q2-responses.png)

*Figure 5. Responses to the question, "Which steps may you take after reading such a SSL warning?"*

![Bar chart of 103 responses on a scale of 1 to 5: 1, 3 (2.9%); 2, 6 (5.8%); 3, 24 (23.3%); 4, 33 (32%); 5, 37 (35.9%)](../../assets/ssl-warnings/fig6-q3-responses.png)

*Figure 6. Responses to the question, "Let's imagine another situation. If you ignored this warning while paying bills online, how likely is it that a hacker could see your bank account balance?"*

In the short-answer question, some respondents indicated that the new design is more alarming, personal, and understandable. However, it's important to note that other respondents found the new design's direct question too frightening, and said it felt like antivirus spam. Some also suggested that the exclamation-mark image of the old design was more alarming and therefore better. Some respondents also mentioned that they still don't know what to do next when either warning design shows. Table 1 summarizes this feedback.

| | Old SSL warning design | New SSL warning design |
| --- | --- | --- |
| Ways of expression | Not very clear | Too frightening, too clickbaity, exaggeration of danger |
| How it is felt | Leaves it up to you | More personal |
| Readability | Clear | Verbose |
| Image | Exclamation mark is clearer/alarming | N/A |

*Table 1. Respondent feedback on the old and new warning designs*

## Improving the Warning

Based on the responses, I revised the design into a second prototype (Figure 7). This revised prototype has not yet been tested.

![Revised warning: a stop sign, the title "This connection is non-private", a short explanation using the conversation analogy, and Solutions and Details links](../../assets/ssl-warnings/fig7-revised-prototype.png)

*Figure 7. Revised prototype (not yet tested)*

### The Warning Image

Although the exclamation-mark image is alarming, I use a stop sign to emphasize the need to stop the connection.

### Title

Instead of the direct question, I use a title close to the ones in the old SSL warning designs, "This connection is non-private", to avoid a threatening tone.

### Explanation

To stay concise, the explanation includes only the analogy and the potential data risk.

### Solutions

This link takes the user to another page listing suggested steps to resolve the warning. My suggested list is below.

1. Stop proceeding.
2. Check if you are using a secure wired or wireless connection.
3. Check if you entered the correct website address.
4. Call the website owner to get help.
5. Update the web browser to its latest version.
6. Update the operating system to its latest version.
7. Check that your device's date and time are correct.

### Details

The Details link expands the technical details of this warning.

## Conclusion

This report illustrates the possibility of using what people already know to learn something new. New knowledge appears every day, but the logic behind it is often similar to the logic behind older knowledge. If designers can present that logic well, maybe everyone can unlock the potential of being tech-savvy.

## References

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
