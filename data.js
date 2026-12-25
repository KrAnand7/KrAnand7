/* EDIT ONLY THIS FILE to change your portfolio.
   - Copy a whole { ... } block to add an entry, and keep the comma between blocks.
   - Entries appear in the order written here.
   - Animations and section lengths adjust automatically.
   - "model" picks the 3D miniature for an entry. Choose from: browser, phone, server, gears, database,
     ai, cloud, laptop, desk, atm, automation, trophy, pharma, map, voice, printer, records, cap, talk, globe.
     Projects can also use the big scenes: print, face, patient. Leave "model" out and one is picked for you. */
const DATA = {
  name: "Anand Kumar",
  photo: "portrait.png",        // large photo
  avatar: "photo.jpg",          // small photo in the top bar
  intro: "Full Stack Developer in Mumbai, building web and mobile applications from the interface to the database, with AI built in.",
  about: "I have spent over four years delivering high-performance applications across the .NET ecosystem. I work in React, Next.js and Angular on the front, ASP.NET Core and SQL at the back, with a special focus on bringing AI into real products.",
  facts: [
    { big: "4+",     text: "years of experience" },
    { big: "50–60%", text: "less customer interaction time with Painless Print" },
    { big: "ACE",    text: "Champion award at CMS Info Systems" },
  ],

  // Each block here is one layer in the 3D stack. Best with 2 to 6 layers.
  skills: [
    { layer: "Frontend", note: "What people see and use.", model: "browser phone",
      items: ["React", "Next.js", "Angular", "React Native", "Tailwind CSS", "Bootstrap", "HTML5", "CSS3"] },
    { layer: "Backend", note: "Services and business logic.", model: "server gears",
      items: ["ASP.NET / .NET Core", "ASP.NET MVC", "REST APIs", "Supabase"] },
    { layer: "Database", note: "Where the information lives.", model: "database",
      items: ["SQL Server", "PostgreSQL", "MongoDB", "MySQL"] },
    { layer: "AI", note: "Search and assistance that understand context.", model: "ai",
      items: ["LangChain", "RAG", "OpenAI API", "Prompt engineering"] },
  ],
  otherSkills: [
    ["Languages", "C#, Python, JavaScript, TypeScript, C++, Java"],
    ["Tools", "Git, Postman, AWS (beginner)"],
    ["Operating systems", "Windows, Linux, macOS"],
  ],

  // Oldest company first, so the track runs from past to present.
  experience: [
    { company: "CMS Info Systems, Mumbai",
      role: "Management Trainee, Full Stack Developer",
      period: "August 2022 to November 2023", model: "laptop",
      summary: "CMS Info Systems",
      highlights: [
        { title: "ATM audit application", model: "atm", text: "Built from the ground up with Angular 15, .NET Core and PostgreSQL." },
        { title: "Automation", model: "automation", text: "Automated the Retail Cash Management application with ASP.NET MVC and SQL Server, and wrote a console app that publishes reports." },
        { title: "ACE Champion", label: "Award of Excellence", award: true, model: "trophy", text: "For outstanding contribution and automation in .NET applications." },
      ] },
    { company: "IBIS Systems and Solutions, Mumbai",
      role: "Software Engineer",
      period: "December 2023 to present", model: "desk",
      summary: "IBIS Systems and Solutions. Full stack work across services, business logic, databases and responsive frontends.",
      highlights: [
        { title: "Pharma web applications", model: "pharma", text: "Core business applications for pharmaceutical companies with .NET Core, ASP.NET MVC and SQL Server." },
        { title: "Field tracking app", model: "map", text: "Contributed to a mobile app that shows medical representatives' field activity in real time." },
        { title: "AI voice ordering", label: "In progress", model: "voice", text: "Developing a React Native app with AI voice integration to make order placement easier in the field." },
      ] },
  ],

  projects: [
    { title: "Painless Print", model: "print",
      text: "Helps institutions retrieve documents and collect payments. AI document search uses RAG to give answers in context, and customer interaction time fell by 50–60%.",
      meta: "Next.js, Supabase, LangChain. August 2024 to present",
      link: "" },                 // add a live or GitHub link here
    { title: "Face-based attendance", model: "face",
      text: "Attendance for educational institutions using facial recognition. I designed and built the interface.",
      meta: "Python. January to April 2022", link: "" },
    { title: "Patient management", model: "patient",
      text: "Stores patient records, prescriptions and visit history for small clinics. I worked on the frontend and database.",
      meta: "PHP, MySQL, HTML, CSS", link: "" },
  ],

  // Extra sections. Add as many as you like, for example Certifications or Achievements.
  extras: [
    { title: "Education", items: [
      { title: "B.Tech in Computer Science Engineering", model: "cap", text: "M. S. Ramaiah University of Applied Sciences, Bangalore. 2018 to 2022. GPA 8.0 / 10" } ] },
    { title: "Beyond code", items: [
      { title: "Languages", model: "talk", text: "English and Hindi" },
      { title: "Interests", model: "globe", text: "Travel, music and learning new technologies" } ] },
  ],

  contact: { heading: "Let's build something.", email: "kranand0111@gmail.com", github: "https://github.com/KrAnand7" },
};
