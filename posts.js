/* D&P Social Review — content.
   To add a month: append an object to MONTHS. Put the full-size files in
   assets/<folder>/, run tools/build-previews.sh, and list the slides below.
   Each slide is [file, alt text]. A post with one slide renders as a single
   post; two or more render as a carousel with a zip download.
   date is the planned publish day (YYYY-MM-DD, from the review tab of the
   Google Doc); the team can move it on the page, and that change is saved. */
window.MONTHS = [
  {
    id: "2026-11",
    name: "November",
    year: 2026,
    folder: "nov-dec-2026",
    headline: "Gratitude takes the stage.",
    character: "bear",
    posts: [
      {
        id: "thanksgiving",
        date: "2026-11-26",
        title: "Thanksgiving",
        subtitle: "A thank-you from the whole troupe, with a seven-legged turkey in the mix.",
        zip: "dp-thanksgiving-carousel.zip",
        slides: [
          ["Post_Thanksgiving01.png", "Stuffed with Gratitude"],
          ["Post_Thanksgiving02.png", "Gobble, gobble, what a show!"],
          ["Post_Thanksgiving03.png", "How to carve a turkey"],
          ["Post_Thanksgiving04.png", "Pro tip: always keep a human in the loop"],
          ["Post_Thanksgiving05.png", "Follow us. Big things are coming."],
        ],
        caption: `We asked AI to carve the turkey. It delivered seven legs and no edible meat. The bear is thrilled. Dinner is not.

Happy Thanksgiving from the whole troupe, and thank you for the trust that keeps this circus on the road. Written by humans. Mostly.

Swipe for the program, then catch the song at film.dpshow.com.`,
        hashtags: "",
      },
    ],
  },
  {
    id: "2026-12",
    name: "December",
    year: 2026,
    folder: "nov-dec-2026",
    headline: "A full bill of creative.",
    character: "elephant",
    posts: [
      {
        id: "bingo",
        date: "2026-12-10", tentative: true,
        title: "AI Bingo",
        subtitle: "Because apparently we’re all using the same robot.",
        slides: [["PostAIBingo.jpg", "AI Bingo card"]],
        caption: `Anyone else playing AI Bingo?

One more purple gradient, seven-fingered human or enthusiastic “You're absolutely right!” and we've got a full house.

Bonus points if you've spent 45 minutes asking AI to fix one thing, only to have it change everything else. And Claude, not every slide needs an eyebrow and three boxes.

We love AI. We use it every day. But if we're all using similar tools, how do we make sure our brands don't all start looking and sounding alike?

That's where a little human ingenuity goes a long way.

How many squares have you ticked off today? What did we miss?

🎪 Same circus. New tricks.`,
        hashtags: "",
      },
      {
        id: "abstract",
        date: "2026-12-12",
        title: "Abstract: The Great Dismantling",
        subtitle: "Project highlight. Making the Abstract anything but.",
        zip: "dp-abstract-carousel.zip",
        slides: [
          ["PostProjectHighlight01.png", "Project Highlight cover"],
          ["PostProjectHighlight02.png", "An opening that sets the stage"],
          ["PostProjectHighlight03.png", "Serious research. Seriously good-looking."],
          ["PostProjectHighlight04.png", "Custom infographics and bold statistical callouts"],
          ["PostProjectHighlight05.png", "Seven sectors. One cohesive system."],
          ["PostProjectHighlight06.png", "From concept to launch-ready in under four weeks"],
        ],
        caption: `Making the Abstract Anything But.

50 states. Seven sectors. A year’s worth of research. A 41-page report packed with enough data to make a spreadsheet nervous.

Our friends at Abstract had done the heavy lifting on the research. Our job was to make it as compelling visually as it was intellectually.

Armed with a basic set of brand guidelines, samples of existing creative and plenty of creative freedom, we set out to establish a distinctive look and feel for the report, extending Abstract’s visual identity in new ways while staying true to their brand.

From a conceptual cover that sets the stage to custom infographics, bold statistical callouts, branded photography and sector summaries cleverly built around Abstract’s logo, every design decision was made to help readers navigate, digest and connect with the information.

The result? A cohesive, visually engaging publication that brings clarity to complexity. From initial creative concepts to launch-ready in under four weeks, holidays included.

A standing ovation for the Abstract team for their trust, collaboration and the opportunity to do what we do best.

Making the complex compelling. Now that’s our kind of act.

Ready to give your research a proper entrance? Start the show at dpshow.com.`,
        hashtags: "#TheDogAndPonyShow",
      },
      {
        id: "survey-single",
        date: "2026-12-14",
        title: "AI-YAY-YAY! Survey · single post",
        subtitle: "Version 1: the opening card on its own, as a single-image post.",
        slides: [["PostSurvey.jpg", "AI-YAY-YAY! survey card"]],
        captionFrom: "survey",
      },
      {
        id: "survey",
        date: "2026-12-14",
        title: "AI-YAY-YAY! Survey · carousel",
        subtitle: "Version 2: six slides on what frustrates clients about AI-generated creative.",
        zip: "dp-survey-carousel.zip",
        slides: [
          ["PostSurvey01.png", "AI-YAY-YAY! survey results"],
          ["PostSurvey02.png", "Attack of the clones"],
          ["PostSurvey03.png", "Editable-ish"],
          ["PostSurvey04.png", "Fifty shades of off-brand"],
          ["PostSurvey05.png", "Prompt and circumstance"],
          ["PostSurvey06.png", "Generating is easy. Finishing is the real trick."],
        ],
        caption: `AI-YAY-YAY! Apparently, the magic needs a little work.

We asked our clients what frustrates them most about AI-generated creative. The results?

🎪 59% – The output looks too generic. Apparently, originality isn't always on the menu.

🎪 53% – Assets are hard to edit. Some are beautifully editable. Others require a little creative surgery.

🎪 47% – Creative drifts off-brand. Close enough might work for horseshoes, but not for brand guidelines.

🎪 24% – Too much prompting. Surprisingly, the least of these four frustrations!

AI has come a long way. It can generate impressive visuals, create editable graphics and even learn your brand. But getting it to do all three consistently? That's where the real juggling act begins.

The challenge is no longer simply generating creative. It's making it distinctive, consistently on-brand, easily editable and ready for real-world use.

At Dog & Pony, we're combining AI's impressive new tricks with decades of creative expertise to bridge the gap between generated and genuinely finished.

AI is a talented performer. It still needs a ringmaster.

Start the show at dpshow.com.`,
        hashtags: "#SameCircusNewTricks #TheDogAndPonyShow #HumanPlusAI",
      },
      {
        id: "declauding",
        date: "2026-12-16",
        title: "Declauding AI",
        subtitle: "Five slides or five hundred. We turn AI’s first draft into a deck your team can use.",
        zip: "dp-declauding-carousel.zip",
        slides: [
          ["PostDeclauding-01.jpg", "Declauding cover"],
          ["PostDeclauding-02.jpg", "Claude slides: 73 needed intervention"],
          ["PostDeclauding-03.jpg", "Editable does not always mean presentable"],
          ["PostDeclauding-04.jpg", "AI speeds the process; designers bring the magic"],
          ["PostDeclauding-05.jpg", "Five slides or five hundred"],
        ],
        caption: `Sales cuts slides. Legal changes copy. Marketing updates messaging. And the deck still has to look and sound like your company when they're done. It's a real circus.

AI is a great act to have in the show. It's fast, it's tireless, and it can get a solid first draft on stage in minutes. But every great act needs someone holding the reins. Someone who knows your brand, your audience, and what the slide is actually supposed to say.

That's where we come in. We let AI do what it does best, then our designers take it from there: your template, your brand, your story, ready for the next round of revisions. Because there's always another round.

Five slides or five hundred. We turn AI's first draft into a deck your team can actually use.

We call it Declauding.

Ready to see what AI can do with a ringmaster? Start the show at dpshow.com.`,
        hashtags: "#Declauding #TheDogAndPonyShow",
      },
      {
        id: "gotobob",
        date: "2026-12-18",
        title: "GoTo Bob",
        subtitle: "Caption and artwork to come. Will is preparing the creative.",
        slides: [[null, "GoTo Bob artwork"]],
        caption: "",
        hashtags: "",
      },
      {
        id: "offsite",
        date: "2026-12-21",
        title: "Team Offsite",
        subtitle: "Suggested caption, waiting on Gillian’s final version and photo pick.",
        slides: [[null, "Team offsite photo (Gillian to choose)"]],
        caption: `We took part of our circus to Santa Barbara for a little brainstorming, a lot of laughs, personalized dog shirts, bike rides, Hitster, and Cards Against Humanity to bridge the Portuguese-English language barrier. (HR was thankfully not invited.)

Between the questionable game answers and some serious conversations about the future of creativity and AI, we were reminded that our greatest asset isn't the latest technology. It's the talented humans behind it.

Same crew. New tricks. Plenty to be thankful for.`,
        hashtags: "#TheDogAndPonyShow #JoinTheCircus",
      },
      {
        id: "q1",
        date: "2026-12-22",
        title: "Q1 Main Event",
        subtitle: "What’s headlining yours?",
        slides: [["Post.jpg", "Q1 Main Event circus bill"]],
        caption: `2027 is coming in hot. Is your marketing team ready for the opening act?

Sales kickoffs, investor events, product launches, campaigns, executive presentations... Q1 has a funny way of turning into a three-ring circus before the year even starts.

Whether you've got one big production or a whole season of them, we're here to help bring your ideas to life. From one-off projects to flexible creative retainers, we can jump in where you need us, without adding another performer to your payroll.

So, what's headlining your show in 2027?`,
        hashtags: "",
      },
      {
        id: "holidays",
        date: "2026-12-22",
        title: "From Our Circus to Yours · static",
        subtitle: "Holiday post · static version. Tag Gillian internally when it’s live so she can share it with a short personal message.",
        slides: [["PostHolidays.jpg", "From our circus to yours. Happy holidays!"]],
        caption: `What a year under the big top!

New tricks. New tools. A few flying monkeys. And a whole lot of wonderful people who made it all worthwhile.

To our clients, thank you for trusting us with your biggest moments, your smallest details and everything in between.

From our circus to yours, wishing you a wonderful holiday season and a spectacular 2027.`,
        hashtags: "#TheDogAndPonyShow",
      },
      {
        id: "holidays-circus",
        date: "2026-12-22",
        title: "From Our Circus to Yours · circus scene",
        subtitle: "Holiday post · option with the big-top scene from the What the Claude?! film. Same caption as the static one.",
        slides: [["PostChristmasCircus.jpg", "From our circus to yours. Santa and the Ringmaster raise their hats with the troupe under the big top. Happy holidays!"]],
        captionFrom: "holidays",
      },
      {
        id: "holidays-circus-animated",
        date: "2026-12-22",
        title: "From Our Circus to Yours · circus scene, animated",
        subtitle: "Holiday post · the big-top scene from the What the Claude?! film, moving (7-second loop), with and without audio. Same caption as the static one.",
        silent: "PostChristmasCircusAnim2-NoAudio.mp4",
        slides: [["PostChristmasCircusAnim2.mp4", "From our circus to yours. Santa and the Ringmaster raise their hats with the troupe under the big top. Happy holidays! Animated"]],
        captionFrom: "holidays",
      },
      {
        id: "holidays-animated",
        date: "2026-12-22",
        title: "From Our Circus to Yours · animated",
        subtitle: "Holiday post · animated version (7-second loop), with and without audio. Same caption as the static one.",
        silent: "PostChristmas-NoAudio.mp4",
        slides: [["PostChristmas.mp4", "From our circus to yours. Happy holidays! Animated"]],
        captionFrom: "holidays",
      },
      {
        id: "newyear",
        date: "2026-12-31",
        title: "New Year. New Tricks. Same Humans. · static",
        subtitle: "New Year’s Eve post · static version.",
        slides: [["PostNewYear.jpg", "New year. New tricks. Same humans."]],
        caption: `Our 2027 resolutions, in no particular order:

1. Fewer purple gradients, boxes and those damn eyebrows.
2. Remember that generating isn't the same as creating.
3. Never deliver a file that requires an archaeological expedition to edit.
4. Use artificial intelligence. Exercise actual intelligence.
5. Continue making our clients look ridiculously good.

New tools. New possibilities. Same ridiculously talented humans behind the scenes.

Happy New Year from The Dog & Pony Show. What's on your list?`,
        hashtags: "#TheDogAndPonyShow",
      },
      {
        id: "newyear-animated",
        date: "2026-12-31",
        title: "New Year. New Tricks. Same Humans. · animated",
        subtitle: "New Year’s Eve post · animated version (7-second loop), with and without audio. Same caption as the static one.",
        silent: "PostNewYearAnim-NoAudio.mp4",
        slides: [["PostNewYearAnim.mp4", "New year. New tricks. Same humans. Animated"]],
        captionFrom: "newyear",
      },
    ],
  },
];
