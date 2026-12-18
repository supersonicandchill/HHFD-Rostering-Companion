// Single source for the in-app help panel AND the PDFs (tools/make-help-pdfs.mjs reads this file).
// quick = the cheat-sheet lines. full = the longer explanation. shot = screenshot id used in the full PDF.
// tabs = which app screens this section is shown first for.
export const PARTS = [
  { id: "daily", title: "Part 1 · Daily use", sub: "Everything you need to run a day." },
  { id: "admin", title: "Part 2 · Setup and admin", sub: "Do these once, or when something changes." },
];

export const SECTIONS = [
  {
    id: "start", part: "daily", tabs: ["today"], title: "Start the day", shot: "today", cap: "1 Auto-fill · 2 on-duty count (green = inside your target) · 3 tap any seat · 4 Print",
    quick: ["Open Today. The first time, tell it which unit is on duty.", "Tap ⚡ Auto-fill. It loads that unit onto the board by home station.", "Adjust from there. Auto-fill is only a starting point."],
    full: [
      "The Today tab shows the unit that is on duty today. The first time you open the app, a card asks which unit is on duty. After that, the app counts the 24/24/24 rotation by itself.",
      "Tap ⚡ Auto-fill. It puts that unit's people on duty and seats them: Battalion Chief first, then each station's seats, with officers going to the highest rank. It asks before it overwrites anything.",
      "The green or red pill at the top shows how many are on duty against your targets. Green means inside the range.",
    ],
  },
  {
    id: "move", part: "daily", tabs: ["today", "planner"], title: "Move people", shot: "picker",
    quick: ["Drag a name onto a seat. On a touch screen, press and hold the name first.", "Or tap a seat and pick from the list of people who qualify.", "A seat that needs a cert won't take someone without it."],
    full: [
      "Drag a name from the roster list onto a seat. On an iPad, iPhone or Android, press and hold on the name for a moment, then drag. Dropping on a filled seat replaces that person.",
      "If dragging is awkward, tap any seat. A list opens showing only the people who qualify for that seat. Tap one.",
      "Seats can require a certification (paramedic, officer, operator, tillerman). The app refuses a drop that doesn't qualify. A paramedic counts as an EMT, and a second FFIC counts as an officer, unless you turn those rules off in Under the Hood.",
      "Mark people out (vacation, sick and so on) on the Roster tab. Absent people are skipped by Auto-fill.",
    ],
  },
  {
    id: "m24", part: "daily", tabs: ["today"], title: "Medic 24 (backup)", shot: null,
    quick: ["Medic 24 never auto-fills. Fill it by hand.", "People can sit on Medic 24 and keep their regular seat."],
    full: [
      "Medic 24 is a backup unit with two medic seats. Auto-fill skips it on purpose.",
      "Anyone can be placed on Medic 24 while also holding a seat on another apparatus. Medic 24 only prints when someone is on it.",
    ],
  },
  {
    id: "print", part: "daily", tabs: ["today", "planner"], title: "Print the sheet", shot: null,
    quick: ["Tap 🖨 Print. A one-page sheet opens with the logo, the board, duties and notes.", "Use the browser's print dialog, or choose Save as PDF."],
    full: [
      "Print builds a one-page sheet: logo header, who is on each apparatus, unassigned people, daily and weekly duties and shift notes.",
      "If nothing opens, your browser blocked the pop-up. Allow pop-ups for the site and try again. What prints can be changed under Under the Hood, Logo and printout.",
    ],
  },
  {
    id: "planner", part: "daily", tabs: ["planner"], title: "Plan other days", shot: "planner",
    quick: ["Planner shows the month. Tap a day to build that day's board.", "📋 Copy Previous copies the last planned day forward."],
    full: [
      "The Planner is a month calendar colored by shift unit. Tap a day to open its board, then use the same Auto-fill, drag and print tools as Today.",
      "Copy Previous copies an earlier planned day onto the day you have open. Dots on a day show active crew rotations.",
      "⚙ Shift Calendar fixes the calendar if it is ever off: pick any date and which unit works it.",
    ],
  },
  {
    id: "rotations", part: "daily", tabs: ["rotations"], title: "Rotations", shot: "rotations", cap: "1 New Rotation · 2 Preview the next days · 3 Print",
    quick: ["A rotation is one position handed from crew to crew on a cycle.", "+ New Rotation, then drag names from the roster into the order.", "Preview shows the next days. 🖨 Print makes a one-page sheet."],
    full: [
      "A rotation tracks one position (for example Ladder 23 Tillerman) across several crews. Set how many days each crew holds it (1 = every shift day, 3 = every full 24/24/24 cycle, 7 = weekly) and the date crew #1 starts.",
      "Build the order by dragging names from the roster list on the left into the rotation, or tap a name to add it. Drag the grip handle or use the arrows to reorder. Drop a name onto an existing crew to link that person.",
      "Today and the Planner show who is up from each rotation. Rotations are separate from Auto-fill and never change the board.",
    ],
  },
  {
    id: "roster", part: "daily", tabs: ["roster"], title: "Roster and absences", shot: "roster", cap: "1 Search by name or badge · 2 Import Spreadsheet",
    quick: ["Search by name or badge. Filter by cert, unit or absence.", "Tap the quick buttons to mark someone out. Edit with ✎.", "+ Add Person for anyone new."],
    full: [
      "The Roster lists everyone with their rank, home station, certs and unit. Search by name or badge number, or filter by cert, unit and absence.",
      "Quick buttons mark a person absent with one tap. Edit (✎) changes rank, certs, home station and whether they are a second FFIC. Changing the rank adds the certs that rank implies. Delete always asks first.",
      "Names show as last name only. Two people with the same last name show a first initial.",
    ],
  },
  {
    id: "setup", part: "admin", tabs: ["start"], title: "First-time setup", shot: null,
    quick: ["Open the link. Add it to your home screen (Share, then Add to Home Screen; on Android use the browser menu, Install app).", "Load your roster file: Under the Hood, Data, import.", "Each device keeps its own copy of the data."],
    full: [
      "The first visit needs internet. After that the app also works with no signal.",
      "To install: on iPhone or iPad in Safari, tap Share, then Add to Home Screen. On Android in Chrome, open the menu and choose Install app.",
      "Load your roster file once per device (Under the Hood, Data, import). The roster file holds names and badge numbers, so share it only with people who should have it. It is never part of the public site.",
    ],
  },
  {
    id: "import", part: "admin", tabs: ["roster"], title: "Import a new roster sheet", shot: null,
    quick: ["Roster tab, Import Spreadsheet, choose the .xlsx.", "Pick Replace, Merge or Add only, review the changes, then Apply.", "New people get a cert form. Fill it in before applying."],
    full: [
      "Import reads the colored shift assignment sheet: unit blocks, rank, station and badge number.",
      "Replace swaps in the whole new roster and keeps people it matches. Merge updates matches and adds new people. Add only never changes anyone who already exists. The preview lists every change, and in Replace mode it lets you choose who to remove.",
      "The sheet has no certifications. Existing people keep their certs. New people appear in a form so you can set theirs.",
    ],
  },
  {
    id: "stations", part: "admin", tabs: ["stations"], title: "Stations and apparatus", shot: null,
    quick: ["Add or edit stations, apparatus and seats.", "Backup units and Skip in Auto-fill are checkboxes on the apparatus."],
    full: [
      "Each station has apparatus, and each apparatus has seats. A seat can require a cert. Use ✎ to rename or change them and ✕ to remove (it asks first).",
      "On an apparatus you can mark it as a backup unit, skip it in Auto-fill, or make it a Battalion Chief seat.",
    ],
  },
  {
    id: "settings", part: "admin", tabs: ["settings"], title: "Settings", shot: null,
    quick: ["Set the on-duty minimum and maximum.", "Daily duties repeat every day. Weekly duties change by weekday. Both print."],
    full: [
      "Thresholds set the on-duty range that turns the Today pill green.",
      "Daily duties print on every sheet. Weekly duties let you set a different line for each weekday.",
    ],
  },
  {
    id: "hood", part: "admin", tabs: ["hood"], title: "Under the Hood", shot: "hood",
    quick: ["Staffing targets, minimums and required certs per seat.", "Rules: paramedic fills an EMT seat, second FFIC fills an officer seat.", "Rank to cert table, absence types, logo and print options."],
    full: [
      "This is where the rules live. Every change takes effect right away.",
      "Staffing targets and per-apparatus minimums decide when something shows as staffed. Each seat can require a cert.",
      "The rank table decides which certs a rank assumes. Everyone above firefighter is treated as a paramedic. Apply rank rules to the roster updates everyone. It only adds certs and never removes them.",
      "You can rename absence types, upload your logo and choose what prints.",
    ],
  },
  {
    id: "backup", part: "admin", tabs: ["hood"], title: "Back up and restore", shot: null,
    quick: ["Under the Hood, Data: Export roster and settings, or Full backup.", "Import backup restores it, on this device or another.", "Clearing browser data erases the device's copy. Export now and then."],
    full: [
      "Everything is stored in this browser on this device only. There is no live sync. Changing one device does not change another.",
      "Export roster and settings makes a file you can load on another device. Full backup also includes the day boards and planner.",
      "Clearing the browser's site data erases the device's copy. Keep a recent backup somewhere that isn't the same device.",
    ],
  },
  {
    id: "trouble", part: "admin", tabs: ["start", "today", "planner", "roster", "rotations", "stations", "settings", "hood"], title: "If something looks wrong", shot: null,
    quick: ["Red banner about saving: storage is full or blocked (private browsing). Export a backup and use a normal window.", "After an update, close and reopen the app once or twice.", "A seat refuses someone: check its required cert and their certs."],
    full: [
      "A red banner saying the device could not save means the browser's storage is full or blocked, often by private browsing. Export a backup and switch to a normal window.",
      "After an update, close and reopen the app once or twice so it loads the newest version.",
      "If a seat will not take a person, open the seat's required cert under Under the Hood and the person's certs on the Roster.",
    ],
  },
];

export const TAB_TO_SECTION = { start: "setup", today: "start", planner: "planner", rotations: "rotations", roster: "roster", stations: "stations", settings: "settings", hood: "hood" };
