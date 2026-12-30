/* Loaded in the head of every page: the course order, site bar, saved progress, quiz, phone table labels, keyboard focus.
   To add a lesson, put it in TOPICS below. Numbers, Back and Next links and the home page follow from the order here. */
window.COURSE=(()=>{
const PARTS=[
 ["foundations","Foundations","What a computer is, and how to think a problem through."],
 ["physical","The physical computer","What the machine is made of, from switches up."],
 ["system","System software","The software that runs everything else."],
 ["thinking","Programming and algorithms","How to tell a computer what to do."],
 ["connected","Connected computing","What happens when computers talk to each other."],
 ["data","Data systems","Where data is kept, and how it turns into answers."],
 ["building","Building software","How real apps are made and kept running."],
 ["trust","Trust and security","How systems and people stay safe."],
 ["smart","Intelligent computing","How computers learn from examples."],
 ["advanced","Advanced computer science","The big questions, and what computers can never do."],
 ["world","Technology in the real world","How it all gets used, and what it means for people."],
 ["projects","Hands-on projects","Put several lessons together and build something that works."],
 ["optional","Optional: going deeper","Practical extras first, then math and theory for the curious. Skip any of it freely: no other lesson needs it."]];
/* file, title, one-line summary, what you do there, part */
const TOPICS=[
 ["01-what-is-a-computer.html","What a computer is","The big picture: input, processing, memory, output.","Sort everyday things into input, processing, memory and output.","foundations"],
 ["one-tap.html","One tap, all the way down","The whole course in one journey: from your finger to electricity, and back.","Zoom in through nine layers, then take one away and see what breaks.","foundations"],
 ["computational-thinking.html","Computational thinking","How to turn a messy problem into steps that a computer could follow.","Plan a party in pieces, guide a robot, trace a flowchart.","foundations"],
 ["binary-and-logic.html","Binary and logic","How computers count with 0 and 1, and how true-or-false rules become wiring and code.","Light bulbs to make numbers, and see one rule as a circuit, a gate and an if.","foundations"],
 ["maths-you-use.html","Math you actually use","Clock math, doubling, groups and one-way sums, all in pictures.","Turn a clock, sort friends into groups, and share a secret in public.","foundations"],
 ["counting-and-chance.html","Counting and chance","How to count choices without listing them, and put a number on luck.","Flip coins, meet the birthday surprise, and see what a positive test really means.","foundations"],
 ["bell-curve.html","Random numbers and the bell curve","How luck adds up to a shape that you can count on.","Roll dice 500 times, buy 1,000 raffle tickets, and watch a bell appear.","foundations"],
 ["proof.html","Proof and discrete math","How to be certain that something is always true, not just usually.","Break a pattern, solve the four-card puzzle, and sieve out the primes.","foundations"],
 ["linear-algebra.html","Linear algebra","Vectors and matrices: the math behind 3D games, recommendations and AI.","Drag arrows, compare film tastes, and turn a house with four numbers.","foundations"],
 ["graph-theory.html","Graph theory","The math of connections: roads, friends, web links and networks.","Try to cross seven bridges, wire up villages cheaply, and fit exams into three days.","foundations"],
 ["electricity.html","Electricity and switches","How electricity carries a 0 or a 1, and how a transistor works.","Save an LED from burning out, and add noise until the bits fail.","physical"],
 ["electronics.html","Electronics in the real world","How a small computer senses things and controls lights, locks and motors.","Connect a lock safely, turn heat into a number, and tune a thermostat.","physical"],
 ["gates-to-cpu.html","Gates to CPU","How logic gates stack up into a working computer.","Build an adder and step a tiny CPU through a program.","physical"],
 ["inside-the-box.html","Inside the box","What's on a motherboard, and how the parts talk.","Explore a board, race a film down different roads, and cool a hot chip.","physical"],
 ["processors.html","Kinds of processor","CPU, GPU, TPU and NPU, Arm and x86, and who is good at what.","Give out jobs, add cores, and watch a chip guess.","physical"],
 ["assembly.html","Assembly language and floating point","The language closest to the machine, and how it stores decimals.","Run tiny programs line by line, and flip the bits of a number.","physical"],
 ["05-media.html","Pixels, sound and compression","How text, pictures and sound become numbers, and how files shrink.","See emoji as bytes, paint pixels, sample a sound wave, squeeze files.","physical"],
 ["06-operating-systems.html","Operating systems","How Windows, macOS, Android and Linux run everything else.","Juggle apps on a CPU, manage memory and files, try the command line.","system"],
 ["terminal.html","The terminal, scripts, SSH and cron","Control a computer by typing, even one that's far away, and set jobs on a timer.","Practice in a safe terminal, run a script, and build a cron schedule.","system"],
 ["linux.html","Linux fundamentals","The system behind most servers: folders, rights, packages and services.","Set file permissions, keep a service alive, and find out why a server is down.","system"],
 ["looking-after.html","Looking after your computer","Spec sheets, backups and a calm way to fix things.","Solve mystery faults, read a spec sheet, test a backup plan against a fire.","system"],
 ["program-memory.html","How programs use memory","Where values live while a program runs, and who tidies up.","Follow shared lists, stack up function calls, and read past the end of a box.","system"],
 ["threads-and-locks.html","Threads and locks","What happens when a computer does several things at once, and how it goes wrong.","Make a bank account lose money, fix it with a lock, and get two robots stuck.","system"],
 ["07-algorithms.html","Algorithms","Step-by-step recipes for sorting and searching, and why speed matters.","Race five sorting methods, play guess-my-number, fill hash drawers.","thinking"],
 ["08-programming.html","Programming basics","Variables, decisions, loops and functions, with Python you can run.","Watch variables change line by line, and run Python in a playground.","thinking"],
 ["programming-practice.html","Programming practice","Write your own programs, from one line to a small project, and fix broken ones.","Solve 12 checked exercises, repair 6 broken programs, build a quiz game.","thinking"],
 ["debugging.html","Debugging and error messages","A calm routine for finding out why code went wrong.","Read a crash report, step through a bug, and cut a problem in half.","thinking"],
 ["coding-setup.html","Setting up to code","VS Code, the terminal, folders and packages: running code on your own computer.","Practice the terminal safely, read error messages, build a project folder.","thinking"],
 ["10-programming-2.html","Programming, part 2","Objects, errors, files, scope and randomness.","Make pet objects, roll 10,000 dice, catch errors, save a pretend file.","thinking"],
 ["ways-to-program.html","Ways to program","Step by step, with objects or with functions, and how to choose a language.","Write one order in three styles, and catch a bug early.","thinking"],
 ["libraries.html","Libraries, frameworks and packages","How to use other people's code, and stay safe.","Read version numbers, settle a quarrel between packages, and judge a license.","thinking"],
 ["09-data-structures.html","Data structures","Lists, stacks, queues, trees and maps: ways to organize data.","Push and pop a stack, run a queue, grow a tree, explore a friend graph.","thinking"],
 ["data-structures-2.html","Advanced data structures","Heaps, tries, balanced trees and a filter that says maybe.","Run a hospital queue, finish words, and fool a Bloom filter.","thinking"],
 ["problem-patterns.html","Problem-solving patterns","Seven ideas that crack a great many problems.","Find a heavy coin, explore a maze two ways, and place six queens.","thinking"],
 ["regex.html","Finding text with patterns","Regular expressions: describe a pattern, and find every match.","Light up matches as you type, and solve six challenges.","thinking"],
 ["12-networks.html","Networks and the internet","How a message gets from your phone to a server and back.","Follow a web request hop by hop, split messages into packets, decode a URL.","connected"],
 ["networks-in-depth.html","Networks in depth","What happens between your computer and a website, one layer at a time.","Split a network, teach a switch, lose a packet, and choose a route.","connected"],
 ["wireless.html","Wireless, fiber and satellites","How data flies through walls, glass and space.","Find a free Wi-Fi channel, trap light in glass, and race to a satellite.","connected"],
 ["vpn-and-proxies.html","Private networks and proxies","VPNs, proxies and gateways, without the advertising.","See who can watch your traffic, and send visitors through a front door.","connected"],
 ["13-web.html","How a web page is built","HTML, CSS and JavaScript: what your browser does with a page.","Edit HTML and CSS live, watch the DOM tree, test color contrast.","connected"],
 ["11-json.html","JSON and data formats","How programs write data down so other programs can read it.","Validate JSON live, fix broken snippets, compare JSON, CSV, XML and YAML.","connected"],
 ["apps-talk.html","How apps talk to each other","APIs, webhooks, queues and Kafka: how programs pass messages.","Switch services off mid-order, replay a Kafka log, retry a payment safely.","connected"],
 ["email-live.html","Email, messaging and live apps","How a message reaches someone, how to seal it with PGP, and how chats update.","Follow an email, catch a fake sender, and pick the right PGP keys.","connected"],
 ["search-engines.html","How search engines work","How pages are found, noted down and put in order.","Send out a crawler, search a tiny index, and let links vote.","connected"],
 ["14-databases.html","Databases","Where apps keep their data, and how they ask for it with SQL.","Build SQL queries, join tables, and crash a bank transfer safely.","data"],
 ["database-design.html","Database design","How to split data into tables so that each fact lives in one place.","Break a big table, repair it in three steps, and test the rules.","data"],
 ["advanced-sql.html","Advanced SQL","Subqueries, WITH, window functions and every kind of join.","Rank people, compare joins, and climb a company tree.","data"],
 ["databases-at-scale.html","Databases at scale","What happens with thousands of users, a power outage, or too much data for one machine.","Pull the plug on a bank transfer, read from a late copy, and split the data.","data"],
 ["kinds-of-database.html","Kinds of database","Documents, memory stores, graphs, time series and vectors.","Walk through friends of friends, and search by meaning.","data"],
 ["18-data-analysis.html","Data analysis","Turning raw data into answers: cleaning, summarizing, charts and honest conclusions.","Clean a messy table, group sales into charts, spot misleading graphs, test correlation.","data"],
 ["statistics.html","Statistics for computing","How to tell a real pattern from plain luck.","Compare two buses, run pretend polls, and shuffle an A/B test.","data"],
 ["data-engineering.html","Data engineering and big data","How raw data becomes a chart you can trust, even when there's far too much of it.","Clean messy orders, break a nightly pipeline, and count words on three computers.","data"],
 ["17-software-dev.html","Building software","How teams plan, write, test and ship apps, with Git.","Use a Git simulator, run unit tests, push code through a CI/CD pipeline.","building"],
 ["coding-with-ai.html","Coding with an AI assistant","How to write programs with an AI helper, and stay in charge.","Complete a request, catch a bug the AI missed, and decide what to accept.","building"],
 ["designing-for-people.html","Designing for people","How to make things that people can actually use, whoever they are.","Repair a bad form, time your taps, and see a chart through other eyes.","building"],
 ["backend.html","Backend development","The part of an app you never see: receiving requests, checking them and answering.","Send requests to a working API, break its checks, log in, read a server log.","building"],
 ["mobile-apps.html","Mobile apps","How phone apps are built, kept apart, checked and updated.","Choose how to build one, decide its permissions, and roll out an update safely.","building"],
 ["15-cloud.html","Cloud computing","Renting other people's computers: servers, storage and services.","Compare IaaS, PaaS and SaaS, autoscale servers, see a CDN cut delay.","building"],
 ["containers.html","Virtual machines and containers","How one computer holds many, and how programs travel in boxes.","Pack apps on a server, build an image, and pull the plug on a machine.","building"],
 ["distributed-systems.html","Distributed systems","How many computers act as one, even when some of them fail.","Cut a network in two, hold a vote among servers, and stop a double payment.","building"],
 ["software-architecture.html","Software architecture","How to arrange a program so that people can still change it in five years.","See a change ripple, try design patterns, and watch technical debt grow.","building"],
 ["system-design.html","System design","How to plan a service that a million people can use.","Estimate traffic, size a cache, share out work and design a link shortener.","building"],
 ["working-in-tech.html","Working in a tech company","Environments, releases, people and routines: what to expect in a first job.","Tour the environments, follow one change to customers, and handle a bad release.","building"],
 ["running-well.html","Running software well","Keeping software quick, healthy and ready for a disaster.","Read a dashboard, find the slow part, and plan for the worst day.","building"],
 ["16-security.html","Security","Passwords, encryption, scams and how to stay safe.","Test password strength, break a Caesar cipher, spot a phishing email.","trust"],
 ["cryptography.html","Cryptography","How two strangers can share a secret while everybody listens.","Agree on a secret number, sign a message, and break a chain of certificates.","trust"],
 ["who-can-do-what.html","Who can do what","Signing in, and what you may do afterwards.","Forge a token, let an app fetch your photos, and find the door nobody checked.","trust"],
 ["secure-code.html","Writing secure code","How small mistakes in programs let attackers in, and how to avoid them.","Check names in Python, hunt for weak lines, and read a neighbor's memory.","trust"],
 ["attacks.html","Attacks and weak spots","How holes are found, named, used and repaired.","Rate a hole, choose what to repair tonight, and let a worm loose.","trust"],
 ["defending.html","Defending an organization","What a company protects, how it notices an attack, and what it does then.","Find a shop's weak spots, sort alarms, and handle the first bad hour.","trust"],
 ["privacy.html","Privacy and data protection","Handling other people's data fairly, and by the rules.","Trim a form, unmask an \"anonymous\" list, and ask a secret question safely.","trust"],
 ["19-ai-ml.html","AI and machine learning","How computers learn from examples, and how chatbots work.","Train a model to tell apples from lemons, tune a neuron, predict the next word.","smart"],
 ["plan-and-play.html","Computers that plan and play","How a program looks ahead, follows rules and weighs up chances.","Send four robots through a room, search a map, and try to beat a perfect player.","smart"],
 ["training-models.html","Training and testing models","How a model learns from its mistakes, and how to tell if it's any good.","Roll downhill, group customers, tune a spam filter, and catch a cheating model.","smart"],
 ["neural-networks.html","Neural networks, vision and language","What many simple sums can do together, from photos to sentences.","Train a real network, slide a filter over your drawing, and fool a word counter.","smart"],
 ["language-models.html","How chatbots work","What happens inside ChatGPT, Claude and other language models.","Pick next words, walk a map of meanings, and clear a picture out of noise.","smart"],
 ["building-with-ai.html","Building with AI","How to turn a model into something useful, tested and safe.","Give a bot a handbook, follow an agent, and stop a hidden instruction.","smart"],
 ["running-ai.html","Running AI","What happens after the training: hardware, speed, cost and care.","See whether a model fits on your computer, and watch one grow old.","smart"],
 ["20-big-ideas.html","Big ideas and history","The people who invented computing, and what computers can never do.","Run a Turing machine, unpick the halting problem, race a rule of thumb.","advanced"],
 ["how-languages-work.html","How programming languages work","How the text you type becomes something a computer can do.","Type a sum and watch it become pieces, a tree and tiny instructions.","advanced"],
 ["machines-and-languages.html","Machines and languages","The simplest machines, and the questions that no machine can answer.","Run a ticket gate, read words letter by letter, and match brackets.","advanced"],
 ["hard-problems.html","Hard problems","Why some problems beat every computer, and what people do instead.","Hunt for the right weights, watch time explode, and test giant primes.","advanced"],
 ["information-theory.html","Information theory","How to measure information, squeeze it and protect it.","Guess letters, squeeze a text, and break a message that heals itself.","advanced"],
 ["graphics.html","Computer graphics","How a flat screen shows a solid, moving world.","Turn a ball of triangles, move a lamp, and bounce rays off mirrors.","advanced"],
 ["games.html","Game development","The loop, the jump, the collision, and playing together online.","Play a small game, then change its rules and break its physics.","advanced"],
 ["signals.html","Signal processing","How computers clean up sound, pictures and measurements.","Build a wave, take it apart, and remove a hum.","advanced"],
 ["simulation.html","Simulation and scientific computing","Trying out the world inside a computer.","Cool a cup of tea, spread a cold, and find pi with raindrops.","advanced"],
 ["supercomputers.html","Supercomputers","How thousands of computers work on one problem.","Cut a weather map into pieces, and see when more helpers don't help.","advanced"],
 ["quantum.html","Quantum computing","What a quantum computer is, and what it isn't.","Build a small quantum circuit, and sort facts from hype.","advanced"],
 ["proving.html","Proving software correct","How to be certain that a program is right.","Find a bug that hides from a million tests, and check every possible state.","advanced"],
 ["tap-pay.html","What happens when you tap Pay","One tap, followed from your finger to the bank and back.","Follow one payment for twelve steps, then break it and compare two apps.","world"],
 ["tech-at-work.html","Technology at work","The systems almost every organization runs on, from sensors to sign-in.","Visit six workplaces, tune a sensor alarm, decide who may see what.","world"],
 ["arduino.html","Arduino and Raspberry Pi","How a small board senses the real world and acts on it.","Program an oven with a thermocouple, then make it safe when a wire breaks.","world"],
 ["robots.html","Robots and drones","How a chip controls motors and servos, and how a drone stays level.","Aim a robot arm, balance a drone in the wind, and program an inspection flight.","world"],
 ["health.html","Computers in health care","What computers do in a hospital and in biology.","Look inside a body with a slider, and put DNA back together.","world"],
 ["money.html","Computers in money","How banks, stock markets and blockchains work.","Keep the books, and try to falsify a blockchain.","world"],
 ["maps.html","Maps and location","How your phone knows where you are, and how digital maps work.","Find yourself with satellites, and shrink Greenland.","world"],
 ["21-society.html","Computers and society","Privacy, bias, copyright, accessibility and the planet.","Follow a day's data trail, pick cookie settings, see bias in a hiring model.","world"],
 ["right-and-wrong.html","Thinking through right and wrong","What to do when an app can do something, but maybe shouldn't.","Look at a choice through five lenses, and catch arguments that trick you.","world"],
 ["project-expenses.html","Project: an expense tracker","A small, complete program that knows where the money went.","Write it in seven checked steps, then plan your own version.","projects"],
 ["project-database.html","Project: a tool library database","Design tables, rules and questions for neighbors who share tools.","Write real SQL in eight checked steps, and hand over a drill safely.","projects"],
 ["project-api.html","Project: build and protect an API","The part of a server that decides who gets what.","Write it in seven checked steps, then attack it yourself.","projects"],
 ["project-search.html","Project: a small search engine","Words, an index and ranking, until your own search box works.","Write it in seven checked steps, then search with your own code.","projects"],
 ["project-model.html","Project: train and test a model","A model that guesses whether an avocado is ripe, and an honest test.","Build it from lists and loops in seven checked steps.","projects"],
 ["project-distributed.html","Project: an app that survives failures","Messages get lost and servers stop, and the app keeps the right count.","Lose messages, copy the data, stop a server, and let it catch up.","projects"],
 ["project-health-data.html","Project: exchange health data safely","Test results from another lab, for invented patients, without mix-ups.","Check, convert, match and protect results in eight checked steps.","projects"],
 ["pick-a-language.html","Choosing a language for a real project","From the needs of a project to a language, and a note that says why.","Cross out what can't work, weigh up the rest, and write down the reasons.","optional"],
 ["decision-trees.html","Decision trees and forests","Models that ask questions, and why many of them do better together.","Cut 80 days in two, grow a tree too deep, and let a forest vote.","optional"],
 ["git-together.html","Working together with Git","Share code, settle clashes, ask for a review and undo mistakes.","Get a push refused, settle a merge conflict, and make Git's own fingerprints.","optional"],
 ["under-load.html","Testing under load and finding the slow part","How many people can it carry, and where does the time go?","Send crowds at five servers, read a flame graph, and catch a lucky measurement.","optional"],
 ["file-systems.html","File systems, recovery and disks","How files are really stored, and how to get them back.","Pull the plug during a save, rescue a photo, and break disks in a RAID.","optional"],
 ["coding-interviews.html","Coding interviews","What they ask, whether it's fair, and how to stay calm.","Repair FizzBuzz, solve twelve classic questions, and design a web crawler.","optional"],
 ["programs-that-reason.html","Programs that reason","How a machine draws conclusions that are certain.","Prove something by contradiction, and write rules in a small Prolog.","optional"],
 ["deciding-with-doubt.html","Deciding when you can't be sure","Choosing well when you don't know everything.","Guess the weather from umbrellas, and let a robot plan on a slippery floor.","optional"],
 ["language-design.html","How a programming language is designed","The choices behind every language, and the people who use it.","Change the rules of a language, and make a small one of your own.","optional"],
 ["chip-security.html","Security built into the chip","What hardware can protect that software can't.","Tamper with a starting computer, and read a PIN from its timing.","optional"],
 ["virtual-reality.html","Virtual and augmented reality","How a headset fools your eyes, and why some people feel sick.","Look with two eyes, and see what a delay of 50 milliseconds does.","optional"],
 ["practice-logic.html","Practice: logic and proof","Rules, opposites, every and some, and proofs, one step at a time.","Solve eight kinds of problem with new numbers each time, then take a test.","optional"],
 ["practice-probability.html","Practice: probability","Counting, chances, false alarms and averages, one step at a time.","Solve seven kinds of problem with new numbers each time, then take a test.","optional"],
 ["practice-statistics.html","Practice: statistics","From a list of numbers to an honest answer, one step at a time.","Solve seven kinds of problem with new numbers each time, then take a test.","optional"],
 ["practice-matrices.html","Practice: vectors and matrices","Arrows, grids and equations, one step at a time.","Solve seven kinds of problem with new numbers each time, then take a test.","optional"],
 ["calculus.html","Calculus","Speed right now, adding up tiny pieces, and rolling downhill.","Shrink a time gap, walk down a valley, and see where computers must be careful.","optional"],
 ["eigenvectors.html","Eigenvectors and SVD","The directions a matrix doesn't turn, and the patterns hidden in a table.","Hunt for the arrows that don't turn, and rebuild a picture from a few layers.","optional"],
 ["analyzing-algorithms.html","Analyzing algorithms","What Big O means exactly, and how to prove that a loop is right.","Find a limit that holds, unfold merge sort, and count the copies of a growing list.","optional"],
 ["more-graph-algorithms.html","More graph algorithms","What comes first, routes that pay you back, and one-way streets.","Sort a pizza recipe, drive an electric car over a hill, and find groups in a town.","optional"],
 ["types-compilers-memory.html","Types, compilers and memory","What happens to your code between writing it and running it.","Work out types, be the compiler, throw out memory pages, and catch two cores disagreeing.","optional"],
 ["careful-machine-learning.html","Careful machine learning","How not to fool yourself with a model that only looks good.","Calm a wild curve, search for settings, and make \"80% sure\" mean 80%.","optional"],
 ["database-theory.html","Database theory","The math that lets a database rearrange your question.","Build a query from three operations, find a key, and pick the cheapest plan.","optional"]
];
/* about how many minutes each lesson takes, made by site-tools/minutes.js */
const MINUTES={"01-what-is-a-computer.html":15,"05-media.html":25,"06-operating-systems.html":90,"07-algorithms.html":45,"08-programming.html":30,"09-data-structures.html":30,"10-programming-2.html":30,"11-json.html":25,"12-networks.html":30,"13-web.html":30,"14-databases.html":35,"15-cloud.html":30,"16-security.html":70,"17-software-dev.html":40,"18-data-analysis.html":40,"19-ai-ml.html":35,"20-big-ideas.html":30,"21-society.html":50,"advanced-sql.html":20,"analyzing-algorithms.html":20,"apps-talk.html":35,"arduino.html":25,"assembly.html":25,"attacks.html":35,"backend.html":30,"bell-curve.html":30,"binary-and-logic.html":30,"building-with-ai.html":25,"calculus.html":25,"careful-machine-learning.html":20,"chip-security.html":30,"coding-interviews.html":120,"coding-setup.html":25,"coding-with-ai.html":30,"computational-thinking.html":20,"containers.html":20,"counting-and-chance.html":25,"cryptography.html":45,"data-engineering.html":25,"data-structures-2.html":25,"database-design.html":25,"database-theory.html":25,"databases-at-scale.html":25,"debugging.html":20,"deciding-with-doubt.html":25,"decision-trees.html":20,"defending.html":35,"designing-for-people.html":55,"distributed-systems.html":35,"eigenvectors.html":20,"electricity.html":25,"electronics.html":20,"email-live.html":25,"file-systems.html":30,"games.html":35,"gates-to-cpu.html":45,"git-together.html":25,"graph-theory.html":25,"graphics.html":45,"hard-problems.html":25,"health.html":25,"how-languages-work.html":30,"information-theory.html":25,"inside-the-box.html":25,"kinds-of-database.html":30,"language-design.html":30,"language-models.html":35,"libraries.html":30,"linear-algebra.html":20,"linux.html":25,"looking-after.html":25,"machines-and-languages.html":25,"maps.html":25,"maths-you-use.html":25,"mobile-apps.html":25,"money.html":25,"more-graph-algorithms.html":15,"networks-in-depth.html":35,"neural-networks.html":25,"one-tap.html":10,"pick-a-language.html":20,"plan-and-play.html":50,"practice-logic.html":35,"practice-matrices.html":30,"practice-probability.html":30,"practice-statistics.html":30,"privacy.html":25,"problem-patterns.html":25,"processors.html":45,"program-memory.html":30,"programming-practice.html":90,"programs-that-reason.html":30,"project-api.html":90,"project-database.html":90,"project-distributed.html":90,"project-expenses.html":90,"project-health-data.html":90,"project-model.html":90,"project-search.html":90,"proof.html":25,"proving.html":30,"quantum.html":30,"regex.html":20,"right-and-wrong.html":35,"robots.html":35,"running-ai.html":25,"running-well.html":35,"search-engines.html":15,"secure-code.html":35,"signals.html":25,"simulation.html":25,"software-architecture.html":30,"statistics.html":25,"supercomputers.html":25,"system-design.html":35,"tap-pay.html":20,"tech-at-work.html":30,"terminal.html":25,"threads-and-locks.html":40,"training-models.html":30,"types-compilers-memory.html":30,"under-load.html":30,"virtual-reality.html":25,"vpn-and-proxies.html":20,"ways-to-program.html":40,"who-can-do-what.html":25,"wireless.html":25,"working-in-tech.html":45};
/* Suggestions on the home page. Nothing depends on them: every lesson can be opened at any time. */
const ROUTES=[
 {key:"start",name:"The basics",why:"Five short lessons with ideas that many other lessons use.",files:["01-what-is-a-computer.html","binary-and-logic.html","computational-thinking.html","08-programming.html","12-networks.html"]},
 {key:"behind",name:"What really happens behind the screen",why:"For anyone who has ever wondered what the machine is doing, and the math that makes it work. Start with one tap on a phone, then build it up again from the bottom.",files:["one-tap.html","binary-and-logic.html","maths-you-use.html","electricity.html","gates-to-cpu.html","how-languages-work.html","06-operating-systems.html","12-networks.html"]},
 {key:"code",name:"Programming",why:"For anyone who wants to write programs. You end with a program of your own.",files:["programming-practice.html","debugging.html","coding-setup.html","10-programming-2.html","09-data-structures.html","07-algorithms.html","17-software-dev.html","project-expenses.html"]},
 {key:"data",name:"Data analysis",why:"For anyone who wants to find answers in numbers and lists.",files:["programming-practice.html","11-json.html","18-data-analysis.html","counting-and-chance.html","statistics.html","14-databases.html","advanced-sql.html","project-database.html"]},
 {key:"safe",name:"Cybersecurity",why:"For anyone who wants to protect computers, data and people.",files:["06-operating-systems.html","terminal.html","networks-in-depth.html","16-security.html","cryptography.html","who-can-do-what.html","attacks.html","secure-code.html","defending.html"]},
 {key:"everyday",name:"General computer literacy",why:"For anyone who wants to understand and use the technology around them. Very little code.",files:["06-operating-systems.html","looking-after.html","13-web.html","search-engines.html","email-live.html","15-cloud.html","16-security.html","privacy.html","19-ai-ml.html","21-society.html"]}];
/* Places to stop and feel finished. Reached when every quiz on the list is passed, plus the project's steps where one is named. */
const MILESTONES=[
 {key:"literacy",name:"Computer literacy",why:"You can explain how computers, apps and networks work, and keep your own devices safe.",files:["01-what-is-a-computer.html","06-operating-systems.html","looking-after.html","12-networks.html","13-web.html","16-security.html"]},
 {key:"coding",name:"Programming foundations",why:"You can write a small program, find its mistakes, and finish it.",files:["computational-thinking.html","08-programming.html","programming-practice.html","debugging.html","10-programming-2.html","project-expenses.html"],project:["expenses",7]},
 {key:"science",name:"Computer science foundations",why:"You can explain the main ideas behind algorithms, computer systems, the math they rest on, and security.",files:["binary-and-logic.html","gates-to-cpu.html","counting-and-chance.html","proof.html","09-data-structures.html","07-algorithms.html","06-operating-systems.html","12-networks.html","14-databases.html","16-security.html","hard-problems.html"]}];
return {PARTS,TOPICS,MINUTES,ROUTES,MILESTONES}})();
{
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return {}}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* a quiz counts as finished at 7 out of 10 or better */
const PASS=.7,passed=q=>q?.best!=null&&q.best/q.bestOf>=PASS;
/* A short code for each quiz as it is now, made by site-tools/prints.js. A saved score only counts while its code still matches.
   The second code is the older kind, kept only for quizzes that haven't changed since, so those scores stay. */
const PRINTS={"01-what-is-a-computer.html":["1805438186"],
 "05-media.html":["-1705214862"],
 "06-operating-systems.html":["-1384234800"],
 "07-algorithms.html":["1754057539"],
 "08-programming.html":["-704299956"],
 "09-data-structures.html":["-1809671501","-501425012"],
 "10-programming-2.html":["-298519357"],
 "11-json.html":["2044697323","-2128549159"],
 "12-networks.html":["-2103124502","1969809940"],
 "13-web.html":["1432921259","759329055"],
 "14-databases.html":["-1573528350"],
 "15-cloud.html":["-1522916541"],
 "16-security.html":["1936229376"],
 "17-software-dev.html":["180414675","846807897"],
 "18-data-analysis.html":["-1326898563"],
 "19-ai-ml.html":["-2065637991","-1593716669"],
 "20-big-ideas.html":["1395604989","693983697"],
 "21-society.html":["389968496"],
 "advanced-sql.html":["-2003620634","1124592417"],
 "analyzing-algorithms.html":["-69424199"],
 "apps-talk.html":["-1421203853","2017484416"],
 "arduino.html":["-2023142941"],
 "assembly.html":["884931871"],
 "attacks.html":["1840996877","-142411207"],
 "backend.html":["-1593542382"],
 "bell-curve.html":["-1038258062"],
 "binary-and-logic.html":["385394131","1785416425"],
 "building-with-ai.html":["-1685731173","55472310"],
 "calculus.html":["-464730753"],
 "careful-machine-learning.html":["351156785"],
 "chip-security.html":["1914075095"],
 "coding-interviews.html":["-479917658"],
 "coding-with-ai.html":["-389076517"],
 "coding-setup.html":["1317335200","-1698894477"],
 "computational-thinking.html":["1034491646","714303798"],
 "containers.html":["-742408564"],
 "counting-and-chance.html":["324138518"],
 "cryptography.html":["-765454591"],
 "data-engineering.html":["-1253124985"],
 "data-structures-2.html":["-1605301690","270800137"],
 "database-design.html":["1887358278"],
 "database-theory.html":["2061993533"],
 "databases-at-scale.html":["-814436816"],
 "debugging.html":["-2144889906","1542005569"],
 "deciding-with-doubt.html":["48597927"],
 "decision-trees.html":["304682043"],
 "defending.html":["-1367539706","2037579547"],
 "designing-for-people.html":["148999110"],
 "distributed-systems.html":["-1974714979"],
 "eigenvectors.html":["-1641918696"],
 "electricity.html":["-141171256","1461324675"],
 "electronics.html":["1888238270"],
 "email-live.html":["808175308"],
 "file-systems.html":["1056789155"],
 "games.html":["1428511644","845359451"],
 "gates-to-cpu.html":["1875296955","46131091"],
 "git-together.html":["-1283840511"],
 "graph-theory.html":["-400106988","1682740641"],
 "graphics.html":["1197843290"],
 "hard-problems.html":["-1242468562"],
 "health.html":["-1963386287","894486511"],
 "how-languages-work.html":["-36907512"],
 "information-theory.html":["-338494903"],
 "inside-the-box.html":["-1070425044","-1471743364"],
 "kinds-of-database.html":["-2078381","-385807315"],
 "language-design.html":["-1315084244"],
 "language-models.html":["-753369464","-653615182"],
 "libraries.html":["-1086476258","-2139746201"],
 "linear-algebra.html":["127175412","-595881730"],
 "linux.html":["383450417"],
 "looking-after.html":["624945131","1113025584"],
 "machines-and-languages.html":["-163575519"],
 "maps.html":["1740366134","1161155792"],
 "maths-you-use.html":["677367915","337320013"],
 "mobile-apps.html":["1713642964","-1672588394"],
 "money.html":["189165074"],
 "more-graph-algorithms.html":["1676945952"],
 "networks-in-depth.html":["-677090572","-163358925"],
 "neural-networks.html":["-1053158408","-826883976"],
 "one-tap.html":["-404867199"],
 "pick-a-language.html":["1876147669"],
 "plan-and-play.html":["1111003849"],
 "practice-logic.html":["63233006"],
 "practice-matrices.html":["-315012543"],
 "practice-probability.html":["415149446"],
 "practice-statistics.html":["-458114521"],
 "privacy.html":["450625668"],
 "problem-patterns.html":["289091961","254436970"],
 "processors.html":["-1877480147"],
 "program-memory.html":["1419658869"],
 "programming-practice.html":["341286214"],
 "programs-that-reason.html":["1972091105"],
 "project-api.html":["1142042731"],
 "project-database.html":["551961069"],
 "project-distributed.html":["-1348855128"],
 "project-expenses.html":["658278120"],
 "project-health-data.html":["-498246739"],
 "project-model.html":["-620902925"],
 "project-search.html":["-674329494"],
 "proof.html":["1040669753","625215306"],
 "proving.html":["1700599111","-51395417"],
 "quantum.html":["464754910"],
 "regex.html":["-670406595"],
 "right-and-wrong.html":["-572344647"],
 "robots.html":["100631084","1504444020"],
 "running-ai.html":["1765744869","1076945865"],
 "running-well.html":["469592767"],
 "search-engines.html":["-419523459","1322848072"],
 "secure-code.html":["-1781175720","442713117"],
 "signals.html":["354437830"],
 "simulation.html":["-1662660159"],
 "software-architecture.html":["913086134"],
 "statistics.html":["1306727335"],
 "supercomputers.html":["-422086557"],
 "system-design.html":["1338299683"],
 "tap-pay.html":["-1245196122","1498502184"],
 "tech-at-work.html":["-1145645026","-1526927159"],
 "terminal.html":["-181130181","732662470"],
 "threads-and-locks.html":["-1189437390"],
 "training-models.html":["1038036809","534650704"],
 "types-compilers-memory.html":["1793864812"],
 "under-load.html":["-698796201"],
 "virtual-reality.html":["744650110"],
 "vpn-and-proxies.html":["-466935780","-1395590657"],
 "ways-to-program.html":["-1984133059"],
 "who-can-do-what.html":["-487567645"],
 "wireless.html":["709722659","920679878"],
 "working-in-tech.html":["687184458"]};
const current=(file,q)=>!PRINTS[file]||PRINTS[file].includes(q?.print);
const quizzes=()=>{const all=read("cs-quiz");for(const [f,q] of Object.entries(all))if(q&&!current(f,q))all[f]={a:{},of:q.of,earlier:q.best!=null?{best:q.best,of:q.bestOf}:q.earlier};return all};
/* Progress as a file, to carry to another device. Loading adds to what is here and never lowers a score.
   The file comes from outside, so only known lessons and plain numbers are taken from it. */
const APP="computer-science-from-scratch";
const pack=()=>({app:APP,version:1,saved:new Date().toISOString(),visited:Object.fromEntries(COURSE.TOPICS.filter(t=>read("cs-visited")[t[0]]).map(t=>[t[0],1])),quiz:read("cs-quiz"),last:read("cs-last"),practice:read("cs-prac"),habits:read("cs-security-habits"),projects:read("cs-proj"),math:read("cs-mathprac")});
const unpack=text=>{
 let d;try{d=JSON.parse(text)}catch(e){return null}
 if(!d||d.app!==APP||d.version!==1)return null;
 const obj=x=>x&&typeof x=="object"&&!Array.isArray(x)?x:{},known=new Set(COURSE.TOPICS.map(t=>t[0]));
 const num=n=>Number.isInteger(n)&&n>=0&&n<1000,share=q=>q&&q.best!=null?q.best/q.bestOf:-1,count=q=>q?Object.keys(q.a).length:-1;
 const clean=q=>{q=obj(q);if(!num(q.of)||!q.of)return null;const r={print:String(q.print).slice(0,20),a:{},of:q.of};
  for(const [i,v] of Object.entries(obj(q.a)))if(/^\d{1,3}$/.test(i)&&+i<q.of&&num(v)&&v<10)r.a[i]=v;
  if(num(q.best)&&num(q.bestOf)&&q.bestOf&&q.best<=q.bestOf){r.best=q.best;r.bestOf=q.bestOf}
  const e=obj(q.earlier);if(num(e.best)&&num(e.of)&&e.of&&e.best<=e.of)r.earlier={best:e.best,of:e.of};return r};
 const seen=read("cs-visited"),quiz=read("cs-quiz");let opened=0,scores=0;
 for(const [f,v] of Object.entries(obj(d.visited)))if(v&&known.has(f)&&!seen[f]){seen[f]=1;opened++}
 for(const [f,v] of Object.entries(obj(d.quiz))){if(!known.has(f))continue;const n=clean(v);if(!n)continue;
  const o=quiz[f]?clean(quiz[f]):null,no=current(f,n),oo=!!o&&current(f,o);let r;
  if(!o||no&&!oo)r=n;else if(oo&&!no)r=o;else{r={...(count(n)>count(o)?n:o)};const b=share(n)>share(o)?n:o;if(b.best!=null){r.best=b.best;r.bestOf=b.bestOf}}
  if(no&&share(n)>(oo?share(o):-1))scores++;quiz[f]=r}
 const PRAC=/^(e([0-9]|1[0-9])|f[0-9])$/,PROJ=/^(api|database|distributed|expenses|health|model|search)(-list)?$/;
 const mix=(key,from,ok)=>{const s=read(key);for(const [k,v] of Object.entries(obj(from)))if(v&&ok.test(k))s[k]=typeof s[k]=="number"||key=="cs-prac"?1:true;write(key,s)};
 write("cs-visited",seen);write("cs-quiz",quiz);mix("cs-prac",d.practice,PRAC);mix("cs-security-habits",d.habits,/^\d{1,2}$/);
 const proj=read("cs-proj"),flags=x=>Object.fromEntries(Object.entries(obj(x)).filter(([k,v])=>/^\d{1,2}$/.test(k)&&v).map(([k])=>[k,true]));
 for(const [k,v] of Object.entries(obj(d.projects))){if(!PROJ.test(k))continue;if(k.endsWith("-list")){proj[k]={...flags(v),...flags(proj[k])};continue}
  const n=obj(v);if(typeof n.code!="string"||n.code.length>60000||!Array.isArray(n.done))continue;const done=n.done.filter(i=>num(i)&&i<20);if(!proj[k]||done.length>(proj[k].done||[]).length)proj[k]={code:n.code,done,now:[],at:num(n.at)?n.at:0,v:num(n.v)?n.v:1}}
 write("cs-proj",proj);
 /* math practice: the higher count of each kind, and the better test result. Files from before December 24, 2026 don't have it. */
 const math=read("cs-mathprac"),res=t=>{const m=/^(\d{1,2}) of (\d{1,2})$/.exec(t);return m&&+m[2]&&+m[1]<=+m[2]?m[1]/m[2]:-1};
 for(const [k,v] of Object.entries(obj(d.math))){if(/^test-(logic|probability|statistics|matrices|all)$/.test(k)){if(res(v)>res(math[k]))math[k]=v}
  else if(/^((own|help)-)?[a-z]{2,12}$/.test(k)&&num(v)&&v>(math[k]|0))math[k]=v}
 write("cs-mathprac",math);
 if(known.has(obj(d.last).file))write("cs-last",{file:d.last.file});
 return{opened,scores}};
window.SAVE={read,write,passed,PASS,quizzes,pack,unpack};
const here=location.pathname.split("/").pop();

/* remember the last lesson opened, for "Continue" on the home page */
addEventListener("DOMContentLoaded",()=>{const f=window.PAGE?.file||here;if(window.PAGE?.home||!f||f=="index.html"||f.startsWith("about-"))return;write("cs-last",{file:f})});

/* site bar, lesson tag and next links, all from the order in COURSE */
addEventListener("DOMContentLoaded",()=>{
 if(window.PAGE?.home)return;const T=COURSE.TOPICS,i=T.findIndex(t=>t[0]==(window.PAGE?.file||here));if(i<0)return;
 const seen=read("cs-visited");seen[T[i][0]]=1;write("cs-visited",seen);
 const esc=s=>s.replace(/&/g,"&amp;"),prev=T[i-1],next=T[i+1],part=COURSE.PARTS.find(p=>p[0]==T[i][4]);
 const tag=document.getElementById("lessonTag");if(tag)tag.textContent=`Lesson ${i+1} of ${T.length} · ${part[1]}`+(COURSE.MINUTES[T[i][0]]?` · about ${COURSE.MINUTES[T[i][0]]} minutes`:"");
 const bar=document.createElement("nav");bar.className="sitebar";bar.setAttribute("aria-label","Site");
 bar.innerHTML=`<div class="in"><a class="home" href="index.html">All lessons<span class="lg"> (home)</span></a><button type="button" class="find" data-find aria-label="Search all lessons"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span>Search</span></button><span class="pn">${prev?`<a href="${prev[0]}">Back<span class="lg">: ${esc(prev[1])}</span></a>`:""}${next?`<a href="${next[0]}">Next<span class="lg">: ${esc(next[1])}</span></a>`:""}</span></div>`;
 document.body.prepend(bar);
 const skip=document.createElement("a");skip.className="skip";skip.href="#main";skip.textContent="Skip to the lesson";document.body.prepend(skip);
 const links=(next?`<a href="${next[0]}">Go to the next lesson: ${esc(next[1])}</a>`:"")+'<a href="index.html">Back to all lessons</a>';
 const sn=document.querySelector(".sitenext"),ft=document.getElementById("siteFooter");if(sn)sn.innerHTML=links;
 if(ft)ft.innerHTML=`<div class="in"><h2>${next?"Next: "+esc(next[1]):"You reached the end of the path"}</h2><p>${next?esc(next[2]):"You've covered every lesson. Go back to any page to review, or retake the quizzes."}</p><div class="row">${links}</div></div>`;
});

/* Pages about the site (about-*.html) aren't lessons: they get a short bar and the same footer, and no place in the count. */
const ABOUT='<a href="about-corrections.html">Corrections</a><a href="about-learning-goals.html">University learning goals</a>';
addEventListener("DOMContentLoaded",()=>{const f=window.PAGE?.file||"";if(!f.startsWith("about-"))return;
 const bar=document.createElement("nav");bar.className="sitebar";bar.setAttribute("aria-label","Site");bar.innerHTML='<div class="in"><a class="home" href="index.html">All lessons<span class="lg"> (home)</span></a><button type="button" class="find" data-find>Search all lessons</button></div>';document.body.prepend(bar);
 const skip=document.createElement("a");skip.className="skip";skip.href="#main";skip.textContent="Skip to the page";document.body.prepend(skip);
 const ft=document.getElementById("siteFooter");if(ft)ft.innerHTML=`<div class="in"><h2>About this site</h2><div class="row"><a href="index.html">Back to all lessons</a>${ABOUT}</div></div>`});

/* Search: a button in the site bar, on the home page and in the page shortcuts. The code loads when it's first used. */
let finding=0;
const find=()=>{if(window.openSearch)return openSearch();if(finding)return;finding=1;const s=document.createElement("script");s.src="assets/search.js";s.onload=()=>openSearch();s.onerror=()=>{finding=0;s.remove()};document.head.append(s)};
document.addEventListener("click",e=>{if(e.target.closest?.("[data-find]"))find()});
document.addEventListener("keydown",e=>{if(e.key.toLowerCase()=="k"&&(e.ctrlKey||e.metaKey)&&!document.querySelector("dialog[open]")){e.preventDefault();find()}});
/* a search result for a word opens that word's card */
const openWord=()=>{const k=/^#word-([\w-]+)$/.exec(location.hash)?.[1],b=k&&document.querySelector(`#terms button[data-g="${k}"]`);if(!b)return;b.click();const c=document.getElementById("gcard");c.tabIndex=-1;c.focus({preventScroll:true});c.scrollIntoView({block:"center"})};
addEventListener("load",openWord);addEventListener("hashchange",openWord);

/* On phones each table row becomes a stack, so every cell needs its column's name */
const label=()=>{for(const c of document.querySelectorAll(".stack td:not([data-l])")){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""}};
new MutationObserver(label).observe(document,{childList:true,subtree:true});

/* Diagram labels shrink with the picture on narrow screens. Bring any that fall under 11px back up. */
let fitting=0;
/* A box that scrolls sideways needs keyboard focus, or its hidden part can't be reached without a mouse. */
const SCROLLS="pre,.hexout,.tblwrap,.scroll,.tree,.tty,.log,.scr,#cBrute";
const reach=()=>{for(const b of document.querySelectorAll(SCROLLS)){const o=getComputedStyle(b),need=(b.scrollWidth>b.clientWidth+1&&/auto|scroll/.test(o.overflowX)||b.scrollHeight>b.clientHeight+1&&/auto|scroll/.test(o.overflowY))&&!b.querySelector("a[href],button,input,select,textarea");
 if(need&&!b.hasAttribute("tabindex")){b.tabIndex=0;b.dataset.reach=1}else if(!need&&b.dataset.reach){b.removeAttribute("tabindex");delete b.dataset.reach}}};
const fit=()=>{fitting=0;reach();for(const v of document.querySelectorAll("svg[viewBox]")){const vb=v.viewBox.baseVal,w=v.getBoundingClientRect().width;if(!w||!vb.width)continue;const k=w/vb.width;
 for(const t of v.querySelectorAll("text")){if(!t.dataset.fs)t.dataset.fs=parseFloat(getComputedStyle(t).fontSize);const f=+t.dataset.fs,need=11.2/k;t.style.fontSize=f*k<11?Math.min(need,f*1.35)+"px":""}}};
const askFit=()=>{if(!fitting)fitting=requestAnimationFrame(fit)};
addEventListener("resize",askFit);addEventListener("load",askFit);
new MutationObserver(askFit).observe(document,{childList:true,subtree:true});

/* Many demos redraw themselves after a click, which drops keyboard focus. Put it back on the same control. */
document.addEventListener("click",e=>{
 const b=e.target.closest?.("button");if(!b||!e.isTrusted)return;
 const box=b.parentElement?.closest("[id]"),sel=b.id?"#"+CSS.escape(b.id):null;
 const data=Object.entries(b.dataset).map(([k,v])=>`[data-${k.replace(/[A-Z]/g,c=>"-"+c.toLowerCase())}="${CSS.escape(v)}"]`).join("");
 const n=box?[...box.querySelectorAll("button")].indexOf(b):-1,boxId=box?.id;
 setTimeout(()=>{
  const a=document.activeElement;if(a&&a!==document.body&&a.isConnected&&!a.disabled)return;
  const root=boxId?document.getElementById(boxId):null,all=root?[...root.querySelectorAll("button")]:[];
  let t=(sel&&document.querySelector(sel))||(b.isConnected?b:null)||(data&&root?.querySelector("button"+data))||all[n];
  if(t?.disabled)t=[...(t.parentElement?.querySelectorAll("button")||[])].find(x=>!x.disabled)||all.find(x=>!x.disabled);
  if(!t||t.disabled){const at=b.isConnected?b:root;t=at&&[...(at.closest("section,header")?.querySelectorAll("button:not(:disabled)")||[])].find(x=>at.compareDocumentPosition(x)&4&&x.checkVisibility())}
  t?.focus({preventScroll:true});
 },0);
},true);

/* Screen readers only speak changes inside live areas. When a demo changes other text, say that text too. */
addEventListener("DOMContentLoaded",()=>{
 const say=document.createElement("div");say.className="vh";say.setAttribute("role","status");document.body.append(say);
 const LIVE="[aria-live],[role=status],[role=alert],[role=log]";
 const lines=box=>{const out=[];for(const e of box.querySelectorAll("p,pre,li,td,th,h3,h4,b,span,div,output,svg[aria-label]")){
  if(e.closest("button,label,"+LIVE)||e.closest("svg")&&e.tagName!="svg")continue;
  const t=e.tagName=="svg"?e.getAttribute("aria-label"):/^(P|PRE|LI|TD|TH|H3|H4)$/.test(e.tagName)?e.textContent:e.closest("p,pre,li,td,th,h3,h4")?"":[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())?e.textContent:"";
  if(t&&t.trim())out.push(t.trim().replace(/\s+/g," "))}return out};
 const livings=box=>[...box.querySelectorAll(LIVE)].map(e=>e.textContent).join("|");
 let timer=0,before=null;
 const watch=(e,wait)=>{const box=e.target.closest?.("section,header");if(!box||!e.target.closest("button,input,select,textarea,[role=button]")||e.target.closest("#quiz,#terms,.pyed"))return;
  if(before?.box!=box)before={box,had:new Set(lines(box)),live:livings(box)};
  clearTimeout(timer);timer=setTimeout(()=>{const b=before;before=null;if(!b.box.isConnected||livings(b.box)!=b.live)return;
   const now=lines(b.box).filter(t=>!b.had.has(t)).join(". ");if(!now)return;say.textContent="";setTimeout(()=>{say.textContent=now.length>400?now.slice(0,400)+"…":now},30)},wait)};
 document.addEventListener("click",e=>watch(e,150),true);
 document.addEventListener("input",e=>watch(e,600),true);
});

/* Quiz. Q = [question, options, index of the right option, reason]. get() returns the page's state object. */
window.mountQuiz=(Q,get,file)=>{
 const $=id=>document.getElementById(id);if(file&&!window.PAGE?.home)write("cs-last",{file});
 /* question, options, right answer and reason: a change to any of them makes an old score out of date */
 const print=String(Q.reduce((h,q)=>{for(const c of [q[0],...q[1],q[2],q[3]].join("|"))h=(h*31+c.charCodeAt(0))|0;return h},7));
 let order,loaded=false;
 const mix=()=>{order=Q.map(q=>{const o=q[1].map((_,j)=>j);for(let j=o.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[o[j],o[r]]=[o[r],o[j]]}return o})};
 mix();
 const save=()=>{const all=read("cs-quiz"),old=all[file]||{},a=get().quiz,n=Object.keys(a).length,r=Q.filter((q,i)=>a[i]===q[2]).length;
  const rec={print,a,of:Q.length};if(old.earlier&&old.best==null)rec.earlier=old.earlier;
  if(old.best!=null){rec.best=old.best;rec.bestOf=old.bestOf}
  if(n==Q.length&&(rec.best==null||r/Q.length>=rec.best/rec.bestOf)){rec.best=r;rec.bestOf=Q.length}
  all[file]=rec;write("cs-quiz",all)};
 const score=()=>{const a=get().quiz,n=Object.keys(a).length,r=Q.filter((q,i)=>a[i]===q[2]).length,left=Q.length-n;
  $("score").textContent=`${r} of ${Q.length}`;
  $("scoreMsg").textContent=left?`${left} question${left==1?"":"s"} left.`:r==Q.length?"Perfect score. You're ready for the next lesson.":r>=Q.length*PASS?"Good job. Look back at any you missed, then move on.":`You need ${Math.ceil(Q.length*PASS)} to finish this quiz. Look at the examples above, then try again.`};
 const mark=(i,a)=>{const box=$("quiz").children[i],q=Q[i];
  box.querySelectorAll(".opts button").forEach(b=>{const j=+b.dataset.o;b.setAttribute("aria-disabled","true");if(j==q[2])b.classList.add("right");else if(j==a)b.classList.add("wrong");if(j==q[2]||j==a)b.insertAdjacentHTML("beforeend",`<span class="vh"> (${j==q[2]?"right answer":"your answer, not right"})</span>`)});
  box.querySelector(".why").innerHTML=`<b>${a==q[2]?"Correct.":"Not quite."}</b> ${q[3]}`};
 const paint=()=>{
  if(!$("quiz"))return;
  if(!loaded){loaded=true;const all=read("cs-quiz");let s=all[file];if(s&&s.print!=print&&PRINTS[file]?.[1]&&s.print==PRINTS[file][1]){s.print=print;write("cs-quiz",all)}
   /* the questions have changed since this score was saved, so it no longer counts */
   if(s&&s.print!=print){const earlier=s.best!=null?{best:s.best,of:s.bestOf}:s.earlier;s=all[file]={print,a:{},of:Q.length,earlier};write("cs-quiz",all)}
   if(s&&s.print==print&&s.a&&!Object.keys(get().quiz||{}).length)get().quiz=s.a}
  $("quiz").innerHTML=Q.map((q,i)=>`<div class="q" role="group" aria-labelledby="qt${i}"><h3 id="qt${i}">${i+1}. ${q[0]}</h3><div class="opts">${order[i].map(j=>`<button type="button" data-q="${i}" data-o="${j}">${q[1][j]}</button>`).join("")}</div><div class="why" role="status"></div></div>`).join("");
  for(const [i,a] of Object.entries(get().quiz))if(Q[i])mark(+i,a);
  score()};
 $("quiz")?.addEventListener("click",e=>{const b=e.target.closest(".opts button");if(!b)return;const i=+b.dataset.q,s=get();if(s.quiz[i]!==undefined)return;s.quiz[i]=+b.dataset.o;mark(i,s.quiz[i]);score();save()});
 $("qReset")?.addEventListener("click",()=>{get().quiz={};save();mix();paint();$("quiz").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})});
 return paint;
};
}

/* What a control looks like, it must also say to a screen reader. Runs after every change on the page. */
{
const STATE="[aria-pressed],[aria-selected],[aria-current],[aria-expanded],[aria-checked]";
const keys=b=>Object.keys(b.dataset).filter(k=>k!="press").join();
const speak=()=>{
 /* chosen buttons: the chosen one says "pressed", the others of its group say "not pressed" */
 for(const b of document.querySelectorAll("button.on"))if(!b.dataset.press&&!b.matches(STATE)){b.dataset.press=1;
  for(const s of b.parentElement.children)if(s!=b&&s.tagName=="BUTTON"&&!s.dataset.press&&!s.matches(STATE+",.primary")&&(keys(b)?keys(s)==keys(b):s.id.slice(0,2)==b.id.slice(0,2)&&!/reset|clear/i.test(s.id)))s.dataset.press=1}
 for(const b of document.querySelectorAll("button[data-press]")){const v=String(b.classList.contains("on"));if(b.getAttribute("aria-pressed")!=v)b.setAttribute("aria-pressed",v)}
 /* sliders: say "10 TB", as the label shows, not the slider's own number. Or give the slider a data-unit. */
 for(const r of document.querySelectorAll("input[type=range]")){const l=r.labels?.[0];let v="";
  if(r.dataset.unit)v=r.value+r.dataset.unit;else if(l){const s=[...l.querySelectorAll("[id]")].find(e=>e!=r&&e.textContent.trim());for(let n=s;n&&n!=r;n=n.nextSibling)v+=n.textContent}
  v=v.replace(/\s+/g," ").trim();if(v&&r.getAttribute("aria-valuetext")!=v)r.setAttribute("aria-valuetext",v)}
 /* a box with a label needs a role, or the label is ignored */
 for(const e of document.querySelectorAll("div[aria-label]:not([role]),pre[aria-label]:not([role]),p[aria-label]:not([role])"))e.setAttribute("role","group");
 /* small question cards outside the quiz: tie the answers to their question */
 for(const q of document.querySelectorAll(".q:not([role])")){const h=q.querySelector("h3");if(!h)continue;h.id||="qh"+Math.random().toString(36).slice(2,8);q.setAttribute("role","group");q.setAttribute("aria-labelledby",h.id)}
};
let asked=0;const ask=()=>{if(!asked)asked=requestAnimationFrame(()=>{asked=0;speak()})};
addEventListener("load",ask);document.addEventListener("input",ask);
new MutationObserver(ask).observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class"]});
/* keep the section link that has focus in view inside its sideways-scrolling bar */
document.addEventListener("focusin",e=>{if(e.target.closest?.("nav.jump"))e.target.scrollIntoView({block:"nearest",inline:"nearest"})});
}
{
/* Facts that go out of date: [month of the next check, month of the last check, the fact, its source].
   Made by site-tools/aging.py from fact-check/aging-facts.json. The note shows only once the month of the next check is over,
   by the clock of the reader's device, so it works offline too. */
const AGING={"06-operating-systems.html":[["2027-09","2026-12","Longer support for Windows 10 at home until October 12, 2027, with free ways","https://support.microsoft.com/en-us/windows/bla-2ca8b313-1946-43d3-b55c-2b95b107f281"]],
 "13-web.html":[["2027-12","2026-12","The three Core Web Vitals and their limits: 2.5 seconds, 0.2 seconds, 0.1","https://web.dev/articles/defining-core-web-vitals-thresholds"]],
 "16-security.html":[["2028-12","2026-12","Broken access control is number 1 on the 2025 OWASP Top 10","https://top10.owasp.org/2025/0x00_2025-Introduction/"],["2027-12","2026-12","The UK's cyber agency recommends passkeys as the first choice","https://www.ncsc.gov.uk/news/ncsc-leave-passwords-in-the-past-passkeys-are-the-future?pubDate=20260423"],["2028-12","2026-12","NIST says: don't demand regular password changes","https://pages.nist.gov/800-63-4/sp800-63b.html"],["2027-12","2026-12","US Justice Department policy (2022) on not charging honest security research","https://www.jonesday.com/de/insights/2022/06/department-of-justice-significantly-revises-policy-on-charging-cfaa-violations"]],
 "18-data-analysis.html":[["2027-12","2026-12","Google's free dashboard tool is called Data Studio",""]],
 "19-ai-ml.html":[["2027-05","2026-12","AI in 55% (2023) and 88% (2025) of organizations; half of US adults after three years; young developers down close to 20% from 2022","https://hai.stanford.edu/ai-index/2026-ai-index-report/economy"]],
 "21-society.html":[["2027-11","2026-12","About 2 billion people were still offline in 2026","https://www.itu.int/en/mediacentre/Pages/PR-2026-11-03-Facts-and-Figures.aspx"],["2027-06","2026-12","Data centers used 485 TWh in 2025, perhaps 950 TWh by 2030","https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary"],["2027-06","2026-12","EU rules for high-risk AI, such as in hiring, start in December 2027","https://ai-act-service-desk.ec.europa.eu/en/ai-act/eu-ai-act-implementation-timeline"],["2027-06","2026-12","62 million metric tons of e-waste in 2022, with 22.3% documented as recycled","https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling"],["2027-12","2026-12","Women earned 22.6% of US computing degrees in 2022","https://nces.ed.gov/programs/digest/d23/tables/dt23_325.35.asp"],["2027-12","2026-12","The W3C group's Web Sustainability Guidelines are advice, not a standard, with about 70 points","https://www.w3.org/TR/web-sustainability-guidelines/"],["2027-06","2026-12","AI training with copyrighted works: courts still deciding; EU allows objecting in certain cases","https://cms.law/en/deu/publication/artificial-intelligence-and-copyright-case-tracker/hungary-like-company-v-google-ireland-limited-3-november-2026"],["2027-12","2026-12","US Section 230 and the EU Digital Services Act: who is liable for users posts","https://www.law.cornell.edu/uscode/text/47/230"]],
 "apps-talk.html":[["2027-01","2026-12","US rules require health plan data-sharing APIs, mostly from January 2027","https://www.cms.gov/newsroom/fact-sheets/cms-interoperability-prior-authorization-final-rule-cms-0057-f"],["2027-12","2026-12","Stripe keeps retrying a webhook for up to three days","https://docs.stripe.com/webhooks"]],
 "attacks.html":[["2027-02","2026-12","Google's Project Zero gives 90 days, then 60 from February 2027, then 30 from January 2028","https://projectzero.google/vulnerability-disclosure-policy.html"],["2027-01","2026-12","The US list of exploited holes had 1,484 entries at the end of 2025","https://www.securityweek.com/cisa-kev-catalog-expanded-20-in-2025-topping-1480-entries/"]],
 "backend.html":[["2027-12","2026-12","Passwords should be stored with a strong, slow hash","https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"],["2027-06","2026-12","Leap seconds stop in May 2027, decided in October 2026","https://www.jeffgeerling.com/blog/2026/rejoice-the-utc-leap-second-is-dead/"]],
 "building-with-ai.html":[["2027-06","2026-12","MCP is an open standard for connecting AI apps to data and tools","https://modelcontextprotocol.io/specification/latest"]],
 "coding-setup.html":[["2027-12","2026-12","VS Code needs Python and the Python extension","https://code.visualstudio.com/docs/python/python-tutorial"]],
 "cryptography.html":[["2027-03","2026-12","Website certificates shrink from 398 to 47 days by March 2029","https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/"],["2027-08","2026-12","NIST published its first quantum-safe standards in August 2024","https://csrc.nist.gov/projects/post-quantum-cryptography"]],
 "decision-trees.html":[["2027-12","2026-12","Trees beat neural networks on medium-sized tables in 2022, and newer networks are catching up","https://pubmed.ncbi.nlm.nih.gov/39780007/"]],
 "coding-with-ai.html":[["2027-12","2026-12","Made-up package names: at least 5.2% at commercial and 21.7% at open models","https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen"],["2027-12","2026-12","52 programmers, 50% against 67% in the quiz","https://www.anthropic.com/research/AI-assistance-coding-skills"]],
 "defending.html":[["2027-12","2026-12","After a ransomware attack, isolate the affected computers first","https://www.cisa.gov/stopransomware/ive-been-hit-ransomware"]],
 "games.html":[["2027-12","2026-12","Some countries limit loot boxes (Belgium 2018, Brazil for under 18 since March 2026)","https://www.pcgamer.com/gaming-industry/brazils-president-has-signed-a-ban-on-selling-loot-boxes-to-minors-as-part-of-a-larger-online-child-safety-law"]],
 "hard-problems.html":[["2027-12","2026-12","P versus NP is unsolved, with a $1 million prize","https://www.claymath.org/millennium-problems"]],
 "health.html":[["2027-06","2026-12","US rules for medical software depend on its purpose and risk","https://www.fda.gov/medical-devices/digital-health/mobile-medical-applications"],["2027-12","2026-12","Normal fasting blood sugar is 99 mg/dL or below","https://www.cdc.gov/diabetes/diabetes-testing/index.html"]],
 "kinds-of-database.html":[["2027-12","2026-12","More than a trillion SQLite databases in use, by the makers' own estimate; 590 times as much test code (2023)","https://www.sqlite.org/mostdeployed.html"]],
 "libraries.html":[["2027-03","2026-12","The average program contains well over a thousand open source components","https://helpnetsecurity.com/2026/02/26/open-source-vulnerability-surge-risk-analysis"]],
 "looking-after.html":[["2027-12","2026-12","Windows 11 needs at least 4 GB of memory and 64 GB of storage","https://support.microsoft.com/en-us/windows/experience/compatibility/windows-11-system-requirements"],["2027-12","2026-12","Photos deleted in iCloud disappear everywhere, then for good after 30 days","https://support.apple.com/en-us/104967"]],
 "mobile-apps.html":[["2027-06","2026-12","Google Play charges US$25 once","https://support.google.com/googleplay/android-developer/answer/6112435"],["2027-06","2026-12","New personal Google Play accounts need 12 testers for 14 days","https://support.google.com/googleplay/android-developer/answer/14151465"],["2027-06","2026-12","Apple's developer program costs US$99 a year","https://developer.apple.com/support/enrollment/"]],
 "money.html":[["2027-04","2026-12","Bitcoin uses about 138 terawatt-hours a year, 0.5% of the world's electricity","https://www.jbs.cam.ac.uk/2025/cambridge-study-sustainable-energy-rising-in-bitcoin-mining/"]],
 "networks-in-depth.html":[["2027-12","2026-12","More than 600 undersea cables in use or planned, over 1.5 million kilometers, about 200 faults a year","https://www2.telegeography.com/submarine-cable-faqs-frequently-asked-questions"]],
 "plan-and-play.html":[["2027-12","2026-12","Chess endgames are completely worked out up to seven pieces","https://en.wikipedia.org/wiki/Endgame_tablebase"]],
 "privacy.html":[["2027-12","2026-12","UK rules: report a risky breach within 72 hours if you can","https://www.nibusinessinfo.co.uk/content/reporting-serious-breaches-personal-data"],["2027-12","2026-12","HIPAA: people must be told no later than 60 days after discovery","https://www.hhs.gov/hipaa/for-professionals/breach-notification/index.html"],["2027-12","2026-12","Every US state has its own rules about telling people of a breach","https://ncsl.org/research/telecommunications-and-information-technology/security-breach-notification-laws.aspx"],["2027-12","2026-12","Californians can see, correct and delete data that many larger companies hold","https://oag.ca.gov/ccpa"],["2027-12","2026-12","HIPAA doesn't cover many health apps, but other rules may","https://www.ftc.gov/business-guidance/resources/mobile-health-apps-interactive-tool"]],
 "processors.html":[["2027-09","2026-12","macOS 27 is the last version with full support for Rosetta 2","https://developer.apple.com/news/?id=w5ngl9k2"],["2027-12","2026-12","Some newer Intel chips are designed without Hyper-Threading","https://www.intel.com/content/www/us/en/support/articles/000100363.html"]],
 "quantum.html":[["2027-06","2026-12","A 2026 paper: under 100,000 qubits might break RSA-2048","https://arxiv.org/pdf/2602.11457"],["2027-06","2026-12","The 2025 estimate: under one million qubits, down from 20 million","https://arxiv.org/abs/2505.15917"],["2027-12","2026-12","Willow's errors halved each time the group of qubits got larger","https://blog.google/innovation-and-ai/technology/research/google-willow-quantum-chip/"],["2027-12","2026-12","AES is expected to stay secure against quantum computers","https://csrc.nist.gov/projects/post-quantum-cryptography/faqs"],["2027-06","2026-12","No quantum computer that could break RSA-2048 has been built","https://arxiv.org/pdf/2602.11457"]],
 "robots.html":[["2028-11","2026-12","No binding worldwide rules on autonomous weapons; UN mandate of November 2026 for a draft within two years","https://www.eda.admin.ch/en/newnsb/cpYJGLEaQYIi"]],
 "running-ai.html":[["2027-08","2026-12","A typical short text question took Google's assistant 0.24 watt-hours","https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference"],["2027-12","2026-12","An average US home uses roughly 30 kWh of electricity a day","https://www.eia.gov/tools/faqs/faq.php?id=97&t=3"]],
 "secure-code.html":[["2028-12","2026-12","Access control is 1st, supply chain 3rd, injection 5th in OWASP's 2025 list","https://top10.owasp.org/2025/0x00_2025-Introduction/"]],
 "supercomputers.html":[["2027-06","2026-12","The fastest three, and the most economical, in November 2026","https://hpcwire.com/off-the-wire/top500-leadership-holds-steady-as-new-system-turnover-falls-to-a-historic-low"],["2027-12","2026-12","An average US home uses about 10,800 kWh of electricity a year","https://www.eia.gov/tools/faqs/faq.php?id=97&t=3"]],
 "tap-pay.html":[["2027-12","2026-12","With Apple Pay, the shop never gets your real card number","https://support.apple.com/en-us/101554"],["2027-12","2026-12","Settlement often takes one to three business days","https://stripe.com/resources/more/payment-settlement-explained-how-it-works-and-how-long-it-takes"]],
 "terminal.html":[["2027-12","2026-12","WSL runs Linux inside Windows","https://learn.microsoft.com/windows/wsl/install"]],
 "threads-and-locks.html":[["2027-10","2026-12","Python can now be built without its global lock","https://docs.python.org/3/howto/free-threading-python.html"]],
 "who-can-do-what.html":[["2027-12","2026-12","Open sessions can outlive a disabled account","https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access"],["2028-12","2026-12","Broken access control is number 1 on OWASP's 2025 list","https://top10.owasp.org/2025/0x00_2025-Introduction/"]]};
const MONTH=m=>new Date(+m.slice(0,4),m.slice(5)-1).toLocaleString("en-US",{month:"long",year:"numeric"});
const over=m=>{const d=new Date();return d.getFullYear()*12+d.getMonth()>+m.slice(0,4)*12+(m.slice(5)-1)};
addEventListener("DOMContentLoaded",()=>{
 const L=(AGING[window.PAGE?.file]||[]).filter(f=>over(f[0])),main=document.getElementById("main");if(!L.length||!main)return;
 const a=document.createElement("aside"),el=(t,s,p)=>{const e=document.createElement(t);e.textContent=s;p.append(e);return e};
 a.className="aging";a.setAttribute("aria-label","Facts that may be out of date");
 el("p",L.length==1?"One fact in this lesson may be out of date. Its next check is overdue.":`${L.length} facts in this lesson may be out of date. Their next check is overdue.`,a);
 const d=el("details","",a);el("summary",L.length==1?"Show the fact":"Show the facts",d);const u=el("ul","",d);
 for(const [,seen,claim,url] of L){const li=el("li",`${claim}. Last checked in ${MONTH(seen)}. `,u);if(url){const k=el("a","Open the source",li);k.href=url;k.setAttribute("aria-label","Open the source: "+claim)}}
 main.prepend(a)});
}
