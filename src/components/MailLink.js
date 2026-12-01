"use client";
import { useEffect, useState } from "react";

// Cloudflare's "Email Address Obfuscation" feature rewrites any raw
// `mailto:` href (and plain-text email address) it finds in the
// server-rendered HTML. The rewritten href points at
// /cdn-cgi/l/email-protection#<hash> -- several SEO crawlers check link
// status with the URL's fragment stripped, so that reserved path
// legitimately 404s there, which is why it showed up as a broken link on
// every single page (this link lives in the global Footer/menu).
// Building the address only after mount means the server response never
// contains the literal "mailto:" string or address text in the first
// place, so there's nothing for Cloudflare to rewrite.
const USER = "info";
const DOMAIN = "aone.no";

export default function MailLink({ className, textClassName, icon }) {
  const [email, setEmail] = useState(null);

  useEffect(() => {
    setEmail(`${USER}@${DOMAIN}`);
  }, []);

  const Wrapper = email ? "a" : "span";

  return (
    <Wrapper {...(email ? { href: `mailto:${email}` } : {})} className={className}>
      {icon}
      <span className={textClassName}>{email || " "}</span>
    </Wrapper>
  );
}
