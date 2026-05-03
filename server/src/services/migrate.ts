import bcrypt from 'bcrypt';
import { query } from './db';

export const runMigrations = async () => {
  console.log('🔄 Checking database migrations...');
  
  try {
    // 1. Create Extensions & Tables
    await query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);

    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name VARCHAR(255),
        country VARCHAR(100) DEFAULT 'US',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS topics (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(100) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        icon VARCHAR(50),
        order_index INT,
        country_code VARCHAR(10) DEFAULT 'ALL'
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS modules (
        id SERIAL PRIMARY KEY,
        topic_id INT REFERENCES topics(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        type VARCHAR(50) CHECK (type IN ('lesson','quiz')),
        order_index INT,
        estimated_minutes INT DEFAULT 5
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS quiz_questions (
        id SERIAL PRIMARY KEY,
        module_id INT REFERENCES modules(id) ON DELETE CASCADE,
        question TEXT NOT NULL,
        options JSONB NOT NULL,
        correct_index INT NOT NULL,
        explanation TEXT
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS user_progress (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        module_id INT REFERENCES modules(id) ON DELETE CASCADE,
        completed BOOLEAN DEFAULT FALSE,
        score INT,
        completed_at TIMESTAMP,
        UNIQUE(user_id, module_id)
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS chat_sessions (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        messages JSONB NOT NULL DEFAULT '[]',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS timeline_events (
        id SERIAL PRIMARY KEY,
        country_code VARCHAR(10),
        title VARCHAR(255),
        description TEXT,
        phase VARCHAR(100),
        typical_days_before_election INT,
        icon VARCHAR(50),
        color VARCHAR(20)
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS badges (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        badge_key VARCHAR(100),
        awarded_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, badge_key)
      );
    `);

    console.log('✅ Tables created or verified.');

    // 2. Seed Demo User
    console.log('👤 Seeding demo user...');
    const demoEmail = 'demo@voteiq.com';
    const demoName = 'Demo User';
    const demoPassword = 'password123';
    
    const userCheck = await query('SELECT id FROM users WHERE email = $1', [demoEmail]);
    if (userCheck.rows.length === 0) {
      const salt = await bcrypt.genSalt(12);
      const hash = await bcrypt.hash(demoPassword, salt);
      await query(
        'INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3)',
        [demoEmail, hash, demoName]
      );
      console.log('✅ Demo user created.');
    }

    // 3. Check if Seed Data Exists
    const res = await query('SELECT COUNT(*) FROM topics');
    if (parseInt(res.rows[0].count) > 0) {
      console.log('✅ Database already seeded.');
      return;
    }

    console.log('🌱 Seeding database with initial data...');

    // 3. Seed Topics
    const topics = [
      { slug: 'voter-registration', title: 'Voter Registration', description: 'Learn how to register, deadlines, eligibility', icon: 'ClipboardList', order_index: 1 },
      { slug: 'how-elections-work', title: 'How Elections Work', description: 'Understand the full voting process step by step', icon: 'Vote', order_index: 2 },
      { slug: 'types-of-elections', title: 'Types of Elections', description: "Primary, general, runoff, special — what's the difference", icon: 'BarChart2', order_index: 3 },
      { slug: 'counting-certification', title: 'Counting & Certification', description: 'How your vote is counted, verified, and certified', icon: 'CheckSquare', order_index: 4 },
      { slug: 'electoral-systems', title: 'Electoral Systems', description: 'First-past-the-post, proportional, ranked choice explained', icon: 'Globe', order_index: 5 },
      { slug: 'voter-rights', title: 'Voter Rights & ID', description: 'Know your rights at the polling place and beyond', icon: 'Shield', order_index: 6 }
    ];

    for (const t of topics) {
      await query(
        'INSERT INTO topics (slug, title, description, icon, order_index) VALUES ($1, $2, $3, $4, $5)',
        [t.slug, t.title, t.description, t.icon, t.order_index]
      );
    }

    // Modules Content
    const moduleContent = {
      'voter-registration': [
        {
          title: 'Who is Eligible to Vote?',
          type: 'lesson',
          content: '<h2>The Basics of Eligibility</h2><p>Voting is a fundamental right, but there are specific eligibility requirements that must be met. In the United States, for federal elections, you must be a U.S. citizen, meet your state’s residency requirements, and be at least 18 years old on Election Day.</p><p>It is important to note that some states allow 17-year-olds to vote in primary elections if they will be 18 by the general election. Additionally, rules regarding individuals with felony convictions vary significantly by state. Some states permanently disenfranchise felons, while others automatically restore rights upon completion of a sentence, and two states (Maine and Vermont) allow voting from prison.</p>'
        },
        {
          title: 'How to Register',
          type: 'lesson',
          content: '<h2>Steps to Register</h2><p>Registering to vote has become easier than ever. The majority of states offer online voter registration. You can typically register through your state’s election office website, the Department of Motor Vehicles (DMV), or by mailing a paper form. The National Voter Registration Act also ensures that you can register to vote when applying for or renewing a driver’s license.</p><p>Deadlines are critical. Some states require registration up to 30 days before an election, while over 20 states and Washington D.C. offer Same-Day Voter Registration, allowing you to register and vote on the very same day.</p>'
        },
        {
          title: 'Quiz: Voter Registration',
          type: 'quiz',
          content: 'Test your knowledge on Voter Registration.'
        }
      ],
      'how-elections-work': [
        {
          title: 'The Voting Process',
          type: 'lesson',
          content: '<h2>Step-by-Step at the Polls</h2><p>The voting process begins long before Election Day. Voters must decide how they will cast their ballot: in person on Election Day, via early voting, or through a mail-in/absentee ballot. If voting in person, you must go to your assigned polling place.</p><p>Upon arriving, poll workers will verify your registration and identity (depending on state ID laws). You will then receive your ballot. Voting machines vary; some use optical scan paper ballots where you fill in a bubble, while others use Direct Recording Electronic (DRE) systems with touch screens.</p>'
        },
        {
          title: 'Mail-in and Early Voting',
          type: 'lesson',
          content: '<h2>Alternative Voting Methods</h2><p>To increase voter turnout and accessibility, many regions offer early voting and mail-in voting. Early voting allows voters to cast their ballots in person at designated locations days or even weeks before Election Day.</p><p>Mail-in (or absentee) voting allows you to receive a ballot at your home, fill it out, and return it via mail or a secure drop box. Several states conduct elections entirely by mail. It is crucial to follow the instructions precisely, including signing the envelope, as signature verification is a common security measure used to authenticate mail-in ballots.</p>'
        },
        {
          title: 'Quiz: How Elections Work',
          type: 'quiz',
          content: 'Test your knowledge on How Elections Work.'
        }
      ],
      'types-of-elections': [
        {
          title: 'Primary vs. General Elections',
          type: 'lesson',
          content: '<h2>Narrowing the Field</h2><p>Elections generally occur in two phases: the primary and the general election. A primary election is used by political parties to select their nominee for a specific office. There are different types of primaries: closed (only registered party members can vote), open (any registered voter can vote, but only in one party’s primary), and jungle/top-two primaries (all candidates are on one ballot, and the top two advance regardless of party).</p><p>The general election is the final election where the winners of the primary elections face off against each other, along with any independent or third-party candidates, to determine who will actually hold the office.</p>'
        },
        {
          title: 'Special and Runoff Elections',
          type: 'lesson',
          content: '<h2>When Regular Elections Aren\'t Enough</h2><p>A special election is held to fill a political office that has become vacant between regularly scheduled elections. This usually occurs due to the death, resignation, or removal of the incumbent.</p><p>A runoff election is a secondary election held in some electoral systems if no candidate receives a required majority (typically 50% plus one vote) in the initial round of voting. The runoff usually features the top two vote-getters from the first round, ensuring that the ultimate winner has majority support.</p>'
        },
        {
          title: 'Quiz: Types of Elections',
          type: 'quiz',
          content: 'Test your knowledge on Types of Elections.'
        }
      ],
      'counting-certification': [
        {
          title: 'How Votes Are Counted',
          type: 'lesson',
          content: '<h2>The Tabulation Process</h2><p>Once polls close, the intricate process of vote counting (tabulation) begins. For paper ballots, optical scanners are typically used to quickly tally the votes. Mail-in ballots often take longer to count because they require signature verification and must be carefully extracted from their secrecy envelopes before being scanned.</p><p>Election officials use strict chain-of-custody protocols to ensure that ballot boxes are secure and tampering is prevented. Preliminary, unofficial results are reported to the public and media on election night, but the counting of all valid ballots, including provisional and late-arriving mail ballots, continues for days or weeks.</p>'
        },
        {
          title: 'The Certification Process',
          type: 'lesson',
          content: '<h2>Making it Official</h2><p>The results announced on Election Night are always unofficial. The process of making them official is called certification. During the canvass period, local election officials verify that the number of ballots cast matches the number of voters who signed in. They also adjudicate provisional ballots and resolve discrepancies.</p><p>Once local boards are satisfied, the results are certified and sent to the state level. A state canvassing board or the Secretary of State then aggregates the local totals and officially certifies the statewide results. In U.S. presidential elections, this certification dictates the assignment of Electoral College votes.</p>'
        },
        {
          title: 'Quiz: Counting & Certification',
          type: 'quiz',
          content: 'Test your knowledge on Counting & Certification.'
        }
      ],
      'electoral-systems': [
        {
          title: 'First-Past-The-Post (FPTP)',
          type: 'lesson',
          content: '<h2>Winner Takes All</h2><p>First-Past-The-Post (FPTP), also known as plurality voting, is the most common system in the United States and the UK. In this system, the candidate who receives the most votes in a specific geographic district wins the election, even if they do not receive an absolute majority (over 50%).</p><p>While FPTP is simple and often leads to clear, stable majorities, it is criticized for the "spoiler effect" (where a third-party candidate splits the vote) and for frequently resulting in a two-party system, as voters may feel that a vote for a smaller party is wasted.</p>'
        },
        {
          title: 'Proportional & Ranked Choice',
          type: 'lesson',
          content: '<h2>Alternative Systems</h2><p>Proportional Representation (PR) is used in many democracies worldwide. Instead of electing one person per district, PR systems elect multiple representatives based on the percentage of votes a party receives. If a party gets 30% of the vote, they get roughly 30% of the seats.</p><p>Ranked Choice Voting (RCV) allows voters to rank candidates in order of preference (1st, 2nd, 3rd). If no candidate wins a majority of first-preference votes, the candidate with the fewest votes is eliminated. The votes for the eliminated candidate are then redistributed to those voters\' second choices. This process continues until one candidate achieves a majority.</p>'
        },
        {
          title: 'Quiz: Electoral Systems',
          type: 'quiz',
          content: 'Test your knowledge on Electoral Systems.'
        }
      ],
      'voter-rights': [
        {
          title: 'Voter ID Laws',
          type: 'lesson',
          content: '<h2>Identification Requirements</h2><p>Voter Identification laws require a person to show some form of identification in order to vote. These laws vary wildly across different jurisdictions. Some states require government-issued photo ID (like a driver\'s license or passport). Others accept non-photo IDs (like a utility bill or bank statement).</p><p>Proponents argue that ID laws prevent voter fraud, while opponents argue they disproportionately disenfranchise minority, elderly, and low-income voters who may find it difficult or costly to obtain the required identification. Always check your local requirements well before Election Day.</p>'
        },
        {
          title: 'Accessibility and Language Rights',
          type: 'lesson',
          content: '<h2>Ensuring Everyone Can Vote</h2><p>Federal laws protect the rights of all citizens to participate in the electoral process. The Voting Rights Act and the Americans with Disabilities Act (ADA) require that polling places be accessible to voters with disabilities. This includes physical access to the building and accessible voting machines.</p><p>Furthermore, under Section 203 of the Voting Rights Act, jurisdictions with significant populations of non-English speaking citizens must provide bilingual voting materials and language assistance at the polls. If you face intimidation or barriers at the polls, you have the right to report it to election protection hotlines.</p>'
        },
        {
          title: 'Quiz: Voter Rights & ID',
          type: 'quiz',
          content: 'Test your knowledge on Voter Rights & ID.'
        }
      ]
    };

    const quizzes = {
      'voter-registration': [
        { q: "What is the minimum age to vote in a US federal election?", options: ["16", "18", "21", "25"], correct: 1, exp: "The 26th Amendment sets the voting age at 18." },
        { q: "Can you register to vote at the DMV?", options: ["No", "Yes, in all states", "Yes, in most states due to the Motor Voter Act", "Only for local elections"], correct: 2, exp: "The National Voter Registration Act (Motor Voter) allows registration at the DMV." },
        { q: "What is Same-Day Registration?", options: ["Registering online only", "Registering and voting on Election Day", "Registering a year in advance", "Voting twice"], correct: 1, exp: "Same-Day Registration allows eligible citizens to register and cast a ballot on the same day." },
        { q: "Do felony convictions permanently prevent you from voting in the US?", options: ["Yes, everywhere", "No, never", "It depends on the state", "Only for federal elections"], correct: 2, exp: "Voting rights for convicted felons vary significantly by state." },
        { q: "Which of these is NOT a standard requirement for US federal voting?", options: ["US Citizenship", "Meeting state residency", "Being 18 years old", "Passing a civics test"], correct: 3, exp: "Civics or literacy tests are illegal under the Voting Rights Act." }
      ],
      'how-elections-work': [
        { q: "What is an absentee ballot?", options: ["A ballot cast by someone who is absent from the country", "A mail-in ballot requested by a voter unable or unwilling to vote in person", "A blank ballot", "A ballot cast for a deceased candidate"], correct: 1, exp: "Absentee voting allows you to vote by mail instead of going to a polling place." },
        { q: "What does DRE stand for in voting?", options: ["Direct Recording Electronic", "Digital Registration Entity", "Dual Runoff Election", "Direct Representative Election"], correct: 0, exp: "DRE refers to electronic touch-screen voting machines." },
        { q: "What is early voting?", options: ["Voting before you turn 18", "Voting in person at designated locations before Election Day", "Voting by mail only", "Registering early"], correct: 1, exp: "Early voting lets voters cast their ballot in person before the official Election Day." },
        { q: "What is a common security measure for mail-in ballots?", options: ["Notarization", "Fingerprinting", "Signature verification", "Photo submission"], correct: 2, exp: "Election workers compare the signature on the ballot envelope to the one on file." },
        { q: "Who manages polling places on Election Day?", options: ["The military", "Federal judges", "Local poll workers and election officials", "State governors"], correct: 2, exp: "Local citizens trained as poll workers manage the day-to-day operations at polling places." }
      ],
      'types-of-elections': [
        { q: "What is the purpose of a primary election?", options: ["To elect the President", "For parties to select their nominees", "To pass local laws", "To recall an official"], correct: 1, exp: "Primaries narrow down the field of candidates within a political party." },
        { q: "What is an open primary?", options: ["Voting is open for a month", "Any registered voter can vote in any party's primary", "Only independents can vote", "Voting is held outdoors"], correct: 1, exp: "In an open primary, you don't have to be a registered party member to vote in that party's primary." },
        { q: "When is a special election held?", options: ["Every 4 years", "On leap years", "To fill a sudden vacancy", "When the weather is good"], correct: 2, exp: "Special elections occur between regular elections to fill vacant seats." },
        { q: "What triggers a runoff election?", options: ["A tie vote", "No candidate reaching the required majority percentage", "Voter fraud", "Incumbent resignation"], correct: 1, exp: "If a system requires a 50% majority and no one gets it, the top candidates go to a runoff." },
        { q: "In a general election, who are the candidates?", options: ["Only Republicans", "Only Democrats", "The winners of the primaries and any independents", "Randomly selected citizens"], correct: 2, exp: "General elections feature the final candidates from all parties competing for the office." }
      ],
      'counting-certification': [
        { q: "What is tabulation?", options: ["Registering to vote", "The process of counting votes", "Certifying the election", "Campaigning"], correct: 1, exp: "Tabulation is the official term for counting the ballots." },
        { q: "Are the results announced on Election Night official?", options: ["Yes", "No, they are preliminary and unofficial", "Only in presidential elections", "Only for paper ballots"], correct: 1, exp: "Election night results are always unofficial until the certification process is complete." },
        { q: "What is a provisional ballot?", options: ["A ballot cast when a voter's eligibility is in question, to be verified later", "A practice ballot", "A mail-in ballot", "A ballot for military members"], correct: 0, exp: "Provisional ballots ensure voters aren't turned away if their registration isn't immediately verifiable." },
        { q: "What is the canvass period?", options: ["When politicians ask for votes", "The period where election officials verify and reconcile vote totals", "Early voting period", "The time to register"], correct: 1, exp: "The canvass is the official review of election returns to ensure accuracy." },
        { q: "Who typically certifies statewide election results in the US?", options: ["The President", "The Supreme Court", "The State Canvassing Board or Secretary of State", "Local Mayors"], correct: 2, exp: "State-level officials are responsible for the final certification of state elections." }
      ],
      'electoral-systems': [
        { q: "What does FPTP stand for?", options: ["Fair Past The Poll", "First-Past-The-Post", "Federal Process To Poll", "Final Percentage Total Points"], correct: 1, exp: "FPTP is the plurality voting system where the candidate with the most votes wins." },
        { q: "In Proportional Representation, if a party wins 40% of the vote, roughly what percentage of seats do they get?", options: ["100%", "50%", "40%", "0%"], correct: 2, exp: "PR systems aim to match the percentage of seats to the percentage of the popular vote." },
        { q: "How does Ranked Choice Voting work?", options: ["You vote for one person only", "You rank candidates in order of preference", "You vote for parties, not people", "The person with the most money wins"], correct: 1, exp: "RCV allows voters to choose their 1st, 2nd, and 3rd choices." },
        { q: "What is the 'spoiler effect' in FPTP?", options: ["When ballots get damaged", "When a third-party candidate draws votes away from a similar major candidate", "When the media calls the election too early", "When someone votes twice"], correct: 1, exp: "The spoiler effect can cause the election of a candidate less preferred by the majority." },
        { q: "Which system is most likely to result in a multi-party system?", options: ["First-Past-The-Post", "Proportional Representation", "Electoral College", "Absolute Monarchy"], correct: 1, exp: "PR allows smaller parties to gain seats proportional to their support, encouraging multiple parties." }
      ],
      'voter-rights': [
        { q: "Does every US state require a photo ID to vote?", options: ["Yes", "No, laws vary by state", "Only for Presidential elections", "Only for mail-in voting"], correct: 1, exp: "Voter ID laws are decided at the state level and vary widely." },
        { q: "What does the ADA require of polling places?", options: ["Free food", "Accessible physical locations and voting machines for people with disabilities", "Armed guards", "Bilingual poll workers only"], correct: 1, exp: "The Americans with Disabilities Act mandates accessibility at polling places." },
        { q: "Can jurisdictions be required to provide bilingual voting materials?", options: ["No, English is the official language", "Yes, under Section 203 of the Voting Rights Act based on population data", "Only in border states", "Only if the governor allows it"], correct: 1, exp: "Federal law requires language assistance in areas with significant language minority populations." },
        { q: "What should you do if you experience voter intimidation?", options: ["Leave immediately", "Fight back", "Report it to a poll worker or election protection hotline", "Post on social media only"], correct: 2, exp: "Intimidation is a federal crime and should be reported to authorities immediately." },
        { q: "Can poll workers ask you to remove campaign apparel inside the polling place?", options: ["No, it violates free speech", "Yes, most states have laws against 'electioneering' near or inside polling places", "Only if it is offensive", "Only if it is for a third party"], correct: 1, exp: "Many states prohibit wearing campaign gear inside polling places to prevent electioneering." }
      ]
    };

    // Insert Modules & Quizzes
    for (const [slug, mods] of Object.entries(moduleContent)) {
      const topicRes = await query('SELECT id FROM topics WHERE slug = $1', [slug]);
      const topicId = topicRes.rows[0].id;

      for (let i = 0; i < mods.length; i++) {
        const mod = mods[i];
        const modRes = await query(
          'INSERT INTO modules (topic_id, title, content, type, order_index) VALUES ($1, $2, $3, $4, $5) RETURNING id',
          [topicId, mod.title, mod.content, mod.type, i + 1]
        );
        const modId = modRes.rows[0].id;

        if (mod.type === 'quiz') {
          const topicQuizzes = quizzes[slug as keyof typeof quizzes];
          for (const q of topicQuizzes) {
            await query(
              'INSERT INTO quiz_questions (module_id, question, options, correct_index, explanation) VALUES ($1, $2, $3, $4, $5)',
              [modId, q.q, JSON.stringify(q.options), q.correct, q.exp]
            );
          }
        }
      }
    }

    // 4. Seed Timeline Events
    console.log('📅 Seeding timeline events...');
    const timelineEvents = [
      // US Timeline
      { cc: 'US', title: 'Start of Primaries', desc: 'State-level primary elections and caucuses begin to select party nominees.', phase: 'campaign', days: 240, icon: 'Flag', color: 'purple' },
      { cc: 'US', title: 'Party Conventions', desc: 'Parties officially nominate their Presidential candidates.', phase: 'campaign', days: 90, icon: 'Users', color: 'purple' },
      { cc: 'US', title: 'Voter Registration Deadlines', desc: 'Many states cut off registration 30 days before the election.', phase: 'registration', days: 30, icon: 'ClipboardList', color: 'blue' },
      { cc: 'US', title: 'Early Voting Begins', desc: 'Many states open early polling locations.', phase: 'early_voting', days: 20, icon: 'Clock', color: 'green' },
      { cc: 'US', title: 'Election Day', desc: 'The first Tuesday after the first Monday in November. Final day to vote.', phase: 'election_day', days: 0, icon: 'Vote', color: 'red' },
      { cc: 'US', title: 'State Certification', desc: 'States officially certify their vote counts.', phase: 'certification', days: -30, icon: 'CheckSquare', color: 'yellow' },
      { cc: 'US', title: 'Electoral College Meets', desc: 'Electors cast their official votes for President.', phase: 'certification', days: -40, icon: 'Landmark', color: 'yellow' },
      { cc: 'US', title: 'Congress Counts Electoral Votes', desc: 'Joint session of Congress counts and certifies the Electoral College votes.', phase: 'certification', days: -63, icon: 'FileText', color: 'yellow' },
      { cc: 'US', title: 'Inauguration Day', desc: 'The President is sworn into office on Jan 20th.', phase: 'inauguration', days: -77, icon: 'Star', color: 'indigo' },

      // India Timeline
      { cc: 'IN', title: 'Announcement of Schedule', desc: 'Election Commission of India (ECI) announces the polling dates.', phase: 'campaign', days: 60, icon: 'Megaphone', color: 'purple' },
      { cc: 'IN', title: 'Filing Nominations', desc: 'Candidates submit their nomination papers to the Returning Officer.', phase: 'campaign', days: 45, icon: 'FileText', color: 'purple' },
      { cc: 'IN', title: 'Scrutiny of Nominations', desc: 'ECI scrutinizes papers for validity.', phase: 'campaign', days: 40, icon: 'Search', color: 'blue' },
      { cc: 'IN', title: 'Campaign Ends', desc: 'Public campaigning must stop 48 hours before polling begins.', phase: 'campaign', days: 2, icon: 'MicOff', color: 'purple' },
      { cc: 'IN', title: 'Polling Phase(s)', desc: 'Voting takes place. Often held in multiple phases across weeks.', phase: 'election_day', days: 0, icon: 'Vote', color: 'red' },
      { cc: 'IN', title: 'Counting of Votes', desc: 'EVMs are opened and votes are counted under heavy security.', phase: 'counting', days: -5, icon: 'BarChart2', color: 'orange' },
      { cc: 'IN', title: 'Declaration of Results', desc: 'ECI officially declares the winners.', phase: 'certification', days: -6, icon: 'CheckSquare', color: 'yellow' },
      { cc: 'IN', title: 'Government Formation', desc: 'The party with a majority stakes claim to form the government.', phase: 'inauguration', days: -15, icon: 'Landmark', color: 'indigo' },

      // UK Timeline
      { cc: 'UK', title: 'Parliament Dissolved', desc: 'The King dissolves Parliament, triggering a general election.', phase: 'campaign', days: 25, icon: 'Landmark', color: 'purple' },
      { cc: 'UK', title: 'Deadline for Nominations', desc: 'Candidates must submit their papers.', phase: 'campaign', days: 19, icon: 'FileText', color: 'purple' },
      { cc: 'UK', title: 'Voter Registration Deadline', desc: 'Last day to register to vote (usually 12 working days before).', phase: 'registration', days: 12, icon: 'ClipboardList', color: 'blue' },
      { cc: 'UK', title: 'Postal Vote Deadline', desc: 'Last day to apply for a postal vote.', phase: 'early_voting', days: 11, icon: 'Mail', color: 'green' },
      { cc: 'UK', title: 'Polling Day', desc: 'Voting takes place from 7am to 10pm.', phase: 'election_day', days: 0, icon: 'Vote', color: 'red' },
      { cc: 'UK', title: 'Counting & Declarations', desc: 'Counting begins immediately after polls close. Results declared overnight.', phase: 'counting', days: -1, icon: 'BarChart2', color: 'orange' },
      { cc: 'UK', title: 'New Government Forms', desc: 'The King invites the leader of the majority party to become Prime Minister.', phase: 'inauguration', days: -2, icon: 'Crown', color: 'indigo' },
      { cc: 'UK', title: 'State Opening of Parliament', desc: 'The new Parliament officially begins its session.', phase: 'inauguration', days: -10, icon: 'BookOpen', color: 'indigo' }
    ];

    for (const ev of timelineEvents) {
      await query(
        'INSERT INTO timeline_events (country_code, title, description, phase, typical_days_before_election, icon, color) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [ev.cc, ev.title, ev.desc, ev.phase, ev.days, ev.icon, ev.color]
      );
    }

    console.log('✅ Seeding complete!');

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};
