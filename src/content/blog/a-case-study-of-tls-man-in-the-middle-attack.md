---
title: 'A Case Study of a TLS Man-in-the-Middle Attack'
description: 'How a browser caught Gogo in-flight Wi-Fi substituting its own certificate for Google''s, how a team would investigate a malicious case, and what web developers can do about it.'
pubDate: 2025-01-26
socialImage: '../../assets/tls-mitm/fig1-gogo-certificate.png'
---

## Overview of the Attack

TLS (Transport Layer Security) encrypts most traffic on the web. During the handshake, it uses asymmetric cryptography to verify the server and agree on session keys. After that, faster symmetric cryptography encrypts the data.

The server proves its identity with a certificate, and by showing it holds the certificate's private key. If an attacker can get the browser to accept a forged certificate, they can sit between the browser and the real site, decrypting, reading, and re-encrypting the traffic. This is a TLS man-in-the-middle (MITM) attack.

## The Gogo Incident

Gogo provided in-flight Wi-Fi on many US airlines. In January 2015, Chrome security engineer Adrienne Porter Felt reported that, while accessing YouTube over Gogo's in-flight Wi-Fi, her browser received a certificate for `*.google.com` signed by Gogo. The browser flagged the issuer as untrusted, and she posted a screenshot of the warning on Twitter (Felt, 2015).

![Chrome's certificate viewer on https://www.youtube.com, with the address bar marked as insecure. The certificate is for *.google.com, issued by 10.240.31.12, with the error "This certificate was signed by an untrusted issuer". The subject organization is Google Inc; the issuer organization is Gogo.](../../assets/tls-mitm/fig1-gogo-certificate.png)

*The certificate Felt's browser received: for `*.google.com`, issued by Gogo. Screenshot posted by Adrienne Porter Felt on Twitter, January 2015.*

Gogo said it used a proxy to block selected video streams and save bandwidth, and that it did not collect user information (McAfee, 2015). The security concern was what the design made possible: if a browser accepted the substitute certificate and sent an HTTPS request, the proxy could read that request, including any cookies sent with it. On January 13, 2015, Gogo confirmed it had stopped using the technique (Runway Girl Network, 2015).

Open Wi-Fi carried other risks too: in 2016, a journalist reported that another passenger on a Gogo flight had read his email (Petrow, 2016). Commentators attributed it to his connection to the mail server, which was not encrypted (Gruber, 2016). Every connection on a shared network needs TLS.

## How the Browser Caught It

In a typical full handshake, in both TLS 1.2 (used at the time) and today's TLS 1.3, the server sends its certificate after its hello message, and the browser validates it before any application data is exchanged (Nohe, 2019). The browser checks three things:

1. **Chain of trust:** the certificate must chain up to a root certificate authority (CA) the browser trusts.
2. **Hostname:** it must match the domain being visited.
3. **Validity:** it must be unexpired and not revoked.

![Table of the ten TLS 1.2 handshake messages between client and server: Client Hello, Server Hello, Certificate, Server Key Exchange, Server Hello Done, Client Key Exchange, Change Cipher Spec, Finished, Change Cipher Spec, Finished. The server sends its certificate in step 3.](../../assets/tls-mitm/fig2-tls12-handshake.png)

*Handshake in TLS 1.2 (Nohe, 2019)*

![Table of the three TLS 1.3 handshake steps. 1: the client sends Client Hello with supported cipher suites, a guess at the key agreement protocol, and a key share. 2: the server replies with Server Hello, the key agreement protocol, a key share, and Server Finished. 3: the client checks the certificate, generates keys, and sends Client Finished.](../../assets/tls-mitm/fig3-tls13-handshake.png)

*Handshake in TLS 1.3 (Nohe, 2019)*

The certificate Felt received was issued by Gogo, not a trusted CA, so the chain-of-trust check failed and the browser warned her. The certificate came from Gogo's proxy, not from Google's server; for anyone who proceeded past the warning, the proxy could decrypt the traffic and relay it.

![Diagram of a man-in-the-middle attack in four steps. 1: the end user's connection to www.website.com goes through the man in the middle. 2: the attacker establishes an SSL session with the intended website. 3: the website responds with its SSL certificate. 4: the attacker delivers a fraudulent look-alike certificate to the end user.](../../assets/tls-mitm/fig4-mitm.png)

*TLS man-in-the-middle attack (Shorter, 2014)*

## Investigating a Malicious Man-in-the-Middle

Gogo admitted the interception, but how would a response team investigate a malicious one, such as an insider's? The OODA loop (observe, orient, decide, act) gives a simple structure.

### Observe and Orient

1. **Capture the evidence.** Save the forged certificate, with its issuer and fingerprint, from the client. Packet captures help, but in a TLS 1.3 handshake the certificate is encrypted, so the client's copy is the reliable record.
2. **Locate the interceptor.** Correlate the certificate's fingerprint and timestamps with the operator's proxy logs and configuration records to find which system served it. A private IP address alone does not prove who operates a device.
3. **Rule out a rogue network.** Confirm users were on Gogo's real access point, not a look-alike "evil twin" hotspot.
4. **Check device and proxy configurations.** Review gateways and proxies for unauthorized TLS interception rules, and preserve their logs and configurations.
5. **Reproduce it.** Connect a clean test device. If it also gets the forged certificate, the problem is in the network.

### Decide and Act

1. **Contain without stopping service.** Move passengers to a clean network path and preserve the affected systems for analysis.
2. **Identify who did it.** For an internal machine, use access and login records to find who configured it. Then assess data exposure, user notification, and legal duties.
3. **Escalate externally if needed.** If traffic went to an outside machine, trace the redirection and involve the organization that owns it and, if needed, law enforcement.

## Incident Response and Risk Treatment

The incident response team (CIRT) needs security, IT, and legal staff who can work together quickly. It should also ask why interception was adopted and require such decisions to be reviewed.

Longer term, an ISO 27001 risk assessment (CERTIKIT, 2021) gives Gogo a repeatable way to identify, analyze, and handle risks. Each risk gets one of the four T's: treat (modify), tolerate (retain), terminate (avoid), or transfer (share), such as insurance. I would consider transfer last, since insurance adds cost without preventing incidents.

## Lessons for Web Developers

The browser caught Gogo by refusing a forged certificate. Developers can make that protection stronger:

1. **Enable HSTS.** The `Strict-Transport-Security` header (Hodges et al., 2012) makes browsers use only HTTPS for your domain. It blocks downgrades to plain HTTP and stops users from clicking through certificate errors. Add `includeSubDomains`, and consider the preload list to protect first visits.
2. **Never disable certificate validation.** Settings like `rejectUnauthorized: false` in Node.js or `curl -k` remove the exact check that exposed Gogo. For test environments, trust your specific test CA instead.
3. **Protect cookies.** Mark session cookies `Secure` so they are only sent over HTTPS, `HttpOnly` so scripts cannot read them, and set `SameSite` to limit cross-site sending.
4. **Eliminate mixed content.** Load every script, stylesheet, and API call over HTTPS; one HTTP resource gives an attacker an opening. The CSP directive `upgrade-insecure-requests` helps.
5. **Monitor your certificates.** Certificate Transparency logs list certificates issued by public CAs, so you can spot unexpected ones for your domains. This catches CA mistakes or abuse; certificates from untrusted issuers, like Gogo's, are already rejected by browsers.

## Conclusion

Man-in-the-middle attacks are not new, but the Gogo case shows how easily a trusted provider can become the middleman. The browser's certificate check caught it, and a person who understood the warning spoke up. Developers can make forged certificates fail loudly; leaders can train teams to treat warnings as signals, not noise.

## References

- CERTIKIT. (2021, March 19). ISO 27001 risk assessment. Retrieved from https://certikit.com/iso27001-risk-assessment/
- Felt, A. P. (2015, January 2). *hey @Gogo, why are you issuing \*.google.com certificates on your planes?* [Tweet]. Twitter.
- Gruber, J. (2016, February 26). Gogo Wi-Fi and Email Security. *Daring Fireball*. Retrieved from https://daringfireball.net/linked/2016/02/26/gogo-email-security
- Hodges, J., Jackson, C., & Barth, A. (2012). *HTTP Strict Transport Security (HSTS)* (RFC 6797). IETF. Retrieved from https://www.rfc-editor.org/rfc/rfc6797
- McAfee. (2015, January 12). To Preserve Bandwidth, Gogo Inflight Executes a Man-in-the-Middle Attack. Retrieved from https://www.mcafee.com/blogs/consumer/consumer-threat-reports/gogo-hacking-customers/
- Nohe, P. (2019, April 30). Taking a Closer Look at the SSL/TLS Handshake. Retrieved from https://www.thesslstore.com/blog/explaining-ssl-handshake/
- Petrow, S. (2016, February 24). I got hacked mid-air while writing an Apple-FBI story. Retrieved from https://www.usatoday.com/story/tech/columnist/2016/02/24/got-hacked-my-mac-while-writing-story/80844720/
- Runway Girl Network. (2015, January 13). Gogo no longer issuing fake Google SSL certificates. Retrieved from https://runwaygirlnetwork.com/2015/01/gogo-no-longer-issuing-fake-google-ssl-certificates/
- Shorter, T. (2014, February 22). Apple's SSL Bug: Another Man-in-the-Middle Attack. Retrieved from https://www.keyfactor.com/blog/apples-ssl-flaw-another-man-middle-attack/

### Further Reading

- Rapid7. (n.d.). Man-in-the-Middle (MITM) Attacks. Retrieved from https://www.rapid7.com/fundamentals/man-in-the-middle-attacks/
- Ristic, I. (2014). *Bulletproof SSL and TLS: Understanding and Deploying SSL/TLS and PKI to Secure Servers and Web Applications*. Feisty Duck.
