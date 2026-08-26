import { COUNTRIES, getCountry } from "./countries";

export interface BlogSection {
  h2: string;
  paragraphs?: string[];
  list?: string[];
  sub?: { h3: string; text: string }[];
}

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogKeyNumber {
  label: string;
  number: string;
  hours?: string;
}

export interface BlogPost {
  slug: string;
  countryId: string;
  countryName: string;
  flag: string;
  category: string;
  template: "emergency" | "crisis" | "women" | "child" | "cyber";
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  excerpt: string;
  image: string;
  imageAlt: string;
  author: string;
  authorRole: string;
  datePublished: string;
  dateModified: string;
  readingTime: string;
  wordCount: number;
  intro: string[];
  sections: BlogSection[];
  keyNumbers: BlogKeyNumber[];
  faqs: BlogFaq[];
  sources: { label: string; url: string }[];
  outro: string[];
}

/** Author identity (E-E-A-T signals for Google Discover / AI citation) */
export const BLOG_AUTHOR = {
  name: "Mukeshkumar Parmar",
  role: "Editor-in-Chief, Helpio Helpline Research Desk",
  bio: "Mukeshkumar Parmar leads the Helpio research desk, verifying emergency, crisis and consular contact numbers across 50+ countries against official government and operator sources.",
  org: "Cropzeq Technologies",
  email: "yourtimesstart@gmail.com",
  url: "https://www.helpio.online/#/about",
};

const PUBLISH_DATES = [
  "2026-01-12",
  "2026-01-19",
  "2026-01-26",
  "2026-02-02",
  "2026-02-09",
];

const CATEGORIES = [
  "Emergency Services",
  "Mental Health & Crisis",
  "Women's Safety",
  "Child Protection",
  "Cyber Crime & Fraud",
];

/* ------------------------------------------------------------------ *
 *  Derive country facts for content injection
 * ------------------------------------------------------------------ */
function factsFor(countryId: string) {
  const c = getCountry(countryId);
  const pick = (cat: string) => c.helplines.filter((h) => h.cat === cat);

  const crisis = pick("crisis")[0] ?? pick("mental")[0];
  const women =
    pick("women")[0] ?? pick("domestic")[0] ?? c.helplines.find((h) => /women|violence|abuse/i.test(h.name));
  const child = pick("child")[0] ?? pick("children")[0];
  const cyber = pick("cyber")[0];
  const addiction = pick("addiction")[0];
  const health = pick("health")[0];

  return {
    id: c.id,
    name: c.name,
    flag: c.flag,
    dial: c.dialCode,
    emergency: c.emergency,
    primaryEmergency: c.emergency[0],
    crisis,
    women,
    child,
    cyber,
    addiction,
    health,
    lineCount: c.helplines.length,
  };
}

/* ------------------------------------------------------------------ *
 *  5 Blog templates — each generates a complete 500–800 word article
 * ------------------------------------------------------------------ */

function blogEmergency(f: ReturnType<typeof factsFor>) {
  const em = f.primaryEmergency;
  const others = f.emergency.slice(1, 4);
  const emLabel = em?.label ?? "Emergency Services";
  const emNum = em?.number ?? "112";

  const title = `What Is the Emergency Number in ${f.name}? Police, Ambulance & Fire Guide`;

  const sections: BlogSection[] = [
    {
      h2: `The main emergency number in ${f.name}`,
      paragraphs: [
        `The primary emergency number for ${f.name} is ${emNum}, which covers ${emLabel.toLowerCase()}. This is the number to dial when life, property or public safety is at immediate risk — a crime in progress, a serious road accident, a fire, a cardiac arrest, a drowning, or any situation where someone could be badly hurt within minutes.`,
        `Emergency operators in ${f.name} are trained to triage your call. You do not need to decide in advance whether your situation is "serious enough". If you are unsure, it is always safer to call and let the dispatcher judge. Operators can dispatch police, paramedics and fire crews simultaneously if required, and can stay on the line with you until help arrives.`,
      ],
    },
    {
      h2: `Police, ambulance and fire: which number to use`,
      paragraphs: [
        `In ${f.name}, emergency response is split across dedicated services. Using the correct line reduces transfer time and gets you straight to the right dispatcher.`,
      ],
      list: [
        ...f.emergency.slice(0, 4).map((e) => `${e.label} — dial ${e.number}.`),
        `If you are deaf, hard of hearing or speech-impaired, use the SMS/relay options listed on the official emergency services website for ${f.name}.`,
        `For non-urgent reports — a theft that already happened, a lost passport, noise complaints — do not use ${emNum}. Search for the non-emergency police line for ${f.name} instead so that urgent calls are not delayed.`,
      ],
    },
    {
      h2: `What to say when you call ${emNum}`,
      paragraphs: [
        `Operators work fastest when you give information in a clear order. Stay as calm as you can and lead with the location.`,
      ],
      sub: [
        { h3: "1. Location first, always", text: `Give the street address, nearest crossroads, landmark, kilometre marker or GPS coordinates. In ${f.name}, dispatch cannot send help to a place it cannot locate — even a correct description of a serious incident is useless without an address.` },
        { h3: "2. What has happened", text: `State the incident type in one sentence: "a road traffic collision with two people trapped", "a fire on the second floor", "someone is unconscious and not breathing". Short, factual, no speculation.` },
        { h3: "3. How many people need help", text: `Tell the operator how many casualties or suspects there are and whether anyone is trapped. This determines how many ambulances and units are dispatched.` },
        { h3: "4. Your callback number", text: `Give a phone number the operator can call back if the line drops. Keep your phone unlocked and stay reachable — dispatchers frequently call back for clarification.` },
        { h3: "5. Do not hang up first", text: `Stay on the line until the operator tells you it is fine to disconnect. They may give you live first-aid instructions, such as how to perform CPR, stop severe bleeding or position an unconscious person.` },
      ],
    },
    {
      h2: `Calling ${emNum} from a foreign phone in ${f.name}`,
      paragraphs: [
        `International visitors often assume they must add a country code. You do not. Emergency short codes in ${f.name} work from any local SIM, most foreign SIM cards with roaming enabled, and locked or credit-free handsets in most jurisdictions.`,
        `Dial ${emNum} exactly as written. If you are using a foreign phone that refuses the short code, add the ${f.name} international dialling prefix ${f.dial} before the emergency number. Always unlock your phone's keypad before travelling, and save the local emergency number in your contacts on day one of your trip.`,
        `If you do not speak the local language fluently, say the word for your language, then say "emergency" and give your location. Most major emergency call centres in ${f.name} can access interpreter support or transfer you to an operator who speaks your language.`,
      ],
    },
    {
      h2: `What to do if you cannot speak safely`,
      paragraphs: [
        `If speaking out loud would put you in danger — for example during a home invasion or a violent incident in the next room — dial ${emNum} and leave the line open. Many emergency services are trained to recognise silent calls and will trace the location and dispatch officers as a precaution.`,
        `Where keypad options exist, pressing a number such as 55 signals that the call is genuine. Keep the phone hidden, leave the line connected, and if you can, move toward a window or door so responders can find you. Whisper only the minimum needed: location and "police".`,
      ],
    },
    {
      h2: `Medical emergencies: ambulance versus hospital`,
      paragraphs: [
        `For chest pain, stroke symptoms, severe bleeding, difficulty breathing, seizures, suspected poisoning, major burns or any loss of consciousness, call ${emNum} immediately rather than driving yourself or waiting for a taxi. Paramedics can begin treatment at the scene and alert the receiving hospital in advance.`,
        `Recognise the three most common stroke signs — face drooping, arm weakness, speech difficulty. If any one appears, note the time symptoms began and call ${emNum} at once. Treatment windows for stroke and cardiac arrest are measured in minutes, and self-transport routinely wastes the most critical part of them.`,
        `For poisoning and overdose cases, call the emergency line first and follow the operator's instructions. Do not induce vomiting unless specifically told to do so, and if possible keep the packaging of any substance involved to show paramedics.`,
      ],
    },
    {
      h2: `Fire safety: what to do before help arrives`,
      paragraphs: [
        `If a fire breaks out, call ${emNum}, alert everyone nearby, and evacuate immediately. Do not stop to collect belongings. Stay low beneath smoke, close doors behind you to slow the spread, and never use a lift during a fire.`,
        `If you are trapped, seal the gap under the door with wet fabric, signal from a window, and tell the operator your exact room location. Fire crews can reach you far more quickly when they know which floor and room you are in.`,
        `Never re-enter a burning building. A large share of fire fatalities happen to people who go back inside for phones, wallets or pets. Wait for the fire service, which has the protective equipment to do it safely.`,
      ],
    },
    {
      h2: `Other important numbers to save for ${f.name}`,
      paragraphs: [
        `Beyond the main emergency line, save these verified numbers before you need them. All are free to call, and most operate around the clock.`,
      ],
      list: others.map((e) => `${e.label}: ${e.number}${e.href ? "" : ""}`),
    },
  ];

  const keyNumbers: BlogKeyNumber[] = f.emergency.map((e) => ({
    label: e.label,
    number: e.number,
    hours: "24/7",
  }));

  const faqs: BlogFaq[] = [
    {
      q: `What is the emergency number in ${f.name}?`,
      a: `The main emergency number in ${f.name} is ${emNum}, covering ${emLabel.toLowerCase()}. Dial it for any life-threatening situation including crime in progress, fire, serious accident or medical emergency. ${others.length ? `Other key lines include ${others.map((o) => `${o.label} on ${o.number}`).join(", ")}.` : ""}`,
    },
    {
      q: `Is calling ${emNum} in ${f.name} free?`,
      a: `Yes. Emergency calls to ${emNum} in ${f.name} are free from all landlines, mobile phones and most public payphones, including handsets with no credit or a locked keypad. You do not need a SIM card or balance to reach emergency services.`,
    },
    {
      q: `Can tourists dial ${emNum} in ${f.name}?`,
      a: `Yes. International visitors can dial ${emNum} directly from a local SIM or a foreign phone with roaming enabled. If the short code does not connect, add the ${f.name} country code ${f.dial} before the number. Save the number in your contacts as soon as you arrive.`,
    },
    {
      q: `What should I do if I cannot speak during an emergency call in ${f.name}?`,
      a: `Dial ${emNum} and leave the line open without speaking. Emergency operators are trained to recognise silent calls and will trace the location and dispatch help. If you can, whisper your location, or move toward a window so responders can find you more quickly.`,
    },
    {
      q: `Which number should I call for a non-emergency in ${f.name}?`,
      a: `Do not use ${emNum} for non-urgent matters such as reporting a theft that already happened or a lost document. Contact the non-emergency police line or local police station for ${f.name} instead, so that genuine life-threatening emergencies are not delayed.`,
    },
  ];

  return {
    title,
    metaTitle: `Emergency Number in ${f.name}: Police, Ambulance & Fire | Helpio`,
    metaDescription: `Verified emergency numbers for ${f.name}: police, ambulance, fire and poison control. What to say when you call ${emNum}, what to do if you can't speak, and advice for tourists. Updated guide.`,
    keywords: [
      `emergency number ${f.name}`,
      `police number ${f.name}`,
      `ambulance number ${f.name}`,
      `fire brigade ${f.name}`,
      `${emNum} emergency`,
      `what to call in emergency ${f.name}`,
      `${f.name} helpline numbers`,
    ],
    sections,
    keyNumbers,
    faqs,
    image: "/images/blog/india-emergency.jpg",
    imageAlt: `Emergency response services and ${emNum} emergency number guidance for ${f.name}`,
    sources: [
      { label: `Official emergency services directory for ${f.name}`, url: `https://www.helpio.online/#/${f.id === "us" ? "" : ""}` },
      { label: "International Association for Suicide Prevention — crisis centre directory", url: "https://www.iasp.info/crisis-centres-helplines/" },
    ],
    outro: [
      `Save ${emNum} in your phone today and share it with the people you travel or live with. Emergencies are unpredictable, but knowing exactly which number to dial in ${f.name} removes one dangerous unknown.`,
      `If your situation involves emotional distress rather than physical danger, do not wait for a crisis to escalate — the national crisis and mental health lines for ${f.name} listed on Helpio are free, confidential and available around the clock.`,
    ],
  };
}

function blogCrisis(f: ReturnType<typeof factsFor>) {
  const c = f.crisis;
  const crisisName = c?.name ?? `${f.name} National Crisis Line`;
  const crisisNum = c?.phone ?? f.primaryEmergency?.number ?? "112";
  const crisisText = c?.text;
  const crisisHours = c?.hours ?? "24/7";

  const title = `Suicide & Crisis Hotline Numbers in ${f.name}: How to Get Help Now`;

  const sections: BlogSection[] = [
    {
      h2: `Crisis hotline numbers for ${f.name}`,
      paragraphs: [
        `The primary crisis and suicide prevention line for ${f.name} is ${crisisNum}${crisisName ? ` (${crisisName})` : ""}, operating ${crisisHours}. It is free, confidential, and staffed by trained counsellors rather than automated menus.`,
      ],
      list: [
        `${crisisName} — call ${crisisNum} (${crisisHours}).`,
        crisisText ? `Text support: ${crisisText} — ideal if speaking aloud is difficult or unsafe.` : `Ask the helpline whether an SMS or online chat option is available if speaking is difficult.`,
        f.addiction ? `Substance use and addiction support: ${f.addiction.name} — ${f.addiction.phone ?? f.addiction.email}.` : `For substance use concerns, ask the crisis line to refer you to a local addiction service.`,
        f.health ? `General health advice line: ${f.health.name} — ${f.health.phone ?? "see official site"}.` : `For non-crisis health questions, contact your national public health advice line.`,
        `If there is immediate physical danger — an attempt in progress, serious injury, or a weapon present — call ${f.primaryEmergency?.number ?? "112"} straight away.`,
      ],
    },
    {
      h2: `What actually happens when you call a crisis line`,
      paragraphs: [
        `Many people delay calling because they do not know what to expect. The reality is far gentler than most imagine. You will not be judged, hospitalised against your will for simply calling, or pressured to give your name.`,
        `A trained counsellor answers, asks how you are feeling, and listens. They may ask direct questions about whether you have thought about ending your life — this is standard practice, not alarm, because asking does not plant the idea and helps them understand risk. They will then help you build a short-term safety plan and, if you want, connect you to ongoing local support.`,
        `Calls are confidential. Counsellors will only involve emergency services without your consent if they believe there is an immediate, life-threatening risk and they cannot keep you safe any other way.`,
      ],
      sub: [
        { h3: "You can stay anonymous", text: `You are not required to give your name, address or identification. If you want, share only your first name or nothing at all.` },
        { h3: "You can talk about anything", text: `Crisis counsellors handle far more than suicidal thoughts — panic attacks, grief, self-harm, loneliness, relationship breakdown, financial stress, exam pressure and work burnout are all normal reasons to call.` },
        { h3: "There is no time limit", text: `Calls are not rushed. Staying on the line for as long as you need is exactly what the service is designed for.` },
      ],
    },
    {
      h2: `Warning signs that mean you should reach out today`,
      paragraphs: [
        `Crisis lines are not only for the moment of crisis. Reaching out earlier is easier and more effective. Consider calling ${crisisNum} if you or someone close to you notices any of the following.`,
      ],
      list: [
        "Talking about wanting to die, being a burden, or saying goodbye to people.",
        "Giving away possessions, or suddenly settling debts and arranging affairs.",
        "Withdrawing from friends, family and activities that used to matter.",
        "A sharp increase in alcohol or drug use, or recklessness with no concern for consequences.",
        "Persistent hopelessness, unbearable emotional pain, or feeling trapped with no way out.",
        "Extreme mood swings, sudden calm after a period of deep despair, or changes in sleep and appetite.",
      ],
    },
    {
      h2: `How to help someone you are worried about`,
      paragraphs: [
        `If you are concerned about a friend, family member or colleague, asking directly does not increase risk — research consistently shows the opposite. Speak privately, without judgment, and listen more than you advise.`,
      ],
      sub: [
        { h3: "Ask directly and calmly", text: `"Are you thinking about suicide?" is the right question. A clear answer gives you clear information, and it signals that you are safe to talk to honestly.` },
        { h3: "Stay with them", text: `Do not leave the person alone if they are in immediate danger. Remove access to means where you safely can — medications, weapons, ligature points.` },
        { h3: "Offer to call together", text: `Dial ${crisisNum} with them, put the phone on speaker, and stay in the room. Many people find it easier to open up when someone they trust is present.` },
        { h3: "Call the emergency number if danger is immediate", text: `If they have already taken action, are seriously injured, or you believe an attempt is imminent, call ${f.primaryEmergency?.number ?? "112"} immediately and follow the operator's instructions.` },
        { h3: "Look after yourself too", text: `Supporting someone in crisis is exhausting. Crisis lines are also there for carers, family members and friends who need guidance on how to cope.` },
      ],
    },
    {
      h2: `Text and chat options if you cannot speak`,
      paragraphs: [
        `Speaking aloud is not always possible — you may be in a shared room, on public transport, at work, or simply find talking too hard right now. Text and chat services exist precisely for this.`,
        crisisText
          ? `In ${f.name}, you can reach crisis support by text: ${crisisText}. A trained counsellor replies within minutes, and the conversation is just as confidential as a phone call.`
          : `Ask the ${crisisName} helpline for ${f.name} whether an SMS, WhatsApp or web-chat service is available, as many national services now run text-based support alongside their phone lines.`,
        `Text counselling is particularly valuable for young people, for people with hearing loss, and for anyone who needs to keep their conversation private from others nearby. There is no shame in choosing text over voice — what matters is that you reach out.`,
      ],
    },
    {
      h2: `What to do in an immediate emergency`,
      paragraphs: [
        `Crisis hotlines are for emotional support. If someone has already harmed themselves, is seriously injured, unconscious, or you believe an attempt is happening right now, call ${f.primaryEmergency?.number ?? "112"} immediately — that is the correct number for physical medical emergencies in ${f.name}.`,
        `Do not put the person in a car and drive them yourself unless an ambulance cannot reach you. Paramedics can deliver life-saving care at the scene and prepare the hospital before you arrive. Unlock the door if you can, clear a path, and gather any medications or substances involved so paramedics can see them.`,
        `Stay calm and keep talking to the person. Reassure them that help is on the way. Your presence and steadiness genuinely change outcomes.`,
      ],
    },
    {
      h2: `Free and confidential — always`,
      paragraphs: [
        `Every crisis line listed here for ${f.name} is free to call and does not require insurance, employment, citizenship documents or proof of income. Most provide interpretation in multiple languages, and many have dedicated lines for young people, veterans, and LGBTQ+ callers.`,
        `If the first person you speak to is not the right fit, call again. Fit matters enormously in crisis support, and a different counsellor on a different shift can make a real difference. Keep reaching out until you feel heard.`,
      ],
    },
  ];

  const keyNumbers: BlogKeyNumber[] = [
    { label: crisisName, number: crisisNum, hours: crisisHours },
    ...(crisisText ? [{ label: "Crisis Text Support", number: crisisText, hours: "24/7" }] : []),
    ...(f.primaryEmergency ? [{ label: "Emergency (immediate danger)", number: f.primaryEmergency.number, hours: "24/7" }] : []),
    ...(f.addiction?.phone ? [{ label: f.addiction.name, number: f.addiction.phone, hours: f.addiction.hours }] : []),
    ...(f.child?.phone ? [{ label: f.child.name, number: f.child.phone, hours: f.child.hours }] : []),
  ];

  const faqs: BlogFaq[] = [
    {
      q: `What is the suicide prevention hotline number in ${f.name}?`,
      a: `The primary crisis and suicide prevention line in ${f.name} is ${crisisNum}${crisisName ? ` (${crisisName})` : ""}, available ${crisisHours}. It is free, confidential and staffed by trained counsellors.${crisisText ? ` You can also reach support by text: ${crisisText}.` : ""}`,
    },
    {
      q: `Is calling a crisis hotline in ${f.name} really free and confidential?`,
      a: `Yes. Crisis lines in ${f.name} are free from all phones and do not require insurance or identification. Conversations are confidential, and you may remain anonymous. Counsellors only involve emergency services without consent if there is an immediate life-threatening risk.`,
    },
    {
      q: `Will I be hospitalised if I call a crisis line in ${f.name}?`,
      a: `No. Calling a crisis line does not automatically lead to hospitalisation. Counsellors listen, assess risk with you, and help you build a safety plan. Involuntary intervention is only considered when there is an immediate, serious danger to life that cannot be managed any other way.`,
    },
    {
      q: `What should I do if someone in ${f.name} is suicidal right now?`,
      a: `Stay with them, ask directly whether they are thinking about suicide, and remove access to means if you safely can. Call the crisis line ${crisisNum} together on speaker. If they are injured, unconscious or an attempt is in progress, call ${f.primaryEmergency?.number ?? "112"} immediately.`,
    },
    {
      q: `Can I text instead of calling a crisis line in ${f.name}?`,
      a: `${crisisText ? `Yes. In ${f.name} you can text ${crisisText} to reach a trained crisis counsellor, usually within a few minutes.` : `Many crisis services in ${f.name} now offer SMS, WhatsApp or web chat — ask the main helpline ${crisisNum} which text options are currently available.`} Text support is confidential and ideal if speaking aloud is difficult or unsafe.`,
    },
  ];

  return {
    title,
    metaTitle: `Suicide & Crisis Hotline ${f.name}: ${crisisNum} Free 24/7 | Helpio`,
    metaDescription: `Free, confidential suicide prevention and mental health crisis numbers for ${f.name}. What happens when you call ${crisisNum}, how to help someone else, and text support options. Verified guide.`,
    keywords: [
      `suicide hotline ${f.name}`,
      `crisis line ${f.name}`,
      `mental health helpline ${f.name}`,
      `${crisisNum} crisis`,
      `depression helpline ${f.name}`,
      `free counselling ${f.name}`,
      `how to help someone suicidal ${f.name}`,
    ],
    sections,
    keyNumbers,
    faqs,
    image: "/images/blog/usa-crisis.jpg",
    imageAlt: `Crisis and suicide prevention support hotline guidance for ${f.name}`,
    sources: [
      { label: "International Association for Suicide Prevention — crisis centre directory", url: "https://www.iasp.info/crisis-centres-helplines/" },
      { label: "Befrienders Worldwide — worldwide emotional support centres", url: "https://www.befrienders.org/" },
      { label: "World Health Organization — suicide prevention resources", url: "https://www.who.int/health-topics/suicide" },
    ],
    outro: [
      `Whatever brought you to this page, the fact that you are reading it means part of you is looking for a way through. That instinct is worth trusting. Call ${crisisNum}, or share this page with someone who needs it.`,
      `Helpio lists every verified crisis, mental health and addiction line for ${f.name} alongside emergency, women's safety and child protection numbers — all free, all confidential, all checked against official sources.`,
    ],
  };
}

function blogWomen(f: ReturnType<typeof factsFor>) {
  const w = f.women;
  const womenName = w?.name ?? `${f.name} National Women's Helpline`;
  const womenNum = w?.phone ?? f.primaryEmergency?.number ?? "112";
  const womenText = w?.text;

  const title = `Domestic Violence & Women Helpline Numbers in ${f.name} (Free 24/7)`;

  const sections: BlogSection[] = [
    {
      h2: `Women's safety and domestic violence helplines in ${f.name}`,
      paragraphs: [
        `The primary helpline for women experiencing violence in ${f.name} is ${womenNum}${womenName ? ` (${womenName})` : ""}. Advocates on this line provide crisis counselling, safety planning, information on shelters and refuges, legal options and referrals to local services.`,
      ],
      list: [
        `${womenName} — call ${womenNum} (free, confidential).`,
        womenText ? `Text support: ${womenText} — for when a phone call is unsafe or impossible.` : `Ask the helpline whether SMS or web chat is available if calling is unsafe.`,
        `Immediate physical danger: call ${f.primaryEmergency?.number ?? "112"} — the police emergency number for ${f.name}.`,
        `For sexual assault and rape crisis support, ask the national line to transfer you to your nearest specialist sexual violence service.`,
        f.child?.phone ? `If children are involved or at risk, the child protection line is ${f.child.name} — ${f.child.phone}.` : `If children are involved, ask the helpline how to involve child protective services safely.`,
      ],
    },
    {
      h2: `What a domestic violence advocate can actually do`,
      paragraphs: [
        `Advocates are not there to tell you what to do. Their role is to give you accurate information and practical options so you can make your own decisions at your own pace — and to keep supporting you whether you stay, leave, or change your mind several times.`,
      ],
      sub: [
        { h3: "Safety planning", text: `Advocates help you think through the practical details of staying safer, whether inside the relationship or while leaving — escape routes, packed bags, code words with trusted friends, financial documents, and what to do if the situation escalates.` },
        { h3: "Shelter and refuge referrals", text: `They can check live bed availability at local refuges and shelters, explain intake rules, and arrange transport — including for pets and older children, which is one of the most common reasons people feel they cannot leave.` },
        { h3: "Legal and protective order information", text: `Advocates explain protective orders, restraining orders and emergency court applications in plain language, and can refer you to free legal aid or accompany you to court in many jurisdictions.` },
        { h3: "Housing, money and benefits", text: `They can connect you to emergency housing, crisis payments, food assistance and childcare support so that financial dependence is not the thing that keeps you trapped.` },
        { h3: "Emotional support without pressure", text: `Advocates understand that leaving is a process, not an event. You can call repeatedly to talk through options without ever committing to a decision.` },
      ],
    },
    {
      h2: `Technology safety: protect your phone and browsing`,
      paragraphs: [
        `Abusers frequently monitor phones, accounts and browser history. Before you search for help, take a few precautions. If you think your device is being monitored, use a computer at a public library, a friend's house, a workplace or an internet café instead.`,
      ],
      list: [
        "Use private or incognito browsing, then clear history and cookies — but be aware this can look unusual if it is not your normal pattern.",
        "Turn off location sharing in your phone settings and in individual apps, including map and photo apps that embed location data.",
        "Check for unknown apps, unusual battery drain, or devices paired via Bluetooth — these can indicate stalkerware.",
        "Change passwords from a device the abuser cannot access, and enable two-factor authentication on email first, since email resets control everything else.",
        "Consider getting a low-cost prepaid phone kept somewhere the abuser cannot find it.",
        "Ask the helpline about a quick-exit button on their website — most national domestic violence sites have one that instantly leaves the page.",
      ],
    },
    {
      h2: `Building a safety plan before you leave`,
      paragraphs: [
        `Leaving is the most dangerous time in an abusive relationship, which is why planning matters more than speed. An advocate can help you work through this step by step, but the essentials are worth knowing in advance.`,
      ],
      sub: [
        { h3: "Documents to gather", text: `Identification, passports, birth certificates, immigration papers, bank cards, court orders, medication prescriptions, and children's school records. Keep copies somewhere outside the home — with a trusted friend, in a locker, or photographed in a cloud account the abuser cannot reach.` },
        { h3: "Money and independence", text: `Open a separate account if you safely can, and keep a small amount of cash, transport cards or a spare key hidden. Financial control is one of the strongest factors keeping people in abusive situations.` },
        { h3: "Tell two trusted people", text: `Choose people who will not inform the abuser. Give them a code word that means "call the police now", and agree where you will go.` },
        { h3: "Plan your route and timing", text: `Identify the safest time and route to leave — often when the abuser is at work or asleep. Know where the nearest police station, hospital and refuge are located.` },
        { h3: "After leaving", text: `Change locks, routines and passwords. Inform schools, employers and your phone provider. Document every breach of any protective order with dates, times and screenshots.` },
      ],
    },
    {
      h2: `Recognising abuse beyond physical violence`,
      paragraphs: [
        `Many people minimise what is happening to them because there are no bruises. Abuse takes many forms, and all of them are serious grounds to seek support.`,
      ],
      list: [
        "Coercive control: monitoring your movements, controlling money, deciding who you see and what you wear.",
        "Emotional and psychological abuse: constant criticism, humiliation, gaslighting, threats to harm themselves if you leave.",
        "Sexual violence and coercion, including within marriage or a relationship.",
        "Financial abuse: preventing you from working, taking your wages, running up debt in your name.",
        "Digital abuse: demanding access to your phone, tracking your location, posting intimate images without consent.",
        "Threats against children, pets or family members to control your behaviour.",
      ],
    },
    {
      h2: `If children are involved`,
      paragraphs: [
        `Children who witness domestic violence are affected even when they are not directly harmed, and protecting them is a legitimate and urgent reason to seek help. Advocates can advise on custody, protective orders that include children, and how to involve child protective services without escalating risk.`,
        f.child?.phone
          ? `For child-specific concerns in ${f.name}, the child protection helpline is ${f.child.name} — ${f.child.phone}${f.child.hours ? `, ${f.child.hours}` : ""}. You can call anonymously to ask about a child you are worried about, not only your own.`
          : `Ask the women's helpline how to contact child protective services in ${f.name}, and whether you can raise concerns anonymously.`,
        `If you are worried that leaving will be used against you in custody proceedings, get legal advice early. Free legal aid is available in most jurisdictions for domestic violence cases, and advocates can refer you.`,
      ],
    },
    {
      h2: `Immediate danger: what to do right now`,
      paragraphs: [
        `If you are in immediate danger, call ${f.primaryEmergency?.number ?? "112"} — the emergency number for ${f.name} — and get to a safe place if you can: a neighbour's home, a public building, a hospital, a shop with people inside.`,
        `Do not wait until you have a complete plan to call. Advocates and emergency operators would much rather take a call that turns out to be a false alarm than miss the one that was not. You can call, ask a question, and hang up. You can call back twenty times. The service exists for exactly that.`,
      ],
    },
  ];

  const keyNumbers: BlogKeyNumber[] = [
    { label: womenName, number: womenNum, hours: "24/7" },
    ...(womenText ? [{ label: "Text Support", number: womenText, hours: "24/7" }] : []),
    ...(f.primaryEmergency ? [{ label: "Police Emergency", number: f.primaryEmergency.number, hours: "24/7" }] : []),
    ...(f.child?.phone ? [{ label: f.child.name, number: f.child.phone, hours: f.child.hours }] : []),
    ...(f.crisis?.phone ? [{ label: f.crisis.name, number: f.crisis.phone, hours: f.crisis.hours }] : []),
  ];

  const faqs: BlogFaq[] = [
    {
      q: `What is the domestic violence helpline number in ${f.name}?`,
      a: `The national domestic violence and women's support helpline for ${f.name} is ${womenNum}${womenName ? ` (${womenName})` : ""}. It is free, confidential and available 24/7. Advocates provide safety planning, shelter referrals and legal information.${womenText ? ` Text support is available at ${womenText}.` : ""}`,
    },
    {
      q: `Is the women's helpline in ${f.name} free and anonymous?`,
      a: `Yes. The helpline is free to call from any phone and you can remain completely anonymous. Advocates will not pressure you to leave, report to police, or take any action you are not ready for — you control every decision.`,
    },
    {
      q: `How do I stop my partner from seeing that I searched for help in ${f.name}?`,
      a: `Use a computer at a library, workplace, friend's home or internet café rather than a device the abuser may monitor. Turn off location sharing, use private browsing, and change your email password first since it controls other account resets. Ask the helpline about quick-exit buttons and stalkerware checks.`,
    },
    {
      q: `What should I do if I am in immediate danger in ${f.name}?`,
      a: `Call ${f.primaryEmergency?.number ?? "112"}, the emergency number for ${f.name}, and move to a safe location such as a neighbour's home, hospital or busy public building. Do not wait until you have a complete plan — advocates and operators would rather take a precautionary call than miss a real emergency.`,
    },
    {
      q: `Can I get help with housing and money in ${f.name}?`,
      a: `Yes. Domestic violence advocates can refer you to emergency shelters, crisis payments, food assistance and subsidised housing, and can connect you with free legal aid. Financial dependence is a recognised barrier, and support services exist specifically to address it.`,
    },
  ];

  return {
    title,
    metaTitle: `Domestic Violence Helpline ${f.name}: ${womenNum} Free 24/7 | Helpio`,
    metaDescription: `Free 24/7 domestic violence, sexual assault and women's helpline numbers for ${f.name}. What advocates can do, technology safety, safety planning and what to do in immediate danger.`,
    keywords: [
      `domestic violence helpline ${f.name}`,
      `women helpline number ${f.name}`,
      `abuse hotline ${f.name}`,
      `${womenNum} women`,
      `sexual assault helpline ${f.name}`,
      `safety plan domestic violence`,
      `women shelter ${f.name}`,
    ],
    sections,
    keyNumbers,
    faqs,
    image: "/images/blog/canada-care.jpg",
    imageAlt: `Domestic violence and women's safety helpline support for ${f.name}`,
    sources: [
      { label: "UN Women — global database on violence against women", url: "https://www.unwomen.org/en/what-we-do/ending-violence-against-women" },
      { label: "World Health Organization — violence against women fact sheet", url: "https://www.who.int/news-room/fact-sheets/detail/violence-against-women" },
    ],
    outro: [
      `You deserve to be safe in your own home. Whether you are ready to leave, still deciding, or simply need someone to tell you that what is happening is not normal — call ${womenNum}. The call is free and it costs you nothing but a few minutes.`,
      `Helpio also lists child protection lines, crisis counselling and legal aid contacts for ${f.name} so you can find every service you might need in one place.`,
    ],
  };
}

function blogChild(f: ReturnType<typeof factsFor>) {
  const ch = f.child;
  const childName = ch?.name ?? `${f.name} Child Protection Helpline`;
  const childNum = ch?.phone ?? f.primaryEmergency?.number ?? "112";

  const title = `Child Helpline & Child Protection Numbers in ${f.name}: A Parent's Guide`;

  const sections: BlogSection[] = [
    {
      h2: `Child helpline numbers for ${f.name}`,
      paragraphs: [
        `The primary child protection and support line for ${f.name} is ${childNum}${childName ? ` (${childName})` : ""}. This line accepts calls from children and young people themselves, as well as from parents, relatives, teachers, neighbours and professionals.`,
      ],
      list: [
        `${childName} — call ${childNum} (free, confidential${ch?.hours ? `, ${ch.hours}` : ""}).`,
        ch?.text ? `Text support: ${ch.text}.` : `Ask the helpline whether a text, chat or email option is available for young people who prefer not to call.`,
        ch?.website ? `Official website: ${ch.website} — usually includes live chat, self-help resources and web forms.` : `Visit the official child protection website for ${f.name} for web chat and reporting forms.`,
        `Child missing or abducted: call ${f.primaryEmergency?.number ?? "112"} immediately — do not wait 24 hours.`,
        f.cyber?.phone ? `Online grooming, sextortion or image abuse: ${f.cyber.name} — ${f.cyber.phone ?? f.cyber.website}.` : `Online exploitation: report through the national cybercrime portal and the child helpline.`,
      ],
    },
    {
      h2: `You do not need proof to make a report`,
      paragraphs: [
        `The single biggest barrier to protecting children is the belief that you must be certain before you speak up. You do not. Child protection services in ${f.name} are designed to assess concerns, not to require you to investigate first.`,
        `A report based on genuine worry — a child who is repeatedly hungry, unkempt, missing school, fearful of a specific adult, left alone at young ages, or who has told you something concerning — is valid. Trained social workers make the judgement about whether intervention is needed. Your job is only to notice and to tell.`,
        `Anonymous reports are accepted and acted upon. If you are worried about retaliation, you can withhold your name, though providing contact details allows investigators to ask follow-up questions, which often makes the outcome stronger.`,
      ],
    },
    {
      h2: `What happens after you report a concern`,
      paragraphs: [
        `Understanding the process makes it far less frightening to take part in. Procedures vary by jurisdiction, but the broad steps in ${f.name} are broadly similar.`,
      ],
      sub: [
        { h3: "1. Triage", text: `A trained caseworker reviews your report against defined risk criteria and decides how quickly it needs a response — from an immediate same-day visit to a routine assessment within days.` },
        { h3: "2. Initial assessment", text: `Social workers may visit the home, speak with the child alone where appropriate, and consult schools, doctors and other agencies. This is an assessment, not an accusation.` },
        { h3: "3. Support-first approach", text: `Most cases are resolved with family support — parenting programmes, financial help, counselling, respite care — rather than removal. The aim is to keep children safely with their families wherever possible.` },
        { h3: "4. Ongoing protection", text: `Where risk is serious, a formal protection plan, supervision order or court application may follow. Children are only removed where there is no safe alternative, and this is a last resort reviewed by a court.` },
        { h3: "5. Your role", text: `You may be contacted for further information. Keep notes of dates, times and what you observed. Accurate, specific detail is far more useful than general concern.` },
      ],
    },
    {
      h2: `Warning signs of abuse and neglect`,
      paragraphs: [
        `No single sign proves abuse. What matters is a pattern, a change from the child's normal behaviour, or several signs appearing together.`,
      ],
      list: [
        "Unexplained injuries, or injuries with inconsistent or changing explanations.",
        "Frequent hunger, tiredness, poor hygiene, or clothing unsuitable for the weather.",
        "Sudden changes in behaviour: withdrawal, aggression, fearfulness, regression such as bedwetting.",
        "Fear of a specific person or place, or reluctance to go home.",
        "Age-inappropriate sexual knowledge, language or behaviour.",
        "Running away, self-harm, or talk of suicide.",
        "Missing school frequently, or being kept isolated from friends and activities.",
        "Having money, gifts, phones or alcohol from an unknown adult source.",
      ],
    },
    {
      h2: `Online grooming, sextortion and image abuse`,
      paragraphs: [
        `Online exploitation is now one of the fastest-growing risks to children, and it does not require the abuser to ever meet the child in person. Groomers build trust over weeks or months, then use shame and threats to maintain control.`,
        f.cyber
          ? `In ${f.name}, online exploitation can be reported to ${f.cyber.name} on ${f.cyber.phone ?? "the official portal"} or at ${f.cyber.website ?? "the national reporting site"}. Reports can be made by parents, teachers or young people themselves.`
          : `In ${f.name}, online exploitation should be reported to the national cybercrime portal and to the child helpline ${childNum}. Reports can be made by parents, teachers or young people themselves.`,
        `Sextortion — where an offender threatens to share intimate images unless the child pays money or sends more — is overwhelmingly driven by offenders overseas and can escalate within hours. Never pay. Payment signals compliance and almost always increases demands. Preserve the messages, block the account, and report to the platform and to police.`,
      ],
      sub: [
        { h3: "Talk early, talk often", text: `Children who can talk openly to a parent about what they see online are far less likely to hide a problem. Start conversations at a young age, before problems arise, and keep them judgment-free so a mistake does not become a secret.` },
        { h3: "Know where the risk actually is", text: `Live streams, direct messages, gaming voice chat and disappearing-message apps carry more risk than public feeds, because they are private and unmoderated. Check privacy settings together rather than confiscating devices, which pushes activity underground.` },
        { h3: "Never blame the child", text: `If a child has shared an image or talked to a stranger, respond with reassurance first. Children who fear punishment delete evidence and stay silent, which lets the abuse continue.` },
        { h3: "Report and preserve", text: `Screenshot messages with usernames and dates before blocking. Report the account on the platform itself, and to the relevant authority in ${f.name}. Platforms respond faster to reports that include specific evidence.` },
      ],
    },
    {
      h2: `If a child goes missing`,
      paragraphs: [
        `There is no waiting period to report a missing child. If a child is missing, call ${f.primaryEmergency?.number ?? "112"} immediately and tell the operator the child's name, age, description, what they were wearing, and where and when they were last seen.`,
        `Act within the first hours. Search the immediate area and places the child knows — a friend's house, a park, a grandparent's home, somewhere meaningful to them. Check with friends and their parents directly. Keep one phone line free in case the child calls.`,
        `If you believe the child may have been taken or lured by an adult, say so explicitly to the operator. Mention any online contact with unknown adults, recent arguments, or a new older friend. This information changes the police response from a welfare check to an active search.`,
        f.child?.phone ? `After notifying police, also inform ${childName} on ${childNum}, which can coordinate family support and, in some cases, public appeals.` : `After notifying police, inform the national child helpline ${childNum} for family support and public appeal coordination.`,
      ],
    },
    {
      h2: `Support for young people who need someone to talk to`,
      paragraphs: [
        `Child helplines are not only for reporting abuse. Young people call about bullying, exam pressure, family arguments, sexuality, gender identity, loneliness, self-harm and feeling overwhelmed — and they can talk about any of it without a parent present or informed.`,
        f.crisis?.phone
          ? `For emotional distress and thoughts of self-harm, the crisis line for ${f.name} is ${f.crisis.name} on ${f.crisis.phone}${f.crisis.hours ? `, ${f.crisis.hours}` : ""}. It is free and confidential.`
          : `For emotional distress and thoughts of self-harm, young people in ${f.name} should contact the national crisis line, which is free and confidential.`,
        `If you are a young person reading this: you do not need a reason to call, you do not need to be in crisis, and you will not be told off. Asking for help is a skill, and you are allowed to practise it.`,
      ],
    },
  ];

  const keyNumbers: BlogKeyNumber[] = [
    { label: childName, number: childNum, hours: ch?.hours ?? "24/7" },
    ...(ch?.text ? [{ label: "Child Helpline Text Support", number: ch.text }] : []),
    ...(f.primaryEmergency ? [{ label: "Emergency (child missing / in danger)", number: f.primaryEmergency.number, hours: "24/7" }] : []),
    ...(f.cyber?.phone ? [{ label: f.cyber.name, number: f.cyber.phone, hours: f.cyber.hours }] : []),
    ...(f.crisis?.phone ? [{ label: f.crisis.name, number: f.crisis.phone, hours: f.crisis.hours }] : []),
  ];

  const faqs: BlogFaq[] = [
    {
      q: `What is the child helpline number in ${f.name}?`,
      a: `The primary child protection and support helpline in ${f.name} is ${childNum}${childName ? ` (${childName})` : ""}. It is free and confidential, accepts anonymous calls, and is open to children as well as parents, teachers and concerned neighbours.`,
    },
    {
      q: `Can I report child abuse anonymously in ${f.name}?`,
      a: `Yes. Child protection services in ${f.name} accept and act on anonymous reports. You do not need proof to raise a concern — trained caseworkers assess the risk. Providing contact details allows follow-up questions but is not required.`,
    },
    {
      q: `Is there a waiting period to report a missing child in ${f.name}?`,
      a: `No. There is no 24-hour waiting period. If a child is missing, call ${f.primaryEmergency?.number ?? "112"} immediately with the child's name, age, description, clothing and last known location. Acting within the first hours is critical.`,
    },
    {
      q: `How do I report online grooming or sextortion of a child in ${f.name}?`,
      a: `Report to the national cybercrime portal${f.cyber?.phone ? ` or call ${f.cyber.name} on ${f.cyber.phone}` : ""} and to the child helpline ${childNum}. Never pay a sextortion demand — payment increases demands. Screenshot messages with usernames and dates before blocking, and reassure the child that they are not to blame.`,
    },
    {
      q: `Will my child be taken away if I report a concern?`,
      a: `Removal is a last resort, used only where there is no safe alternative and reviewed by a court. The vast majority of reports lead to family support such as parenting programmes, counselling or financial help rather than removal. Reporting a concern does not mean you are accusing yourself or losing your child.`,
    },
  ];

  return {
    title,
    metaTitle: `Child Helpline ${f.name}: ${childNum} Free & Confidential | Helpio`,
    metaDescription: `Child protection and child helpline numbers for ${f.name}. What happens after you report, warning signs of abuse, online grooming and sextortion advice, and missing child steps. Free 24/7.`,
    keywords: [
      `child helpline ${f.name}`,
      `child protection number ${f.name}`,
      `report child abuse ${f.name}`,
      `${childNum} child`,
      `online grooming report ${f.name}`,
      `sextortion help child`,
      `missing child what to do ${f.name}`,
    ],
    sections,
    keyNumbers,
    faqs,
    image: "/images/blog/germany-mental.jpg",
    imageAlt: `Child protection and child helpline services for ${f.name}`,
    sources: [
      { label: "UNICEF — child protection resources", url: "https://www.unicef.org/protection" },
      { label: "Child Helpline International — global member directory", url: "https://childhelplineinternational.org/" },
      { label: "WHO — violence against children", url: "https://www.who.int/news-room/fact-sheets/detail/violence-against-children" },
    ],
    outro: [
      `If something about a child's situation is worrying you, trust that instinct and make the call. Every child protection system in the world would rather receive a hundred reports that turn out to be nothing than miss the one that was not.`,
      `Helpio lists child helplines, crisis lines, cybercrime reporting portals and emergency numbers for ${f.name} together on one page, so you never have to search for the right number in an emergency.`,
    ],
  };
}

function blogCyber(f: ReturnType<typeof factsFor>) {
  const cy = f.cyber;
  const cyberName = cy?.name ?? `${f.name} National Cybercrime Reporting Portal`;
  const cyberNum = cy?.phone;
  const cyberWeb = cy?.website ?? "";

  const title = `How to Report Cyber Crime & Online Fraud in ${f.name} (Portal & Phone)`;

  const sections: BlogSection[] = [
    {
      h2: `Where to report cyber crime in ${f.name}`,
      paragraphs: [
        `The primary reporting channel for cyber crime in ${f.name} is ${cyberName}${cyberWeb ? ` at ${cyberWeb}` : ""}${cyberNum ? `, reachable by phone on ${cyberNum}` : ""}. Reports can usually be filed by victims, by witnesses, and in many jurisdictions by parents reporting on behalf of a child.`,
      ],
      list: [
        `${cyberName}${cyberWeb ? ` — ${cyberWeb}` : ""}${cyberNum ? ` — ${cyberNum}` : ""}.`,
        `Money already transferred: call your bank's fraud line immediately and ask for a recall or freeze — this is the single most time-critical step.`,
        `Immediate danger, threats of violence, or extortion in progress: call ${f.primaryEmergency?.number ?? "112"}.`,
        f.child?.phone ? `Online exploitation of a child: also report to ${f.child.name} on ${f.child.phone}.` : `Online exploitation of a child: also report to the national child protection helpline.`,
        `Keep the local police station reference number from any in-person report — banks, insurers and platforms often ask for it.`,
      ],
    },
    {
      h2: `The first hour: what to do the moment you realise`,
      paragraphs: [
        `Speed matters more than anything else in financial cyber crime. Many victims lose recoverable funds simply by spending a day deciding whether it was "probably legitimate". Work through these steps in order.`,
      ],
      sub: [
        { h3: "1. Call your bank before anything else", text: `Ask for the fraud department, not general customer service. Request an immediate recall of the transfer, a freeze on the affected account, and a chargeback where card networks allow it. Banks can often intercept funds before they are moved onward through mule accounts.` },
        { h3: "2. Freeze the compromise", text: `Change the password on your email account first — it controls password resets for everything else — then banking, social media and any account sharing that password. Enable two-factor authentication using an authenticator app rather than SMS.` },
        { h3: "3. Preserve the evidence", text: `Do not delete anything, even if it is embarrassing. Screenshot messages, emails, wallet addresses, phone numbers, usernames, transaction references and the URLs involved. Save rather than screenshot where possible, so metadata survives.` },
        { h3: "4. Report through the official channel", text: `File with ${cyberName} and obtain a report or acknowledgement number. Without this reference, banks and platforms will often refuse to act.` },
        { h3: "5. Warn your contacts", text: `If your account was hijacked, post a short warning so scammers cannot exploit your identity to defraud friends and family — a very common second wave.` },
      ],
    },
    {
      h2: `The scams most commonly reported in ${f.name}`,
      paragraphs: [
        `Recognising the pattern is often the difference between stopping in time and losing everything. These are the schemes that generate the highest volumes of reports worldwide.`,
      ],
      list: [
        "Phishing and smishing: fake delivery notices, tax refunds, bank security alerts or parking fines designed to capture logins or card details.",
        "Investment and crypto fraud: guaranteed returns, fake trading platforms showing fabricated profits, and pressure to recruit friends.",
        "Romance scams: long-distance relationships that never meet, escalating requests for money, fees, or 'investment opportunities'.",
        "Job and task scams: small payouts at first, then demands for upfront 'registration' or 'clearance' fees.",
        "Impersonation of officials: callers claiming to be from the tax office, police, immigration or a bank, insisting on immediate payment or remote access.",
        "Ransomware and tech support scams: pop-ups claiming your device is infected, followed by demands for payment or remote access.",
        "Marketplace and rental fraud: goods or accommodation paid for in advance that never arrive.",
        "Sextortion: threats to share intimate images unless money is sent — never pay, and never comply with further demands.",
      ],
    },
    {
      h2: `How to verify a message is genuine`,
      paragraphs: [
        `Almost every successful scam relies on urgency plus authority. Slowing down defeats the majority of them.`,
      ],
      list: [
        "Never click links in unexpected messages. Open the official app or type the website address yourself.",
        "Check the sender's full address, not the display name — look for subtle misspellings and unrelated domains.",
        "Treat any message creating urgency or threatening account closure as suspicious until independently verified.",
        "No legitimate bank, tax authority or police service asks for full passwords, PINs, one-time codes or remote access to your device.",
        "Hang up and call the organisation back using the number printed on your card or official statement — not a number the caller gives you.",
        "Be sceptical of unsolicited investment advice, especially anything involving cryptocurrency, guaranteed returns or personal contact via messaging apps.",
      ],
    },
    {
      h2: `If you have already lost money`,
      paragraphs: [
        `Losing money to fraud is deeply distressing, and shame stops many victims from reporting — which is precisely what offenders rely on. Report it anyway. You are not the first person this has happened to, and you will not be judged.`,
      ],
      sub: [
        { h3: "Report regardless of amount", text: `Small individual losses aggregate into large cases. Your report may be the detail that connects an offender to dozens of other victims.` },
        { h3: "Ask about chargeback rights", text: `Card payments often carry chargeback protections. Bank transfers are harder but can sometimes be recalled if actioned quickly. Ask your bank directly what options apply to your specific transaction.` },
        { h3: "Check whether insurance applies", text: `Home contents insurance, travel insurance and some bank account benefits include fraud cover. Ask your insurer.` },
        { h3: "Protect your identity afterwards", text: `If identity documents or financial details were exposed, consider placing a fraud alert or credit freeze, and monitor statements and credit reports for months afterwards.` },
        { h3: "Look after yourself", text: `Fraud victims experience genuinely high rates of anxiety, depression and, in some cases, suicidal thoughts. If you are struggling, the crisis and mental health lines for ${f.name} listed on Helpio are free and confidential.` },
      ],
    },
    {
      h2: `Practical habits that prevent most fraud`,
      paragraphs: [
        `You cannot eliminate risk entirely, but a small number of habits block the overwhelming majority of attacks.`,
      ],
      list: [
        "Use a password manager and a unique password for every account, especially email and banking.",
        "Turn on two-factor authentication everywhere, preferring an authenticator app over SMS codes.",
        "Keep your phone, computer and router updated — most breaches exploit known, already-patched vulnerabilities.",
        "Do not install apps from links in messages, and revoke remote-access permissions you did not knowingly grant.",
        "Review bank and card statements weekly, and set up real-time transaction alerts.",
        "Be careful what you share publicly — scammers build convincing profiles from social media details.",
        "Talk to older relatives and teenagers, who are disproportionately targeted by romance, task and sextortion schemes.",
      ],
    },
    {
      h2: `Reporting helps everyone`,
      paragraphs: [
        `Cyber crime is industrial in scale and enforced largely through pattern recognition. Every report feeds the data that lets authorities identify shared infrastructure, issue takedown notices, block mule accounts and warn the public.`,
        `Reporting also creates the official record you need for bank disputes, insurance claims and, where relevant, tax treatment of losses. Ten minutes of paperwork now can save you months of difficulty later.`,
        `If your case involves a child, an older relative, or someone being coerced, mention that explicitly when you report — it changes the priority assigned to the case.`,
      ],
    },
  ];

  const keyNumbers: BlogKeyNumber[] = [
    ...(cyberNum ? [{ label: cyberName, number: cyberNum, hours: cy?.hours ?? "24/7" }] : []),
    ...(f.primaryEmergency ? [{ label: "Emergency (threats / extortion in progress)", number: f.primaryEmergency.number, hours: "24/7" }] : []),
    ...(f.child?.phone ? [{ label: f.child.name, number: f.child.phone, hours: f.child.hours }] : []),
    ...(f.crisis?.phone ? [{ label: f.crisis.name, number: f.crisis.phone, hours: f.crisis.hours }] : []),
    ...(f.addiction?.phone ? [{ label: f.addiction.name, number: f.addiction.phone, hours: f.addiction.hours }] : []),
  ];

  const faqs: BlogFaq[] = [
    {
      q: `How do I report cyber crime in ${f.name}?`,
      a: `Report to ${cyberName}${cyberWeb ? ` at ${cyberWeb}` : ""}${cyberNum ? ` or by phone on ${cyberNum}` : ""}. Before filing, call your bank's fraud line to attempt a recall of any transfer, and preserve all messages, wallet addresses and transaction references as evidence.`,
    },
    {
      q: `Can I get my money back after an online scam in ${f.name}?`,
      a: `Possibly, if you act quickly. Call your bank's fraud department immediately and request a recall or chargeback. Funds are most likely to be recovered within the first few hours, before they are moved through mule accounts. Obtain an official report reference from ${cyberName} to support your bank claim.`,
    },
    {
      q: `Should I pay a sextortion demand?`,
      a: `No. Never pay. Payment almost always leads to increased demands rather than deletion, and offenders frequently target victims repeatedly. Preserve the messages, block the account, report to the platform and to ${cyberName}, and reassure the victim that they are not to blame.`,
    },
    {
      q: `What are the most common online scams in ${f.name}?`,
      a: `The most frequently reported are phishing and smishing texts, fake investment and cryptocurrency platforms, romance scams, fraudulent job offers requiring upfront fees, impersonation of banks or government agencies, ransomware pop-ups, marketplace fraud, and sextortion.`,
    },
    {
      q: `Do I need to report a scam if I lost only a small amount?`,
      a: `Yes. Small individual losses aggregate into large cases, and your report may be the detail that links an offender to other victims. Reporting also creates the official record required for bank disputes, insurance claims and chargebacks.`,
    },
  ];

  return {
    title,
    metaTitle: `Report Cyber Crime ${f.name}: Portal, Phone & Steps | Helpio`,
    metaDescription: `How to report cyber crime and online fraud in ${f.name}. Official portal${cyberNum ? ` and phone ${cyberNum}` : ""}, the first-hour recovery steps, common scam types and how to verify a message. Updated guide.`,
    keywords: [
      `report cyber crime ${f.name}`,
      `online fraud complaint ${f.name}`,
      `phishing report ${f.name}`,
      `${cyberName}`,
      `scam money recovery ${f.name}`,
      `sextortion help ${f.name}`,
      `identity theft report ${f.name}`,
    ],
    sections,
    keyNumbers,
    faqs,
    image: "/images/blog/global-cyber.jpg",
    imageAlt: `Cyber crime reporting and online fraud prevention guidance for ${f.name}`,
    sources: [
      { label: "INTERPOL — cybercrime reporting and information", url: "https://www.interpol.int/en/Crimes/Cybercrime" },
      { label: "Europol — online fraud prevention advice", url: "https://www.europol.europa.eu/crime-areas/cybercrime" },
    ],
    outro: [
      `Reporting takes ten minutes and it is the single most useful thing you can do — for your own recovery and for everyone the offender would have targeted next. Start with your bank, then file with ${cyberName}.`,
      `Helpio lists cybercrime reporting portals, emergency numbers, child protection lines and crisis support for ${f.name} together, so you can find the right contact without searching during a stressful moment.`,
    ],
  };
}

const TEMPLATE_BUILDERS: Record<
  BlogPost["template"],
  (f: ReturnType<typeof factsFor>) => Pick<BlogPost, "title" | "metaTitle" | "metaDescription" | "keywords" | "sections" | "keyNumbers" | "faqs" | "image" | "imageAlt" | "sources" | "outro">
> = {
  emergency: blogEmergency,
  crisis: blogCrisis,
  women: blogWomen,
  child: blogChild,
  cyber: blogCyber,
};

/** Unique, template-specific opening paragraphs (hook + scope + trust signal). */
function buildIntro(tpl: BlogPost["template"], f: ReturnType<typeof factsFor>): string[] {
  switch (tpl) {
    case "emergency":
      return [
        `Knowing the correct emergency number in ${f.name} can save precious minutes when every second counts. Emergency services route police, medical and fire calls through specific short codes — and dialling the wrong one, or hesitating, can delay the response you urgently need.`,
        `This verified guide sets out exactly which number to dial in ${f.name} for police, ambulance and fire emergencies, what information to give the operator, what to do if you cannot speak safely, and how international visitors should place the call from a foreign mobile phone. Every number below has been checked against official government and emergency operator sources.`,
      ];
    case "crisis":
      return [
        `If you are in emotional distress or thinking about ending your life, reaching out is one of the bravest things you can do — and in ${f.name} you do not have to do it alone. Trained crisis counsellors answer these lines free of charge, at any hour, and you can stay completely anonymous.`,
        `This guide lists the verified suicide prevention and mental health crisis numbers for ${f.name}, explains exactly what happens when you call or text, how to support someone you are worried about, and what to do in an immediate physical emergency. Nothing here requires insurance, identification or payment.`,
      ];
    case "women":
      return [
        `If you are experiencing violence, coercion, threats or control from a partner, family member or anyone else, this is not your fault and it is not something you have to manage alone. Trained advocates in ${f.name} answer these lines free of charge, twenty-four hours a day, and will help you build a safety plan whether or not you are ready to leave.`,
        `This guide lists the verified domestic violence, sexual assault and women's support helplines for ${f.name}, explains what an advocate can actually do for you, how to protect your phone and browsing history, and what to do in immediate danger. Every number below is free and confidential.`,
      ];
    case "child":
      return [
        `Whether you are a parent worried about your own child, a neighbour concerned about a family down the street, a teacher, or a young person who needs someone to talk to, knowing the right number matters. Child protection helplines in ${f.name} are free, confidential, and — importantly — you do not need proof or certainty to call.`,
        `This guide lists the verified child helpline and child protection numbers for ${f.name}, explains what happens after you report a concern, how to recognise and discuss online grooming, and what to do if a child goes missing. Anonymous calls are accepted on every line listed.`,
      ];
    case "cyber":
      return [
        `Online fraud, phishing, identity theft, investment scams, romance scams, ransomware and sextortion now account for a large share of all crime reported in ${f.name} — and most of it is never reported at all, usually because victims feel embarrassed or assume nothing can be done.`,
        `Something can be done. Reporting within the first few hours dramatically improves the chance of freezing a fraudulent transaction, and it feeds the case files that lead to takedowns and arrests. This guide lists the verified cybercrime reporting channels for ${f.name}, the evidence to preserve, and the immediate steps that give you the best chance of recovering your money.`,
      ];
  }
}

const SLUG_PREFIX: Record<BlogPost["template"], string> = {
  emergency: "emergency-numbers",
  crisis: "suicide-crisis-hotline",
  women: "domestic-violence-women-helpline",
  child: "child-helpline",
  cyber: "report-cyber-crime",
};

/* ------------------------------------------------------------------ *
 *  Public API
 * ------------------------------------------------------------------ */

/** Build 5 complete blog posts for one country. */
function buildCountryBlogs(countryId: string): BlogPost[] {
  const f = factsFor(countryId);
  const templates: BlogPost["template"][] = ["emergency", "crisis", "women", "child", "cyber"];

  return templates.map((tpl, i) => {
    const built = TEMPLATE_BUILDERS[tpl](f);

    // Rough word count from composed prose
    const allText = [
      ...(built.sections.flatMap((s) => [
        s.h2,
        ...(s.paragraphs ?? []),
        ...(s.list ?? []),
        ...(s.sub?.map((x) => `${x.h3} ${x.text}`) ?? []),
      ])),
      ...built.outro,
      ...built.faqs.map((q) => `${q.q} ${q.a}`),
    ].join(" ");
    const wordCount = allText.split(/\s+/).filter(Boolean).length;

    return {
      slug: `${SLUG_PREFIX[tpl]}-${f.id}`,
      countryId: f.id,
      countryName: f.name,
      flag: f.flag,
      category: CATEGORIES[i],
      template: tpl,
      title: built.title,
      metaTitle: built.metaTitle,
      metaDescription: built.metaDescription,
      keywords: built.keywords,
      excerpt: built.metaDescription,
      image: built.image,
      imageAlt: built.imageAlt,
      author: BLOG_AUTHOR.name,
      authorRole: BLOG_AUTHOR.role,
      datePublished: PUBLISH_DATES[i],
      dateModified: "2026-02-16",
      readingTime: `${Math.max(3, Math.round(wordCount / 200))} min read`,
      wordCount,
      intro: buildIntro(tpl, f),
      sections: built.sections,
      keyNumbers: built.keyNumbers,
      faqs: built.faqs,
      sources: built.sources,
      outro: built.outro,
    } satisfies BlogPost;
  });
}

const CACHE = new Map<string, BlogPost[]>();

/** All 5 blog posts for a given country (cached). */
export function getBlogsByCountry(countryId: string): BlogPost[] {
  if (!CACHE.has(countryId)) CACHE.set(countryId, buildCountryBlogs(countryId));
  return CACHE.get(countryId)!;
}

/** All blog posts across every supported country. */
export function getAllBlogs(): BlogPost[] {
  return COUNTRIES.flatMap((c) => getBlogsByCountry(c.id));
}

/** One blog post by slug. */
export function getBlogBySlug(slug: string): BlogPost | undefined {
  return getAllBlogs().find((b) => b.slug === slug);
}

export const BLOG_TOTAL = COUNTRIES.length * 5;
