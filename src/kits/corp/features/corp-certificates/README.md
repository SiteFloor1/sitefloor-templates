# corp-certificates (Starter)

The firm's certificates, each with the standard, scope, certificate number, the body that issued it, its expiry date
and a link to check it (UKAS CertCheck or the body's own register). A certificate is shown up to and including its
expiry day: the build leaves out expired ones and the browser removes any that expire after the build. With none
current, the section says "Ask us for our current certificates". Every field is required; a client's number can't be
the demo's zeros. We never add, format or guess a certificate.

```json
"certificates": { "title": "Certificates, current today", "items": [{ "standard": "ISO 9001:2015", "scope": "…", "number": "…", "body": "…", "expires": "2028-03-14", "checkUrl": "https://…" }] }
```
