/**
 * The text of the three legal pages. Written from how the platform actually
 * works (USD wallet, supplier-fulfilled services, automatic refunds), with the
 * brand name and contact details filled in at render time. Have a lawyer
 * review before relying on it.
 */
export type LegalDoc = "terms" | "privacy" | "refund"

export interface LegalSection {
  title: string
  /** Paragraphs; `{brand}` is replaced with the brand name. */
  text?: string[]
  bullets?: string[]
}

export interface LegalContent {
  title: string
  summary: string
  sections: LegalSection[]
}

export const LEGAL_UPDATED = "29 November 2026"

export const LEGAL: Record<LegalDoc, LegalContent> = {
  terms: {
    title: "Terms & Conditions",
    summary: "The rules for using {brand}: your account, your wallet, our services and what we each expect of the other.",
    sections: [
      {
        title: "Agreeing to these terms",
        text: [
          "These Terms & Conditions form a binding agreement between you and {brand} (\"we\", \"us\"). By creating an account or using the website, the mobile app or the API, you confirm that you have read and accepted them, together with our Privacy Policy and Refund Policy.",
          "If you do not agree, please do not use {brand}.",
        ],
      },
      {
        title: "Who can use {brand}",
        bullets: [
          "You must be at least 18 years old, or the age of majority where you live, and able to enter into a contract.",
          "You must give accurate information when you register and keep it up to date. You may need to verify your email address (and phone number, where we ask for one).",
          "Each person should hold one account. Creating several accounts to abuse promotions, referral rewards or limits is not allowed.",
          "You are responsible for everything done from your account. Keep your password private, and switch on two-factor sign-in in Settings for extra protection.",
        ],
      },
      {
        title: "What we offer",
        text: [
          "{brand} lets you buy digital services and pay for them from a prepaid wallet. Depending on what is switched on at the time, this includes:",
        ],
        bullets: [
          "Verified social media accounts, with credentials delivered to your orders.",
          "Virtual phone numbers for receiving SMS verification codes.",
          "Social media boosting such as followers, likes and views.",
          "Mobile data and airtime top-ups.",
          "eSIM, proxies and gift cards, which are labelled \"coming soon\" until they launch.",
          "A developer API for approved accounts.",
        ],
      },
      {
        title: "How services are fulfilled",
        text: [
          "We fulfil orders through third-party suppliers and providers. Availability, stock, prices, delivery speed and supported countries or platforms can change at any time without notice, and a service may be paused or removed. The price shown to you before you confirm is the price you pay.",
        ],
      },
      {
        title: "Your wallet and payments",
        bullets: [
          "Your wallet balance is held in US dollars. Orders are paid by deducting from that balance when you confirm them.",
          "You add funds through the payment methods shown in the wallet, which are provided by third-party payment processors. Where you pay in another currency or in crypto, we show you the amount before you pay. A funding fee may apply and is shown before you confirm.",
          "Funds are credited once the payment is confirmed. A payment that arrives late is still credited to your wallet.",
          "Wallet balance is not a bank account. It does not earn interest, cannot be withdrawn as cash and cannot be transferred to another person. Refunds are returned to the wallet as set out in the Refund Policy.",
          "You must have enough balance for an order to go through. We may set daily spending limits on accounts, and may hold or review a payment that looks suspicious.",
        ],
      },
      {
        title: "Orders",
        bullets: [
          "An order is placed when you confirm it and the amount has been deducted from your wallet.",
          "Check the details before you confirm. You are responsible for entering the right link, username or phone number, and for choosing a service that works for what you need.",
          "Order status is shown in your dashboard. Where an order cannot be completed, it is refunded under the Refund Policy.",
        ],
      },
      {
        title: "Spend levels, discounts and referrals",
        text: [
          "Your total spend can unlock a higher level with a lower price. Levels, thresholds and discounts are set by us and can change. Where the referral programme is available, rewards are released under the rules shown in the app and may be withheld or reversed if we find abuse, self-referral or fraud.",
        ],
      },
      {
        title: "Developer API",
        bullets: [
          "API access is requested from your account and is subject to approval and to a minimum wallet balance that we set.",
          "Keep your API tokens secret. Calls made with your token are treated as yours, and the same terms, prices and refund rules apply.",
          "We may rate-limit, restrict or revoke API access if it is misused or puts the platform at risk.",
        ],
      },
      {
        title: "What you must not do",
        bullets: [
          "Break any law, or use {brand} to commit fraud, impersonation, harassment, spam or any other harmful activity.",
          "Use numbers, accounts or boosts to deceive people, evade a ban, or violate the rules of the websites and platforms they are used on.",
          "Use stolen payment methods, dispute a valid payment in bad faith, or try to get a service without paying for it.",
          "Probe, attack, overload, scrape or reverse-engineer the platform, or interfere with other users.",
          "Resell or share your account, or let someone else use it, except through the API as permitted.",
        ],
      },
      {
        title: "Third-party platforms",
        text: [
          "{brand} is independent of the social networks, apps and websites our services relate to. Their rules and technical behaviour are outside our control. We cannot guarantee that a particular website will send a code to a given number, that boosted numbers will stay in place, or that a platform will not act against an account. You use these services at your own risk and are responsible for following the rules of the platforms you use them with.",
        ],
      },
      {
        title: "Support",
        text: [
          "If something goes wrong, open a ticket from Support in your dashboard, or use the contact details at the bottom of this page. Please include your order reference so we can help quickly.",
        ],
      },
      {
        title: "Suspension and closing accounts",
        text: [
          "We may restrict, suspend or close an account, and cancel or hold orders and wallet funds where needed, if we believe these terms have been broken, the account is at risk, or the law requires it. You can ask us to close your account at any time; unused wallet balance is not paid out in cash.",
        ],
      },
      {
        title: "Disclaimers and limits of liability",
        bullets: [
          "Services are provided \"as is\" and \"as available\". We do not promise uninterrupted or error-free service.",
          "To the fullest extent the law allows, we are not liable for indirect or consequential loss, loss of profit, or loss caused by third-party platforms, suppliers or payment processors.",
          "Our total liability for any claim relating to an order is limited to the amount you paid for that order.",
          "Nothing in these terms limits liability that cannot be limited by law.",
        ],
      },
      {
        title: "Indemnity",
        text: [
          "You agree to cover us against claims, losses and costs that arise from your breach of these terms, your misuse of the services, or your breach of the rules of any third-party platform.",
        ],
      },
      {
        title: "Changes to these terms",
        text: [
          "We may update these terms from time to time. The date at the top of the page shows the latest version. If you keep using {brand} after a change, you accept the updated terms. For material changes we will give notice in the app or by email.",
        ],
      },
      {
        title: "Governing law",
        text: [
          "These terms are governed by the laws of the Federal Republic of Nigeria, and the Nigerian courts have jurisdiction over any dispute, unless the law where you live gives you rights that cannot be waived.",
        ],
      },
    ],
  },

  privacy: {
    title: "Privacy Policy",
    summary: "What we collect when you use {brand}, why we collect it, who sees it and the choices you have.",
    sections: [
      {
        title: "Who we are",
        text: [
          "{brand} is the controller of the personal information described here. This policy applies to our website, mobile app and API.",
        ],
      },
      {
        title: "Information we collect",
        bullets: [
          "Account details: your name, username, email address, password (stored only in hashed form) and, where required, your phone number.",
          "Wallet and order data: deposits, purchases, refunds, balances, the links, usernames or phone numbers you enter on an order, and the codes or credentials delivered to you.",
          "Payment information: our payment processors handle your payment. We receive the status, amount, currency and reference of a payment, not your full card details.",
          "Support: the messages and attachments you send in tickets.",
          "Technical data: IP address, browser and device type, pages used and sign-in activity, which we use to keep accounts secure.",
          "Optional connections: if you link Telegram for notifications, we store the details needed to message you there.",
        ],
      },
      {
        title: "How we use it",
        bullets: [
          "To create and secure your account, and to run your wallet and orders.",
          "To pass your order to the supplier that fulfils it, and to refund you when it cannot be completed.",
          "To send service messages such as verification codes, receipts, order updates and security alerts.",
          "To give support and resolve disputes.",
          "To detect and prevent fraud, abuse and spam, and to enforce our terms.",
          "To improve the platform, and to meet legal and accounting duties.",
        ],
      },
      {
        title: "Who we share it with",
        text: ["We do not sell your personal information. We share only what is needed with:"],
        bullets: [
          "Suppliers and providers that fulfil your order, for example the details of a boosting target or the phone number for a data top-up.",
          "Payment processors that take and confirm your deposits.",
          "Service providers that host our systems and send email or notifications on our behalf.",
          "Authorities and professional advisers, where the law requires it or to protect our rights and users.",
        ],
      },
      {
        title: "Cookies and local storage",
        text: [
          "We use cookies and similar browser storage that are needed to keep you signed in and to remember settings such as light or dark mode. We also keep a random identifier in your browser to count visits to our website and to see which website or link brought visitors to us. We do not use any of these to sell advertising. You can clear or block them in your browser, but parts of the site may then stop working.",
        ],
      },
      {
        title: "Security",
        text: [
          "We use encryption in transit, hashed passwords, restricted access to systems, and optional two-factor sign-in. Sensitive data such as stored credentials is encrypted at rest. No system is perfectly secure, so please use a strong, unique password and tell us straight away if you suspect your account has been accessed.",
        ],
      },
      {
        title: "How long we keep it",
        text: [
          "We keep account data while your account is open. Transaction, order and wallet records are kept for as long as needed for accounting, fraud prevention and legal reasons, even if you close your account. After that we delete or anonymise them.",
        ],
      },
      {
        title: "International transfers",
        text: [
          "Our suppliers and service providers may be located in other countries, so your information may be processed outside the country where you live. We take steps to make sure it stays protected.",
        ],
      },
      {
        title: "Your choices and rights",
        bullets: [
          "Access and correct your details in Settings, or ask us for a copy of what we hold.",
          "Ask us to delete your account and personal data, subject to records we must keep.",
          "Turn off optional notifications, and unlink Telegram at any time.",
          "Object to or ask us to limit certain uses, where the law gives you that right.",
        ],
        text: ["To use any of these, contact us using the details below."],
      },
      {
        title: "Children",
        text: ["{brand} is not for anyone under 18, and we do not knowingly collect information from children."],
      },
      {
        title: "Changes to this policy",
        text: ["We may update this policy. The date at the top of the page shows the latest version, and we will tell you in the app or by email about material changes."],
      },
    ],
  },

  refund: {
    title: "Refund Policy",
    summary: "When an order is refunded, where the money goes and how long it takes, service by service.",
    sections: [
      {
        title: "The short version",
        bullets: [
          "Refunds go back to your {brand} wallet as US dollar balance, ready to use on your next order. They are not returned to your card, bank account or crypto wallet.",
          "In most cases a refund is automatic: when an order fails, expires or is cancelled we credit it without you having to ask.",
          "Once a service has been delivered, it is not refundable.",
        ],
      },
      {
        title: "Verified social media accounts",
        bullets: [
          "If fewer accounts are delivered than you ordered, the undelivered share is refunded.",
          "Each product shows a warranty period, usually 24 hours from delivery. If a delivered account is invalid within that period, report it through a support ticket with your order reference. After review we will replace it or refund its price.",
          "Outside the warranty period, or when an account stops working because of how it was used, no refund is given.",
        ],
      },
      {
        title: "Verification numbers",
        bullets: [
          "If no code arrives before the number expires, the order is cancelled and refunded automatically.",
          "You can cancel a number yourself while it is still waiting for a code. The refund is made once our supplier confirms the cancellation, so it may take a few minutes.",
          "If a code or message has been received, the order is complete and is not refunded.",
          "For rentals, cancellation and refund are only possible within the cancellation window shown when you rent.",
          "We cannot refund a number because a particular website rejected it or you used it incorrectly after receiving the code.",
        ],
      },
      {
        title: "Social media boosting",
        bullets: [
          "If the order is cancelled by the supplier, you are refunded in full.",
          "If an order is only partly delivered, the undelivered share is refunded to your wallet, rounded down to the nearest cent. There is no need to claim it; it follows automatically as the order status updates. In a few cases our team reviews a partial order before refunding.",
          "Completed orders are not refunded. We cannot refund because of a wrong or private link, a profile that was changed or deleted, or the platform later removing the engagement.",
          "Delivery times shown are estimates, and a slow order is not a reason for a refund while it is still in progress.",
        ],
      },
      {
        title: "Data and airtime",
        bullets: [
          "If the network or supplier refuses the top-up, you are refunded automatically.",
          "If the outcome is unclear, we check with the supplier before deciding, so the order may stay pending for a short while. It is refunded if it failed and completed if it went through.",
          "A top-up sent to the wrong number or network because of a mistake in the details you entered cannot be refunded once it has been delivered.",
        ],
      },
      {
        title: "eSIM, proxies and gift cards",
        text: [
          "These services are coming soon. When they launch, an order the supplier fails to deliver or cancels is refunded to your wallet. Once an eSIM profile, proxy login or gift card code has been delivered and revealed, it cannot be refunded.",
        ],
      },
      {
        title: "Deposits and wallet balance",
        bullets: [
          "Money you add to your wallet is held as balance for buying services. It is not refunded to the original payment method and cannot be withdrawn as cash.",
          "If you paid a deposit and it was not credited, contact support with the payment reference. Payments that arrive late are still credited.",
          "A funding fee, where one applies, is not refunded once the deposit has been credited.",
        ],
      },
      {
        title: "Asking for a review",
        text: [
          "If you think an order should have been refunded and it has not been, open a ticket from Support in your dashboard within 48 hours of the order, with the order reference and what happened. We will review it and tell you the outcome in the ticket.",
        ],
      },
      {
        title: "Abuse",
        text: [
          "We may refuse refunds, reverse credits and restrict accounts where we find fraud, repeated claims in bad faith, or attempts to cause a refund on an order that was in fact delivered. Opening a chargeback or payment dispute for a payment we credited, instead of contacting us first, may lead to your account being suspended.",
        ],
      },
    ],
  },
}
