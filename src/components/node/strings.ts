import type { Locale } from '../../i18n/locales';

/** Labels shared by every diagram. */
interface CommonText {
	back: string;
	next: string;
	play: string;
	reset: string;
	/** For example "Step {current} of {total}". */
	step: string;
	/** Shown in a queue or row that holds nothing. */
	empty: string;
	/** Shown instead of the diagram when JavaScript is off. */
	noScript: string;
}

/** The words for one step of the call-path diagram; the component holds what it highlights. */
export interface CallStepText {
	text: string;
	/** Replaces `text` when the pool is busy. */
	busy?: string;
}

interface CallPathText {
	label: string;
	scenarioLabel: string;
	scenarios: { id: string; option: string; steps: CallStepText[] }[];
	busyToggle: string;
	boxes: { js: string; jsSub: string; api: string; apiSub: string; loop: string; loopSub: string; pool: string; poolSub: string; os: string; osSub: string };
	waiting: string;
}

interface EventLoopText {
	label: string;
	phasesLabel: string;
	queues: { tick: string; micro: string; timers: string; check: string };
	output: string;
	/** One sentence per step; the component holds the line, phase and queue contents. */
	steps: string[];
}

/** One step of an example: the sentence under the buttons and the short words in the middle of the ring. */
export interface LoopStepText {
	text: string;
	value: string;
}

/** The examples, in button order. LoopTurn.astro says which phase each step lights. */
export const LOOP_EXAMPLES = ['phases', 'timer', 'file', 'server', 'immediate', 'close'] as const;
export type LoopExample = (typeof LOOP_EXAMPLES)[number];

interface LoopTurnText {
	label: string;
	ringLabel: string;
	legend: string[];
	exampleLabel: string;
	/** The words over the value in the middle of the ring: one for the phase walk, one for the jobs. */
	phasesCenter: string;
	jobCenter: string;
	examples: Record<LoopExample, { option: string; steps: LoopStepText[] }>;
}

interface ThreadPoolText {
	label: string;
	poolSize: string;
	run: string;
	waiting: string;
	threads: string;
	thread: string;
	done: string;
	job: string;
	clock: string;
	idle: string;
	/** Shown in the summary's place before the first run. */
	ready: string;
	/** Shown when a run ends: how many of the jobs waited for a thread, and when the last finished. */
	summary: (threads: number, waited: number, ms: number) => string;
}

interface BlockingText {
	label: string;
	toggle: string;
	axis: string;
	busy: string;
	gap: string;
	/** Explains the hollow dots: when the runs happened without the loop. */
	missed: string;
	summaryOff: string;
	summaryOn: string;
}

export const SLOW_CASES = ['signup', 'report', 'login'] as const;
export type SlowCase = (typeof SLOW_CASES)[number];

interface SlowServerText {
	label: string;
	pickLabel: string;
	lanes: Record<'main' | 'pool' | 'worker', string>;
	free: string;
	/** What a busy thread is doing and for how long, e.g. "building the report, 506 ms". */
	busy: (what: string, ms: number) => string;
	/** A thread's name and its state, e.g. "Main thread: free". */
	row: (who: string, state: string) => string;
	/** How long the request that suffers took. */
	answered: (what: string, ms: number) => string;
	delay: (ms: number) => string;
	axis: string;
	cases: Record<SlowCase, { option: string; work: string; victim: string; fix: string; before: string; after: string }>;
}

export interface NodeDiagramText {
	common: CommonText;
	callPath: CallPathText;
	eventLoop: EventLoopText;
	loopTurn: LoopTurnText;
	threadPool: ThreadPoolText;
	blocking: BlockingText;
	slowServer: SlowServerText;
}

export const NODE_DIAGRAM_TEXT: Record<Locale, NodeDiagramText> = {
	en: {
		common: { back: 'Back', next: 'Next', play: 'Play', reset: 'Start over', step: 'Step {current} of {total}', empty: 'empty', noScript: 'This diagram needs JavaScript.' },
		callPath: {
			label: 'The layers a Node.js call passes through',
			scenarioLabel: 'Call',
			busyToggle: 'Keep all four pool threads busy with crypto.pbkdf2()',
			boxes: {
				js: 'Main thread',
				jsSub: 'runs your JavaScript',
				api: 'Node.js APIs',
				apiSub: 'fs, http, dns, crypto, zlib, child_process',
				loop: 'libuv event loop',
				loopSub: 'on the main thread: runs callbacks when their work is done',
				pool: 'libuv thread pool',
				poolSub: 'four threads for work that would block',
				os: 'Operating system',
				osSub: 'does the I/O; tells libuv what is ready',
			},
			waiting: 'waiting for a thread',
			scenarios: [
				{
					id: 'file',
					option: 'Read a file: fs.readFile()',
					steps: [
						{ text: 'Your code calls fs.readFile(). The call returns at once, and the main thread moves on to the next line.' },
						{ text: 'fs turns your call into a request to libuv, the C library that does the waiting for Node.js.' },
						{
							text: 'libuv hands the read to a pool thread. Unlike sockets, files have no “ready” notice that libuv can rely on, so the thread makes the blocking read call and waits for the disk.',
							busy: 'All four pool threads are running crypto.pbkdf2(), so the read waits in the pool’s queue until one of them finishes.',
						},
						{
							text: 'The read finishes, and the thread tells the event loop that the result is ready.',
							busy: 'About 400 ms in, the first pbkdf2() finishes and its thread takes the read. The read itself is quick, and the thread tells the event loop that the result is ready.',
						},
						{
							text: 'In its poll phase, the event loop runs your callback on the main thread. Total: under 1 ms.',
							busy: 'In its poll phase, the event loop runs your callback on the main thread. Total: about 400 ms, the time the first pbkdf2() took to free a thread.',
						},
					],
				},
				{
					id: 'ip',
					option: 'HTTP request by IP: http.get(127.0.0.1)',
					steps: [
						{ text: 'Your code calls http.get(\'http://127.0.0.1:…\'). The call returns at once.' },
						{ text: 'http asks libuv to open a TCP connection. The host is already an IP address, so there is nothing to look up.' },
						{
							text: 'libuv gives the socket to the operating system, which will say when data arrives. Waiting this way needs no thread of its own, so the pool is not involved.',
							busy: 'libuv gives the socket to the operating system, which will say when data arrives. Waiting this way needs no thread of its own, so the busy pool does not matter.',
						},
						{ text: 'In its poll phase, the event loop asks the operating system which sockets are ready. The response has arrived.' },
						{ text: 'The event loop runs your response callback. Total: about 6 ms, busy pool or not.' },
					],
				},
				{
					id: 'name',
					option: 'HTTP request by name: http.get(localhost)',
					steps: [
						{ text: 'Your code calls http.get(\'http://localhost:…\'). The call returns at once.' },
						{
							text: 'Before it can connect, Node.js turns the name localhost into an IP address with dns.lookup(). That calls the system function getaddrinfo(), which blocks, so it runs on a pool thread.',
							busy: 'dns.lookup() must first turn localhost into an IP address. Its getaddrinfo() call blocks, so it needs a pool thread, and all four are busy: the lookup waits.',
						},
						{
							text: 'The thread returns the address, and libuv gives the socket to the operating system, as for 127.0.0.1.',
							busy: 'About 400 ms in, the first pbkdf2() finishes, and the freed thread looks up the name and returns the address. libuv then gives the socket to the operating system, as for 127.0.0.1.',
						},
						{ text: 'In its poll phase, the event loop asks the operating system which sockets are ready. The response has arrived.' },
						{
							text: 'The event loop runs your response callback. Total: about 8 ms.',
							busy: 'The event loop runs your response callback. Total: about 400 ms. The connection was quick; the wait was for a thread to look up the name.',
						},
					],
				},
				{
					id: 'server',
					option: 'Serve HTTP: server.listen()',
					steps: [
						{ text: 'Your code calls server.listen(). The call returns at once; nothing in your code waits for a client.' },
						{
							text: 'http asks libuv for a listening socket, and libuv hands it to the operating system, which accepts connections and holds their data until Node.js reads it. No thread waits just for it.',
							busy: 'http asks libuv for a listening socket, and libuv hands it to the operating system, which accepts connections and holds their data until Node.js reads it. No thread waits just for it, so the busy pool does not matter.',
						},
						{ text: 'A client sends a request. In its poll phase, the event loop learns from the operating system that data has arrived.' },
						{ text: 'The event loop runs your request handler. Measured: about 14 ms from starting a curl client, busy pool or not.' },
					],
				},
				{
					id: 'resolve',
					option: 'Ask a DNS server: dns.resolve4()',
					steps: [
						{ text: 'Your code calls dns.resolve4(\'example.com\'). The call returns at once.' },
						{ text: 'Unlike dns.lookup(), dns.resolve4() does not call the system’s resolver. Node.js’s built-in DNS client sends the query to a DNS server over a socket. It does not read /etc/hosts, so it cannot simply replace dns.lookup().' },
						{
							text: 'The operating system waits for the reply on that socket. No thread waits just for it.',
							busy: 'The operating system waits for the reply on that socket. No thread waits just for it, so the busy pool does not matter.',
						},
						{ text: 'In its poll phase, the event loop learns that the reply has arrived.' },
						{ text: 'The event loop runs your callback. Measured: about 6 ms, busy pool or not; probably most of it is the trip to the DNS server.' },
					],
				},
				{
					id: 'spawn',
					option: 'Run another program: child_process.spawn()',
					steps: [
						{ text: 'Your code calls child_process.spawn(\'echo\'). It returns a ChildProcess object at once.' },
						{ text: 'libuv asks the operating system to start the program and connects the program’s output to a pipe. Starting it is quick, so this happens inside the call, on the main thread.' },
						{
							text: 'The program runs as a separate process. The operating system watches the pipe and the process for libuv. No thread waits just for it.',
							busy: 'The program runs as a separate process. The operating system watches the pipe and the process for libuv. No thread waits just for it, so the busy pool does not matter.',
						},
						{ text: 'In its poll phase, the event loop learns that output arrived and that the program exited.' },
						{ text: 'The event loop runs your \'close\' callback. Measured: about 4 ms, busy pool or not.' },
					],
				},
				{
					id: 'watch',
					option: 'Watch for file changes: fs.watch()',
					steps: [
						{ text: 'Your code calls fs.watch() on a folder. The call returns a watcher at once.' },
						{ text: 'fs asks libuv to watch the folder. fs.watch() hands the watching to the operating system, so unlike most fs functions it does not use the pool.' },
						{
							text: 'The operating system watches the folder (FSEvents on macOS, inotify on Linux). No pool thread waits.',
							busy: 'The operating system watches the folder (FSEvents on macOS, inotify on Linux). No pool thread waits, so the busy pool does not matter.',
						},
						{ text: 'A file in the folder is written. In its poll phase, the event loop learns of the change.' },
						{ text: 'The event loop runs your callback. Measured: about 11 ms after the write, busy pool or not.' },
					],
				},
				{
					id: 'signal',
					option: 'Handle a signal: process.on(\'SIGINT\')',
					steps: [
						{ text: 'Your code calls process.on(\'SIGINT\', cb), so Ctrl+C calls cb instead of ending the program.' },
						{ text: 'libuv installs a signal handler. A signal can interrupt the program anywhere, so the handler does almost nothing: it writes a short message to a pipe that the event loop watches.' },
						{
							text: 'You press Ctrl+C. The operating system delivers the signal, and the handler writes its message.',
							busy: 'You press Ctrl+C. The operating system delivers the signal, and the handler writes its message. The pool plays no part.',
						},
						{ text: 'In its poll phase, the event loop finds the message in the pipe.' },
						{ text: 'The event loop runs your callback like any other. Measured with a signal sent from another process: about 4 ms, busy pool or not.' },
					],
				},
				{
					id: 'timer',
					option: 'Wait for a time: setTimeout()',
					steps: [
						{ text: 'Your code calls setTimeout(cb, 10). The call returns at once.' },
						{ text: 'The timer goes into the event loop’s own list. No thread of its own and no notice from the operating system is needed: the loop keeps time itself.' },
						{
							text: 'With nothing else to do, the event loop sleeps in poll, but at most until the timer is due; part 3 shows how it works that out.',
							busy: 'With nothing else to do, the event loop sleeps in poll, but at most until the timer is due; part 3 shows how it works that out. The pool plays no part.',
						},
						{ text: 'Back in its timers phase, the event loop runs your callback. Measured: about 11 ms, busy pool or not.' },
					],
				},
				{
					id: 'random',
					option: 'Random bytes: crypto.randomBytes()',
					steps: [
						{ text: 'Your code calls crypto.randomBytes(16, cb). The call returns at once.' },
						{
							text: 'crypto hands the job to a pool thread, since making a lot of random data can take a while.',
							busy: 'All four pool threads are running crypto.pbkdf2(), so the job waits in the pool’s queue until one of them finishes.',
						},
						{
							text: 'A pool thread makes the bytes and tells the event loop that the result is ready.',
							busy: 'When the first pbkdf2() finishes, its thread makes the bytes, in well under 1 ms, and tells the event loop that the result is ready.',
						},
						{
							text: 'In its poll phase, the event loop runs your callback. Total: under 1 ms.',
							busy: 'In its poll phase, the event loop runs your callback. Total: about 380 ms, nearly all of it spent waiting for a thread.',
						},
					],
				},
				{
					id: 'gzip',
					option: 'Compress: zlib.gzip()',
					steps: [
						{ text: 'Your code calls zlib.gzip(data, cb). The call returns at once.' },
						{
							text: 'zlib hands the compression to a pool thread: it is pure CPU work, and on the main thread it would hold everything else up.',
							busy: 'All four pool threads are running crypto.pbkdf2(), so the compression waits in the pool’s queue.',
						},
						{
							text: 'A pool thread compresses the data and tells the event loop that the result is ready.',
							busy: 'When the first pbkdf2() finishes, its thread compresses the data and tells the event loop that the result is ready.',
						},
						{
							text: 'In its poll phase, the event loop runs your callback. Total: about 2 ms.',
							busy: 'In its poll phase, the event loop runs your callback. Total: about 390 ms.',
						},
					],
				},
				{
					id: 'readSync',
					option: 'Read a file synchronously: fs.readFileSync()',
					steps: [
						{ text: 'Your code calls fs.readFileSync(). Unlike fs.readFile(), it does not return until the file has been read.' },
						{ text: 'fs makes the blocking read call on the main thread itself. The pool is not involved.' },
						{
							text: 'The main thread waits while the operating system reads the file. Until it returns, nothing else in your program runs: no callback, no timer.',
							busy: 'The main thread waits while the operating system reads the file. Until it returns, nothing else in your program runs. The busy pool does not matter: this read never goes near it.',
						},
						{ text: 'The contents come back as the return value, with no callback and no event loop. Measured: 0.1 ms for a small file the system had cached. require() reads files the same way.' },
					],
				},
				{
					id: 'json',
					option: 'Pure computing: JSON.parse()',
					steps: [
						{ text: 'Your code calls JSON.parse() on 10 MB of text. Parsing is pure computing: no Node.js API, no libuv, nothing to wait for.' },
						{
							text: 'So it runs on the main thread from start to finish. Measured: about 42 ms. For that long no callback can run, not even one whose I/O has finished; part 5 shows what that costs.',
							busy: 'So it runs on the main thread from start to finish. Measured: about 44 ms with the pool busy, almost unchanged, since pbkdf2() runs on other threads. For that long no callback can run; part 5 shows what that costs.',
						},
					],
				},
			],
		},
		eventLoop: {
			label: 'The order callbacks run in, step by step',
			phasesLabel: 'Event loop phases (pink: where the main thread is now)',
			queues: { tick: 'nextTick queue', micro: 'Microtask queue (promises)', timers: 'Timers (setTimeout)', check: 'Check queue (setImmediate)' },
			output: 'Console',
			steps: [
				'The main script runs from top to bottom. fs.readFile() starts the read on a pool thread and returns. The main script ends, and the event loop starts.',
				'In the poll phase the read has finished, so the event loop runs the readFile callback.',
				'setTimeout(…, 0) schedules a timer: run after a delay. A delay of 0 is treated as 1 ms.',
				'setImmediate() queues a callback for the check phase: run once the loop has handled the I/O that is ready.',
				'The promise is already resolved, so .then() puts its callback in the microtask queue: run as soon as the readFile callback finishes.',
				'process.nextTick() puts its callback in the nextTick queue: run as soon as the readFile callback finishes, even before promises.',
				'console.log() runs straight away and prints callback.',
				'The readFile callback returns. Before anything else, Node.js empties the nextTick queue: the callback from line 7 prints nextTick.',
				'Then Node.js empties the microtask queue: the callback from line 6 prints promise. Node.js does this after every callback, not once per phase.',
				'The poll phase is done, so the loop moves to the check phase and runs the callback from line 5, which prints immediate.',
				'close has nothing to do. Once its 1 ms is up, the timer from line 4 runs in the timers phase, so timeout prints last.',
				'Nothing is left to wait for, so the process exits. The order: callback, nextTick, promise, immediate, timeout.',
			],
		},
		loopTurn: {
			label: 'The main thread going once around the event loop, and the phase each job lands in',
			ringLabel: 'The event loop as a ring: timers, pending, idle/prepare, poll, check and close, then timers again. poll has a dashed outline.',
			legend: [
				'Pink phase: where the main thread is now.',
				'Nothing pink: the main thread is still running your main script and has not entered the loop yet.',
				'Dashed outline: poll, the only phase that can stop and wait. Pink dashes: the main thread is asleep in poll.',
				'Faded arrow after timers: nothing is left, so the loop ends after timers.',
			],
			exampleLabel: 'Example',
			phasesCenter: 'Here the main thread runs',
			jobCenter: 'This job now',
			examples: {
				phases: {
					option: 'What each phase is for',
					steps: [
						{ text: 'timers runs the timers that are due. With those done, the loop knows when the next timer is due, and that is the longest poll may sleep.', value: 'due timers' },
						{ text: 'pending runs the few I/O callbacks that libuv put off, such as a connection that failed at once. Even when the result is known straight away, libuv never runs the callback inside the function you called; it keeps it for later, so a callback is always asynchronous.', value: 'put-off I/O callbacks' },
						{ text: 'idle and prepare are two internal libuv steps just before poll; your code does not use them. idle is only this step’s name, not a sign that the main thread is idle; for what Node.js uses it for, see the setImmediate() example.', value: 'libuv’s own steps' },
						{ text: 'poll is the only place the event loop may stop and wait. When it has to wait, the main thread sleeps here until a pool thread or the operating system, which do the I/O, reports that some has finished, or until time runs out; then it runs the callbacks. Whether it waits, and for how long, is worked out first: see the other examples.', value: 'I/O callbacks, after waiting' },
						{ text: 'check runs setImmediate() callbacks. It comes right after poll, so setImmediate() really means “as soon as this batch of I/O is handled”.', value: 'setImmediate() callbacks' },
						{ text: 'close runs close callbacks, such as a socket’s \'close\' event. Then the loop goes back to timers, and stops after timers if nothing is left.', value: 'close callbacks' },
					],
				},
				timer: {
					option: 'Wait for a time: setTimeout(cb, 100)',
					steps: [
						{ text: 'The main script calls setTimeout(cb, 100). libuv notes the timer and when it is due; the callback does not run yet, and the main script carries on to its end.', value: 'due in 100 ms' },
						{ text: 'First turn: the timer is not due, so timers has nothing to run. pending and idle/prepare have nothing for this job either.', value: 'not due yet' },
						{ text: 'No I/O to handle. Before entering poll, libuv works out that the nearest timer is about 100 ms away, so poll sleeps at most that long: it does not oversleep, and it uses no CPU.', value: 'waiting to be due' },
						{ text: 'poll wakes, the loop passes check and close, and back at timers the timer is due: the callback runs here. Nothing is left, so the loop stops and the process exits. Measured: the callback ran at about 101 ms.', value: 'callback runs, then exit' },
					],
				},
				file: {
					option: 'Read a file: fs.readFile(path, cb)',
					steps: [
						{ text: 'The main script calls fs.readFile(). Reading a file would block the thread, so Node.js hands it to the thread pool, and the main thread carries on.', value: 'in the thread pool' },
						{ text: 'timers, pending and idle/prepare have nothing to do. The file is not read yet and there is no timer, so poll has no time limit: it sleeps until the thread pool says the work is done.', value: 'being read in the pool' },
						{ text: 'The read is done: poll wakes and runs your callback here. For a small file, one readFile() is really 4 thread-pool jobs (open, size, read, close): each time one finishes, poll wakes so Node.js can send the next, and only the last calls your callback. Nothing is left, so the loop stops after this turn.', value: 'callback runs, then exit' },
					],
				},
				server: {
					option: 'Serve HTTP: http.createServer(cb)',
					steps: [
						{ text: 'The main script starts a server. Node.js gives the listening socket to the operating system (kqueue on macOS) to watch, so no thread has to wait just for it.', value: 'with the OS' },
						{ text: 'No timer and nothing else to do: poll waits with no time limit. A server with no requests waits here without using the CPU.', value: 'waiting for a request' },
						{ text: 'A request arrives: the operating system wakes the main thread sleeping in poll, and Node.js reads the data, parses the HTTP and runs your callback here, in poll.', value: 'callback runs' },
						{ text: 'The server is still open, so the loop does not end: it goes round once more and waits in poll for the next request.', value: 'awaiting next request' },
					],
				},
				immediate: {
					option: 'Run after I/O: setImmediate(cb)',
					steps: [
						{ text: 'The main script calls setImmediate(). The callback joins the check queue, and Node.js puts an empty function on the idle step.', value: 'in the check queue' },
						{ text: 'The empty function does nothing. It is there because libuv never lets poll sleep while idle holds a function; otherwise poll could sleep on, and the check callback would wait too.', value: 'still in the check queue' },
						{ text: 'poll looks once for finished I/O and does not sleep: its wait is 0.', value: 'next in line' },
						{ text: 'check runs the callback, the queue is empty, and Node.js takes the empty function off idle. Nothing is left, so the loop stops after this turn. Measured: the callback ran at 0.13 ms.', value: 'callback runs, then exit' },
					],
				},
				close: {
					option: 'Close a socket: socket.destroy()',
					steps: [
						{ text: 'An I/O callback in poll, here the one for a new connection, calls socket.destroy(). libuv stops watching the socket at once, but its memory cannot be freed yet. To compare the order, the same callback also queues a setImmediate() and a setTimeout(…, 0).', value: 'closing' },
						{ text: 'check runs a setImmediate() queued in the same callback. Measured: it ran before the \'close\' event, in all 5 runs.', value: 'still closing' },
						{ text: 'close: libuv calls the callback for the finished close, and Node.js emits the socket’s \'close\' event here. Only now may the memory be freed. Measured: \'close\' came after setImmediate() and before a setTimeout(…, 0) queued with it.', value: '\'close\' event' },
					],
				},
			},
		},
		threadPool: {
			label: 'The thread pool queue: six jobs and a pool of a size you choose',
			poolSize: 'Pool size',
			run: 'Run 6 jobs',
			waiting: 'Waiting',
			threads: 'Threads',
			thread: 'Thread {n}',
			done: 'Done',
			job: 'Job {n}',
			clock: 'Simulated time: {ms} ms',
			idle: 'asleep',
			ready: 'Choose a pool size, then run the six jobs.',
			summary: (threads, waited, ms) =>
				waited > 0
					? `${threads} ${threads === 1 ? 'thread' : 'threads'}: ${waited} of the 6 jobs waited in the queue for a free thread, the same wait that held up fs.readFile() in part 1. All finished after about ${ms} ms.`
					: `${threads} threads: no job waited, so all six finished after about ${ms} ms, sooner than with four threads, although jobs took up to about 100 ms each instead of about 70.`,
		},
		blocking: {
			label: 'One slow loop stops everything: a 100\u00a0ms timer with and without a 600\u00a0ms loop',
			toggle: 'Add a 600\u00a0ms loop at 250\u00a0ms',
			axis: 'Time since start (ms). Each filled dot is one run of the timer callback.',
			busy: 'busy loop',
			gap: '650 ms gap',
			missed: 'Hollow dots: when the runs happened without the loop.',
			summaryOff: '12 runs, about 100 ms apart.',
			summaryOn: '7 runs. The run due at about 300 ms happens late, at 851 ms, because a timer callback can run only when the main thread is free again. The runs due at 400–800 ms never happen: setInterval() does not make up missed runs.',
		},
		slowServer: {
			label: 'Three ways one server gets slow: who is busy and who waits, before and after the fix',
			pickLabel: 'Symptom',
			lanes: { main: 'Main thread', pool: 'Thread pool', worker: 'Worker thread' },
			free: 'free',
			busy: (what, ms) => `${what}, ${ms < 1 ? 'under\u00a01' : ms}\u00a0ms`,
			row: (who, state) => `${who}: ${state}`,
			answered: (what, ms) => `${what}: took ${ms < 1 ? 'under\u00a01' : ms}\u00a0ms`,
			delay: (ms) => `Event loop delay: up to ${ms}\u00a0ms`,
			axis: 'Time since the first request (ms)',
			cases: {
				signup: {
					option: 'One request blocks all',
					work: 'matching the regular expression',
					victim: '/health request',
					fix: 'Apply the fix: rewrite the regular expression',
					before: 'One regular-expression match keeps the main thread busy for 3132 ms. The /health request, sent 50 ms after it, is handled only when the match ends. The event loop delay rises to 3137 ms, which says the problem is on the main thread.',
					after: 'After the rewrite, the same request is answered in 1 ms, and so is /health. The event loop delay is back to its quiet value of 11 ms.',
				},
				report: {
					option: 'A report blocks the rest',
					work: 'building the report',
					victim: '/health request',
					fix: 'Apply the fix: build the report on a worker thread',
					before: 'The report loop keeps the main thread busy for 506 ms, so the /health request sent 50 ms after it waits 455 ms. The event loop delay is 507 ms: the main thread again.',
					after: 'The report still takes 514 ms, but on a worker thread. The main thread stays free, so /health is answered in 1 ms.',
				},
				login: {
					option: 'Logins slow outgoing calls',
					work: 'hashing 8 passwords',
					victim: 'Host-name lookup',
					fix: 'Apply the fix: start Node.js with UV_THREADPOOL_SIZE=16',
					before: 'Eight password hashes fill the pool’s four threads. The host-name lookup, sent 50 ms after them, waits in the queue and takes 255 ms. The main thread is free and the event loop delay is only 13 ms: the problem is in the thread pool, not on the main thread.',
					after: 'With 16 pool threads, the eight hashes run at the same time and threads are left over. The lookup takes under 1 ms.',
				},
			},
		},
	},
	'zh-tw': {
		common: { back: '上一步', next: '下一步', play: '播放', reset: '從頭開始', step: '第 {current} 步，共 {total} 步', empty: '空', noScript: '這張圖需要 JavaScript 才能操作。' },
		callPath: {
			label: 'Node.js 呼叫經過的每一層',
			scenarioLabel: '呼叫',
			busyToggle: '讓執行緒池的四條執行緒都在跑 crypto.pbkdf2()',
			boxes: {
				js: '主執行緒',
				jsSub: '執行你的 JavaScript',
				api: 'Node.js API',
				apiSub: 'fs、http、dns、crypto、zlib、child_process',
				loop: 'libuv 事件迴圈',
				loopSub: '在主執行緒上：工作完成後執行 callback',
				pool: 'libuv 執行緒池',
				poolSub: '四條執行緒，做會卡住的工作',
				os: '作業系統',
				osSub: '做實際的 I/O，並告訴 libuv 什麼已就緒',
			},
			waiting: '等待空出執行緒',
			scenarios: [
				{
					id: 'file',
					option: '讀檔：fs.readFile()',
					steps: [
						{ text: '你的程式呼叫 fs.readFile()。呼叫立刻返回，主執行緒接著執行下一行。' },
						{ text: 'fs 把你的呼叫轉成給 libuv 的請求；替 Node.js 等待的，就是這個 C 函式庫。' },
						{
							text: 'libuv 把讀檔交給執行緒池的一條執行緒。檔案沒有像 socket 那樣靠得住的就緒通知，所以由這條執行緒發出會卡住的讀檔呼叫，等磁碟回應。',
							busy: '四條執行緒都在跑 crypto.pbkdf2()，所以讀檔在執行緒池的佇列裡排隊，等其中一條做完。',
						},
						{
							text: '讀檔完成，執行緒通知事件迴圈結果好了。',
							busy: '約 400 ms 時，第一個 pbkdf2() 做完，它的執行緒接手讀檔。讀檔本身很快，執行緒接著通知事件迴圈結果好了。',
						},
						{
							text: '事件迴圈在 poll 階段，於主執行緒上執行你的 callback。總共不到 1 ms。',
							busy: '事件迴圈在 poll 階段，於主執行緒上執行你的 callback。總共約 400 ms，也就是第一個 pbkdf2() 空出執行緒所花的時間。',
						},
					],
				},
				{
					id: 'ip',
					option: 'HTTP 請求（IP）：http.get(127.0.0.1)',
					steps: [
						{ text: '你的程式呼叫 http.get(\'http://127.0.0.1:…\')。呼叫立刻返回。' },
						{ text: 'http 請 libuv 開一條 TCP 連線。主機已經是 IP 位址，不用查詢。' },
						{
							text: 'libuv 把 socket 交給作業系統，有資料進來時作業系統會通知。這樣不必派執行緒專門等它，所以不用執行緒池。',
							busy: 'libuv 把 socket 交給作業系統，有資料進來時作業系統會通知。這樣不必派執行緒專門等它，所以執行緒池忙不忙都沒有影響。',
						},
						{ text: '事件迴圈在 poll 階段問作業系統哪些 socket 已就緒。回應已經到了。' },
						{ text: '事件迴圈執行你的回應 callback。總共約 6 ms，執行緒池忙不忙都一樣。' },
					],
				},
				{
					id: 'name',
					option: 'HTTP 請求（主機名稱）：http.get(localhost)',
					steps: [
						{ text: '你的程式呼叫 http.get(\'http://localhost:…\')。呼叫立刻返回。' },
						{
							text: '連線之前，Node.js 要先用 dns.lookup() 把 localhost 這個名稱轉成 IP 位址。它呼叫系統函式 getaddrinfo()，這個函式會卡住，所以在執行緒池裡跑。',
							busy: 'dns.lookup() 得先把 localhost 轉成 IP 位址。它呼叫的 getaddrinfo() 會卡住，需要一條執行緒，而四條都在忙，所以查詢要排隊。',
						},
						{
							text: '執行緒傳回位址，libuv 接著把 socket 交給作業系統，和 127.0.0.1 的情況一樣。',
							busy: '約 400 ms 時，第一個 pbkdf2() 做完，空出的執行緒查好名稱、傳回位址。libuv 接著把 socket 交給作業系統，和 127.0.0.1 的情況一樣。',
						},
						{ text: '事件迴圈在 poll 階段問作業系統哪些 socket 已就緒。回應已經到了。' },
						{
							text: '事件迴圈執行你的回應 callback。總共約 8 ms。',
							busy: '事件迴圈執行你的回應 callback。總共約 400 ms。連線本身很快，時間花在等執行緒來查名稱。',
						},
					],
				},
				{
					id: 'server',
					option: 'HTTP 伺服器收請求：server.listen()',
					steps: [
						{ text: '你的程式呼叫 server.listen()。呼叫立刻返回，你的程式不必等任何用戶端。' },
						{
							text: 'http 向 libuv 要一個監聽用的 socket，libuv 把它交給作業系統。作業系統負責接受連線，並把資料留著，等 Node.js 來讀。沒有執行緒專門等它。',
							busy: 'http 向 libuv 要一個監聽用的 socket，libuv 把它交給作業系統。作業系統負責接受連線，並把資料留著，等 Node.js 來讀。沒有執行緒專門等它，所以執行緒池忙不忙都沒關係。',
						},
						{ text: '用戶端送來請求。事件迴圈在 poll 階段從作業系統得知有資料進來。' },
						{ text: '事件迴圈執行你的請求處理函式。實測：從啟動 curl 用戶端算起約 14 ms，執行緒池忙不忙都一樣。' },
					],
				},
				{
					id: 'resolve',
					option: '向 DNS 伺服器查名稱：dns.resolve4()',
					steps: [
						{ text: '你的程式呼叫 dns.resolve4(\'example.com\')。呼叫立刻返回。' },
						{ text: '和 dns.lookup() 不同，dns.resolve4() 不呼叫系統的解析器，而是用 Node.js 內建的 DNS 用戶端，透過 socket 直接向 DNS 伺服器查詢。它不讀 /etc/hosts，所以不能直接取代 dns.lookup()。' },
						{
							text: '作業系統在那個 socket 上等回覆。沒有執行緒專門等它。',
							busy: '作業系統在那個 socket 上等回覆。沒有執行緒專門等它，所以執行緒池忙不忙都沒關係。',
						},
						{ text: '事件迴圈在 poll 階段得知回覆到了。' },
						{ text: '事件迴圈執行你的 callback。實測：約 6 ms，執行緒池忙不忙都一樣；時間大概多半花在往返 DNS 伺服器。' },
					],
				},
				{
					id: 'spawn',
					option: '執行另一個程式：child_process.spawn()',
					steps: [
						{ text: '你的程式呼叫 child_process.spawn(\'echo\')。它立刻傳回一個 ChildProcess 物件。' },
						{ text: 'libuv 請作業系統啟動這個程式，並把程式的輸出接到一條管線（pipe）。啟動很快，所以這一步就在呼叫裡、在主執行緒上完成。' },
						{
							text: '程式以另一個行程執行。作業系統替 libuv 看著管線和這個行程，沒有執行緒專門等它。',
							busy: '程式以另一個行程執行。作業系統替 libuv 看著管線和這個行程，沒有執行緒專門等它，所以執行緒池忙不忙都沒關係。',
						},
						{ text: '事件迴圈在 poll 階段得知有輸出進來，而且程式已經結束。' },
						{ text: '事件迴圈執行你的 \'close\' callback。實測：約 4 ms，執行緒池忙不忙都一樣。' },
					],
				},
				{
					id: 'watch',
					option: '監看檔案變動：fs.watch()',
					steps: [
						{ text: '你的程式對一個資料夾呼叫 fs.watch()。呼叫立刻傳回一個監看器。' },
						{ text: 'fs 請 libuv 監看這個資料夾。fs.watch() 把監看交給作業系統，所以它和大多數 fs 函式不同，不使用執行緒池。' },
						{
							text: '作業系統替你看著資料夾（macOS 上是 FSEvents，Linux 上是 inotify），沒有執行緒池的執行緒在等。',
							busy: '作業系統替你看著資料夾（macOS 上是 FSEvents，Linux 上是 inotify），沒有執行緒池的執行緒在等，所以執行緒池忙不忙都沒關係。',
						},
						{ text: '資料夾裡有檔案被寫入。事件迴圈在 poll 階段得知這個變動。' },
						{ text: '事件迴圈執行你的 callback。實測：寫入後約 11 ms，執行緒池忙不忙都一樣。' },
					],
				},
				{
					id: 'signal',
					option: '接收系統訊號：process.on(\'SIGINT\')',
					steps: [
						{ text: '你的程式呼叫 process.on(\'SIGINT\', cb)，之後按 Ctrl+C 不會結束程式，而是呼叫 cb。' },
						{ text: 'libuv 裝上一個訊號處理函式。訊號可能在任何時刻插進來，所以處理函式幾乎什麼都不做，只往事件迴圈監看的一條管線寫一則簡短的訊息。' },
						{
							text: '你按下 Ctrl+C。作業系統送出訊號，處理函式寫下那則訊息。',
							busy: '你按下 Ctrl+C。作業系統送出訊號，處理函式寫下那則訊息。執行緒池完全沒有參與。',
						},
						{ text: '事件迴圈在 poll 階段發現管線裡的訊息。' },
						{ text: '事件迴圈像執行其他 callback 一樣執行你的 callback。實測（由另一個行程送出訊號）：約 4 ms，執行緒池忙不忙都一樣。' },
					],
				},
				{
					id: 'timer',
					option: '計時：setTimeout()',
					steps: [
						{ text: '你的程式呼叫 setTimeout(cb, 10)。呼叫立刻返回。' },
						{ text: '計時器放進事件迴圈自己的清單。不必派執行緒專門等它，也不需要作業系統通知：時間由事件迴圈自己算。' },
						{
							text: '沒有別的事可做，事件迴圈在 poll 睡著，但最多只睡到計時器到期；它怎麼算出這個時間，見第三篇。',
							busy: '沒有別的事可做，事件迴圈在 poll 睡著，但最多只睡到計時器到期；它怎麼算出這個時間，見第三篇。執行緒池完全沒有參與。',
						},
						{ text: '回到 timers 階段，事件迴圈執行你的 callback。實測：約 11 ms，執行緒池忙不忙都一樣。' },
					],
				},
				{
					id: 'random',
					option: '產生隨機位元組：crypto.randomBytes()',
					steps: [
						{ text: '你的程式呼叫 crypto.randomBytes(16, cb)。呼叫立刻返回。' },
						{
							text: 'crypto 把這件工作交給執行緒池的一條執行緒，因為產生大量隨機資料可能要花一些時間。',
							busy: '執行緒池的四條執行緒都在跑 crypto.pbkdf2()，所以這件工作在執行緒池的佇列裡等，直到其中一條做完。',
						},
						{
							text: '一條執行緒產生這些位元組，通知事件迴圈結果好了。',
							busy: '第一個 pbkdf2() 做完後，空出的執行緒接手產生位元組，不到 1 ms 就做完，通知事件迴圈結果好了。',
						},
						{
							text: '事件迴圈在 poll 階段執行你的 callback。總共不到 1 ms。',
							busy: '事件迴圈在 poll 階段執行你的 callback。總共約 380 ms，幾乎全花在等執行緒。',
						},
					],
				},
				{
					id: 'gzip',
					option: '壓縮：zlib.gzip()',
					steps: [
						{ text: '你的程式呼叫 zlib.gzip(data, cb)。呼叫立刻返回。' },
						{
							text: 'zlib 把壓縮交給執行緒池的一條執行緒：壓縮純粹是 CPU 運算，放在主執行緒上會讓其他事都得等。',
							busy: '執行緒池的四條執行緒都在跑 crypto.pbkdf2()，所以壓縮在執行緒池的佇列裡等。',
						},
						{
							text: '一條執行緒把資料壓縮好，通知事件迴圈結果好了。',
							busy: '第一個 pbkdf2() 做完後，空出的執行緒接手壓縮，通知事件迴圈結果好了。',
						},
						{
							text: '事件迴圈在 poll 階段執行你的 callback。總共約 2 ms。',
							busy: '事件迴圈在 poll 階段執行你的 callback。總共約 390 ms。',
						},
					],
				},
				{
					id: 'readSync',
					option: '同步讀檔：fs.readFileSync()',
					steps: [
						{ text: '你的程式呼叫 fs.readFileSync()。它和 fs.readFile() 不同，檔案讀完才返回。' },
						{ text: 'fs 直接在主執行緒上發出會卡住的讀取呼叫，不經過執行緒池。' },
						{
							text: '作業系統讀檔時，主執行緒就在那裡等。在它返回之前，你的程式什麼都不能做：沒有 callback，也沒有計時器。',
							busy: '作業系統讀檔時，主執行緒就在那裡等。在它返回之前，你的程式什麼都不能做。執行緒池忙不忙都沒關係，因為這次讀取根本不經過它。',
						},
						{ text: '檔案內容直接當成傳回值，沒有 callback，也不經過事件迴圈。實測：系統已經快取的小檔案約 0.1 ms。require() 也是這樣讀檔的。' },
					],
				},
				{
					id: 'json',
					option: '純 JavaScript 計算：JSON.parse()',
					steps: [
						{ text: '你的程式對 10 MB 的文字呼叫 JSON.parse()。解析純粹是計算：不經過 Node.js API，不經過 libuv，也沒有要等的東西。' },
						{
							text: '所以它從頭到尾都在主執行緒上執行。實測：約 42 ms。這段時間裡沒有任何 callback 能執行，連 I/O 已經完成的也不行；第五篇會看到這有多大的代價。',
							busy: '所以它從頭到尾都在主執行緒上執行。實測：執行緒池忙碌時約 44 ms，幾乎不變，因為 pbkdf2() 在其他執行緒上跑。這段時間裡沒有任何 callback 能執行；第五篇會看到這有多大的代價。',
						},
					],
				},
			],
		},
		eventLoop: {
			label: 'callback 的執行順序，一步一步看',
			phasesLabel: '事件迴圈的階段（粉紅色：主執行緒現在在這裡）',
			queues: { tick: 'nextTick 佇列', micro: '微任務佇列（promise）', timers: 'timers（setTimeout）', check: 'check 佇列（setImmediate）' },
			output: '主控台輸出',
			steps: [
				'主程式從上往下執行。fs.readFile() 把讀檔交給執行緒池後就返回。主程式跑完，事件迴圈開始運作。',
				'在 poll 階段，讀檔已經完成，所以事件迴圈執行 readFile 的 callback。',
				'setTimeout(…, 0) 排定一個計時器：延遲一段時間再執行。延遲 0 會被當成 1 ms。',
				'setImmediate() 把 callback 排進 check 階段：等事件迴圈處理完已就緒的 I/O 再執行。',
				'這個 promise 已經 resolve，所以 .then() 把 callback 放進微任務佇列：這個 readFile callback 一結束就執行。',
				'process.nextTick() 把 callback 放進 nextTick 佇列：這個 readFile callback 一結束就執行，比 promise 還早。',
				'console.log() 立刻執行，印出 callback。',
				'readFile 的 callback 結束。在其他事情之前，Node.js 先清空 nextTick 佇列：第 7 行的 callback 印出 nextTick。',
				'接著清空微任務佇列：第 6 行的 callback 印出 promise。每個 callback 結束後都會這樣做，不是每個階段才做一次。',
				'poll 階段結束，事件迴圈進入 check 階段，執行第 5 行的 callback，印出 immediate。',
				'close 階段沒有事要做。等 1 ms 一到，第 4 行的計時器就在 timers 階段執行，所以 timeout 最後印出。',
				'沒有東西要等了，程式結束。順序是：callback、nextTick、promise、immediate、timeout。',
			],
		},
		loopTurn: {
			label: '主執行緒走一輪事件迴圈，以及各種工作落在哪個階段',
			ringLabel: '事件迴圈畫成一個圈：timers、pending、idle/prepare、poll、check、close，再回到 timers。poll 外面有一圈虛線。',
			legend: [
				'粉紅色的階段：主執行緒現在在這裡。',
				'沒有粉紅色：主執行緒還在跑主程式，還沒進入事件迴圈。',
				'虛線框：poll，唯一會停下來等的階段。虛線變粉紅：主執行緒正在 poll 裡睡。',
				'timers 之後的箭頭變淡：什麼都不剩，事件迴圈走完 timers 就結束。',
			],
			exampleLabel: '範例',
			phasesCenter: '主執行緒在這一步執行',
			jobCenter: '這個工作現在',
			examples: {
				phases: {
					option: '各階段的用途',
					steps: [
						{ text: 'timers 執行已到期的計時器。先處理完它們，事件迴圈才知道下一個計時器何時到期，這個時間就是 poll 最多能睡多久。', value: '到期的計時器' },
						{ text: 'pending 執行 libuv 延後的少數 I/O callback，例如一開始就失敗的連線。就算結果當下就知道，libuv 也不在你呼叫的函式裡直接執行 callback，而是留到之後，所以 callback 一定是非同步的。', value: '延後的 I/O callback' },
						{ text: 'idle 和 prepare 是 libuv 在 poll 之前的兩個內部步驟，你的程式用不到。idle 只是這一步的名字，不代表主執行緒閒著；Node.js 拿它做什麼，見範例 setImmediate()。', value: 'libuv 的內部步驟' },
						{ text: 'poll 是事件迴圈唯一可能停下來等的地方。需要等時，主執行緒在這裡睡，直到執行緒池或作業系統（I/O 是它們做的）通知有 I/O 完成，或時間到；醒來後執行對應的 callback。要不要等、最多等多久，進來之前就算好了，見其他範例。', value: 'I/O callback（先等通知）' },
						{ text: 'check 執行 setImmediate() 的 callback。它緊接在 poll 之後，所以 setImmediate() 的意思其實是「這批 I/O 一處理完就執行」。', value: 'setImmediate() 的 callback' },
						{ text: 'close 執行關閉時的 callback，例如 socket 的 \'close\' 事件。接著回到 timers；timers 之後如果什麼都不剩，事件迴圈就結束。', value: '關閉時的 callback' },
					],
				},
				timer: {
					option: '計時：setTimeout(cb, 100)',
					steps: [
						{ text: '主程式呼叫 setTimeout(cb, 100)。libuv 記下這個計時器和它的到期時間；callback 還不執行，主程式繼續跑完。', value: '100 ms 後到期' },
						{ text: '第一輪：計時器還沒到期，timers 沒有東西可執行。pending、idle/prepare 也沒有這個工作的事。', value: '還沒到期' },
						{ text: '沒有 I/O 要處理。進 poll 之前，libuv 算出最近的計時器還有約 100 ms，所以 poll 最多睡這麼久：不會睡過頭，也不占 CPU。', value: '等到期' },
						{ text: 'poll 醒來，經過 check、close，回到 timers：計時器到期，callback 在這裡執行。沒有剩下的工作，事件迴圈結束，程式退出。實測：callback 在約 101 ms 時執行。', value: 'callback 執行，然後結束' },
					],
				},
				file: {
					option: '讀檔：fs.readFile(path, cb)',
					steps: [
						{ text: '主程式呼叫 fs.readFile()。讀檔會卡住執行緒，所以 Node.js 把它交給執行緒池，主執行緒繼續往下。', value: '在執行緒池' },
						{ text: 'timers、pending、idle/prepare 都沒事。檔案還沒讀完，也沒有計時器，所以 poll 沒有時間上限，一直睡到執行緒池通知完成。', value: '在執行緒池讀檔' },
						{ text: '讀完了：poll 醒來，在這裡執行你的 callback。讀小檔案時，一次 readFile() 其實是 4 個執行緒池工作（開檔、查大小、讀內容、關檔）：每完成一個，poll 都醒來讓 Node.js 發出下一個，最後一個完成才呼叫你的 callback。沒有剩下的工作，這一輪走完就結束。', value: 'callback 執行，然後結束' },
					],
				},
				server: {
					option: 'HTTP 伺服器：http.createServer(cb)',
					steps: [
						{ text: '主程式啟動伺服器。Node.js 把監聽的 socket 交給作業系統（macOS 上是 kqueue）看著，不必派執行緒專門等它。', value: '交給作業系統' },
						{ text: '沒有計時器，也沒有其他事：poll 沒有時間上限地等。沒有請求的伺服器就停在這裡，不占 CPU。', value: '等請求' },
						{ text: '請求到了：作業系統叫醒在 poll 睡的主執行緒，Node.js 讀出資料、解析 HTTP，在 poll 裡執行你的 callback。', value: 'callback 執行' },
						{ text: '伺服器還開著，所以事件迴圈不會結束：繞完一圈，又回到 poll 等下一個請求。', value: '等下一個請求' },
					],
				},
				immediate: {
					option: 'I/O 之後執行：setImmediate(cb)',
					steps: [
						{ text: '主程式呼叫 setImmediate()。callback 排進 check 的佇列，Node.js 同時在 idle 掛上一個空函式。', value: '在 check 佇列' },
						{ text: '這個空函式什麼都不做。用處是：只要 idle 掛著函式，libuv 就不讓 poll 睡。不然 poll 可能一直睡，check 裡的 callback 就得跟著等。', value: '還在 check 佇列' },
						{ text: 'poll 只看一眼有沒有已完成的 I/O，不睡：它的等待時間是 0。', value: '馬上輪到' },
						{ text: 'check 執行 callback，佇列空了，Node.js 把 idle 的空函式拿掉。沒有剩下的工作，這一輪走完就結束。實測：callback 在 0.13 ms 時執行。', value: 'callback 執行，然後結束' },
					],
				},
				close: {
					option: '關閉 socket：socket.destroy()',
					steps: [
						{ text: 'poll 裡的一個 I/O callback（這裡是新連線的 callback）呼叫 socket.destroy()。libuv 立刻停止看著這個 socket，但它的記憶體還不能釋放。為了比較順序，這個 callback 也排了一個 setImmediate() 和一個 setTimeout(…, 0)。', value: '關閉中' },
						{ text: 'check 執行同一個 callback 裡排的 setImmediate()。實測：5 次執行中，它每次都比 \'close\' 事件早。', value: '還在關閉中' },
						{ text: 'close：libuv 呼叫「關閉完成」的 callback，Node.js 在這裡發出 socket 的 \'close\' 事件，到這時記憶體才可以釋放。實測：\'close\' 在 setImmediate() 之後、同時排的 setTimeout(…, 0) 之前。', value: '\'close\' 事件' },
					],
				},
			},
		},
		threadPool: {
			label: '執行緒池的佇列：六個工作，執行緒池大小由你選',
			poolSize: '執行緒池大小',
			run: '執行 6 個工作',
			waiting: '排隊中',
			threads: '執行緒',
			thread: '執行緒 {n}',
			done: '完成',
			job: '工作 {n}',
			clock: '模擬時間：{ms} ms',
			idle: '睡著',
			ready: '選一個執行緒池大小，再執行六個工作。',
			summary: (threads, waited, ms) =>
				waited > 0
					? `${threads} 條執行緒：六個工作中有 ${waited} 個在佇列裡等待空出的執行緒，就是第一篇裡拖慢 fs.readFile() 的那種等待。約 ${ms} ms 後全部完成。`
					: `${threads} 條執行緒：沒有工作需要等，所以六個工作約 ${ms} ms 後全部完成，比四條執行緒時早，不過每個工作最多花到約 100 ms，而不是約 70 ms。`,
		},
		blocking: {
			label: '一個慢迴圈卡住所有事情：100\u00a0ms 計時器在有、沒有 600\u00a0ms 迴圈時的差別',
			toggle: '在 250\u00a0ms 加入一個 600\u00a0ms 的迴圈',
			axis: '開始後的時間（ms）。每個實心點是一次觸發。',
			busy: '忙碌迴圈',
			gap: '間隔 650 ms',
			missed: '空心點：沒有迴圈時，這幾次觸發發生的時間。',
			summaryOff: '12 次觸發，每次相隔約 100 ms。',
			summaryOn: '7 次觸發。原本約 300 ms 該觸發的那次延到 851 ms 才執行，因為計時器的 callback 要等主執行緒空下來才能跑。400–800 ms 該觸發的那幾次則完全沒有發生：setInterval() 不會補跑錯過的次數。',
		},
		slowServer: {
			label: '同一個伺服器的三種變慢：誰在忙、誰在等，修正前後的差別',
			pickLabel: '症狀',
			lanes: { main: '主執行緒', pool: '執行緒池', worker: 'worker 執行緒' },
			free: '空閒',
			busy: (what, ms) => `${what}，${ms < 1 ? '不到\u00a01' : ms}\u00a0ms`,
			row: (who, state) => `${who}：${state}`,
			answered: (what, ms) => `${what}：花了${ms < 1 ? '不到\u00a01' : ` ${ms}`}\u00a0ms`,
			delay: (ms) => `事件迴圈延遲：最高 ${ms}\u00a0ms`,
			axis: '第一個請求送出後的時間（ms）',
			cases: {
				signup: {
					option: '一個請求卡住整台伺服器',
					work: '比對正規表示式',
					victim: '/health 請求',
					fix: '套用修正：改寫正規表示式',
					before: '一次正規表示式比對占住主執行緒 3132 ms。晚 50 ms 送出的 /health 請求，要等比對結束才被處理。事件迴圈延遲升到 3137 ms，表示問題在主執行緒。',
					after: '改寫後，同一個請求 1 ms 就收到回應，/health 也是。事件迴圈延遲回到平靜時的 11 ms。',
				},
				report: {
					option: '產生報表時其他請求變慢',
					work: '產生報表',
					victim: '/health 請求',
					fix: '套用修正：在 worker 執行緒上產生報表',
					before: '產生報表的迴圈占住主執行緒 506 ms，晚 50 ms 送出的 /health 請求等了 455 ms。事件迴圈延遲是 507 ms：問題同樣在主執行緒。',
					after: '報表還是要算 514 ms，但改在 worker 執行緒上算。主執行緒空著，所以 /health 1 ms 就收到回應。',
				},
				login: {
					option: '登入尖峰時對外請求變慢',
					work: '計算 8 個密碼雜湊',
					victim: '查主機名稱',
					fix: '套用修正：用 UV_THREADPOOL_SIZE=16 啟動 Node.js',
					before: '八個密碼雜湊占滿執行緒池的四條執行緒。晚 50 ms 送出的主機名稱查詢在佇列裡等，花了 255 ms。主執行緒空著，事件迴圈延遲只有 13 ms：問題不在主執行緒，在執行緒池。',
					after: '執行緒池有 16 條執行緒時，八個雜湊同時計算，還有執行緒空著。查主機名稱不到 1 ms 就完成。',
				},
			},
		},
	},
	'zh-cn': {
		common: { back: '上一步', next: '下一步', play: '播放', reset: '从头开始', step: '第 {current} 步，共 {total} 步', empty: '空', noScript: '这张图需要 JavaScript 才能操作。' },
		callPath: {
			label: 'Node.js 调用经过的每一层',
			scenarioLabel: '调用',
			busyToggle: '让线程池的四个线程都在跑 crypto.pbkdf2()',
			boxes: {
				js: '主线程',
				jsSub: '执行你的 JavaScript',
				api: 'Node.js API',
				apiSub: 'fs、http、dns、crypto、zlib、child_process',
				loop: 'libuv 事件循环',
				loopSub: '在主线程上：工作完成后执行回调',
				pool: 'libuv 线程池',
				poolSub: '四个线程，做会阻塞的工作',
				os: '操作系统',
				osSub: '做实际的 I/O，并告诉 libuv 什么已就绪',
			},
			waiting: '等待空出的线程',
			scenarios: [
				{
					id: 'file',
					option: '读文件：fs.readFile()',
					steps: [
						{ text: '你的代码调用 fs.readFile()。调用立即返回，主线程接着执行下一行。' },
						{ text: 'fs 把你的调用转成给 libuv 的请求；替 Node.js 等待的，就是这个 C 库。' },
						{
							text: 'libuv 把读文件交给线程池的一个线程。文件没有像 socket 那样靠得住的就绪通知，所以由这个线程发起会阻塞的读调用，等待磁盘返回。',
							busy: '四个线程都在跑 crypto.pbkdf2()，所以读文件在线程池的队列里排队，等其中一个做完。',
						},
						{
							text: '读取完成，线程通知事件循环结果已经就绪。',
							busy: '约 400 ms 时，第一个 pbkdf2() 完成，它的线程接手读文件。读取本身很快，线程接着通知事件循环结果已经就绪。',
						},
						{
							text: '事件循环在 poll 阶段，在主线程上执行你的回调。总共不到 1 ms。',
							busy: '事件循环在 poll 阶段，在主线程上执行你的回调。总共约 400 ms，也就是第一个 pbkdf2() 空出线程所花的时间。',
						},
					],
				},
				{
					id: 'ip',
					option: 'HTTP 请求（IP）：http.get(127.0.0.1)',
					steps: [
						{ text: '你的代码调用 http.get(\'http://127.0.0.1:…\')。调用立即返回。' },
						{ text: 'http 请 libuv 建立一个 TCP 连接。主机已经是 IP 地址，不需要查询。' },
						{
							text: 'libuv 把 socket 交给操作系统，有数据到达时操作系统会通知。这样不必派线程专门等它，所以不用线程池。',
							busy: 'libuv 把 socket 交给操作系统，有数据到达时操作系统会通知。这样不必派线程专门等它，所以线程池忙不忙都没有影响。',
						},
						{ text: '事件循环在 poll 阶段询问操作系统哪些 socket 已就绪。响应已经到达。' },
						{ text: '事件循环执行你的响应回调。总共约 6 ms，线程池忙不忙都一样。' },
					],
				},
				{
					id: 'name',
					option: 'HTTP 请求（主机名）：http.get(localhost)',
					steps: [
						{ text: '你的代码调用 http.get(\'http://localhost:…\')。调用立即返回。' },
						{
							text: '连接之前，Node.js 要先用 dns.lookup() 把 localhost 这个主机名转成 IP 地址。它调用系统函数 getaddrinfo()，这个函数会阻塞，所以在线程池里执行。',
							busy: 'dns.lookup() 得先把 localhost 转成 IP 地址。它调用的 getaddrinfo() 会阻塞，需要一个线程，而四个线程都在忙，所以查询要排队。',
						},
						{
							text: '线程返回地址，libuv 接着把 socket 交给操作系统，和 127.0.0.1 的情况一样。',
							busy: '约 400 ms 时，第一个 pbkdf2() 完成，空出的线程查好主机名、返回地址。libuv 接着把 socket 交给操作系统，和 127.0.0.1 的情况一样。',
						},
						{ text: '事件循环在 poll 阶段询问操作系统哪些 socket 已就绪。响应已经到达。' },
						{
							text: '事件循环执行你的响应回调。总共约 8 ms。',
							busy: '事件循环执行你的响应回调。总共约 400 ms。连接本身很快，时间花在等线程查询主机名上。',
						},
					],
				},
				{
					id: 'server',
					option: 'HTTP 服务器接收请求：server.listen()',
					steps: [
						{ text: '你的代码调用 server.listen()。调用立即返回，你的代码不必等任何客户端。' },
						{
							text: 'http 向 libuv 要一个监听用的 socket，libuv 把它交给操作系统。操作系统负责接受连接，并把数据留着，等 Node.js 来读。没有线程专门等它。',
							busy: 'http 向 libuv 要一个监听用的 socket，libuv 把它交给操作系统。操作系统负责接受连接，并把数据留着，等 Node.js 来读。没有线程专门等它，所以线程池忙不忙都没关系。',
						},
						{ text: '客户端发来请求。事件循环在 poll 阶段从操作系统得知有数据进来。' },
						{ text: '事件循环执行你的请求处理函数。实测：从启动 curl 客户端算起约 14 ms，线程池忙不忙都一样。' },
					],
				},
				{
					id: 'resolve',
					option: '向 DNS 服务器查询主机名：dns.resolve4()',
					steps: [
						{ text: '你的代码调用 dns.resolve4(\'example.com\')。调用立即返回。' },
						{ text: '和 dns.lookup() 不同，dns.resolve4() 不调用系统的解析器，而是用 Node.js 内置的 DNS 客户端，通过 socket 直接向 DNS 服务器查询。它不读 /etc/hosts，所以不能直接替代 dns.lookup()。' },
						{
							text: '操作系统在那个 socket 上等回复。没有线程专门等它。',
							busy: '操作系统在那个 socket 上等回复。没有线程专门等它，所以线程池忙不忙都没关系。',
						},
						{ text: '事件循环在 poll 阶段得知回复到了。' },
						{ text: '事件循环执行你的回调。实测：约 6 ms，线程池忙不忙都一样；时间大概多半花在往返 DNS 服务器。' },
					],
				},
				{
					id: 'spawn',
					option: '运行另一个程序：child_process.spawn()',
					steps: [
						{ text: '你的代码调用 child_process.spawn(\'echo\')。它立即返回一个 ChildProcess 对象。' },
						{ text: 'libuv 请操作系统启动这个程序，并把程序的输出接到一条管道（pipe）。启动很快，所以这一步就在调用里、在主线程上完成。' },
						{
							text: '程序以另一个进程运行。操作系统替 libuv 盯着管道和这个进程，没有线程专门等它。',
							busy: '程序以另一个进程运行。操作系统替 libuv 盯着管道和这个进程，没有线程专门等它，所以线程池忙不忙都没关系。',
						},
						{ text: '事件循环在 poll 阶段得知有输出进来，而且程序已经结束。' },
						{ text: '事件循环执行你的 \'close\' 回调。实测：约 4 ms，线程池忙不忙都一样。' },
					],
				},
				{
					id: 'watch',
					option: '监视文件变动：fs.watch()',
					steps: [
						{ text: '你的代码对一个文件夹调用 fs.watch()。调用立即返回一个监视器。' },
						{ text: 'fs 请 libuv 监视这个文件夹。fs.watch() 把监视交给操作系统，所以它和大多数 fs 函数不同，不使用线程池。' },
						{
							text: '操作系统替你盯着文件夹（macOS 上是 FSEvents，Linux 上是 inotify），没有线程池的线程在等。',
							busy: '操作系统替你盯着文件夹（macOS 上是 FSEvents，Linux 上是 inotify），没有线程池的线程在等，所以线程池忙不忙都没关系。',
						},
						{ text: '文件夹里有文件被写入。事件循环在 poll 阶段得知这个变动。' },
						{ text: '事件循环执行你的回调。实测：写入后约 11 ms，线程池忙不忙都一样。' },
					],
				},
				{
					id: 'signal',
					option: '接收系统信号：process.on(\'SIGINT\')',
					steps: [
						{ text: '你的代码调用 process.on(\'SIGINT\', cb)，之后按 Ctrl+C 不会结束程序，而是调用 cb。' },
						{ text: 'libuv 装上一个信号处理函数。信号可能在任何时刻插进来，所以处理函数几乎什么都不做，只往事件循环监视的一条管道写一条简短的消息。' },
						{
							text: '你按下 Ctrl+C。操作系统发出信号，处理函数写下那条消息。',
							busy: '你按下 Ctrl+C。操作系统发出信号，处理函数写下那条消息。线程池完全没有参与。',
						},
						{ text: '事件循环在 poll 阶段发现管道里的消息。' },
						{ text: '事件循环像执行其他回调一样执行你的回调。实测（由另一个进程发出信号）：约 4 ms，线程池忙不忙都一样。' },
					],
				},
				{
					id: 'timer',
					option: '计时：setTimeout()',
					steps: [
						{ text: '你的代码调用 setTimeout(cb, 10)。调用立即返回。' },
						{ text: '定时器放进事件循环自己的列表。不必派线程专门等它，也不需要操作系统通知：时间由事件循环自己算。' },
						{
							text: '没有别的事可做，事件循环在 poll 睡着，但最多只睡到定时器到期；它怎么算出这个时间，见第三篇。',
							busy: '没有别的事可做，事件循环在 poll 睡着，但最多只睡到定时器到期；它怎么算出这个时间，见第三篇。线程池完全没有参与。',
						},
						{ text: '回到 timers 阶段，事件循环执行你的回调。实测：约 11 ms，线程池忙不忙都一样。' },
					],
				},
				{
					id: 'random',
					option: '生成随机字节：crypto.randomBytes()',
					steps: [
						{ text: '你的代码调用 crypto.randomBytes(16, cb)。调用立即返回。' },
						{
							text: 'crypto 把这个任务交给线程池的一个线程，因为生成大量随机数据可能要花一些时间。',
							busy: '线程池的四个线程都在跑 crypto.pbkdf2()，所以这个任务在线程池的队列里等，直到其中一个完成。',
						},
						{
							text: '一个线程生成这些字节，通知事件循环结果好了。',
							busy: '第一个 pbkdf2() 完成后，空出的线程接手生成字节，不到 1 ms 就完成，通知事件循环结果好了。',
						},
						{
							text: '事件循环在 poll 阶段执行你的回调。总共不到 1 ms。',
							busy: '事件循环在 poll 阶段执行你的回调。总共约 380 ms，几乎全花在等线程上。',
						},
					],
				},
				{
					id: 'gzip',
					option: '压缩：zlib.gzip()',
					steps: [
						{ text: '你的代码调用 zlib.gzip(data, cb)。调用立即返回。' },
						{
							text: 'zlib 把压缩交给线程池的一个线程：压缩纯粹是 CPU 运算，放在主线程上会让其他事都得等。',
							busy: '线程池的四个线程都在跑 crypto.pbkdf2()，所以压缩在线程池的队列里等。',
						},
						{
							text: '一个线程把数据压缩好，通知事件循环结果好了。',
							busy: '第一个 pbkdf2() 完成后，空出的线程接手压缩，通知事件循环结果好了。',
						},
						{
							text: '事件循环在 poll 阶段执行你的回调。总共约 2 ms。',
							busy: '事件循环在 poll 阶段执行你的回调。总共约 390 ms。',
						},
					],
				},
				{
					id: 'readSync',
					option: '同步读文件：fs.readFileSync()',
					steps: [
						{ text: '你的代码调用 fs.readFileSync()。它和 fs.readFile() 不同，文件读完才返回。' },
						{ text: 'fs 直接在主线程上发出会阻塞的读取调用，不经过线程池。' },
						{
							text: '操作系统读文件时，主线程就在那里等。在它返回之前，你的程序什么都不能做：没有回调，也没有定时器。',
							busy: '操作系统读文件时，主线程就在那里等。在它返回之前，你的程序什么都不能做。线程池忙不忙都没关系，因为这次读取根本不经过它。',
						},
						{ text: '文件内容直接作为返回值，没有回调，也不经过事件循环。实测：系统已经缓存的小文件约 0.1 ms。require() 也是这样读文件的。' },
					],
				},
				{
					id: 'json',
					option: '纯 JavaScript 计算：JSON.parse()',
					steps: [
						{ text: '你的代码对 10 MB 的文本调用 JSON.parse()。解析纯粹是计算：不经过 Node.js API，不经过 libuv，也没有要等的东西。' },
						{
							text: '所以它从头到尾都在主线程上执行。实测：约 42 ms。这段时间里没有任何回调能执行，连 I/O 已经完成的也不行；第五篇会看到这有多大的代价。',
							busy: '所以它从头到尾都在主线程上执行。实测：线程池繁忙时约 44 ms，几乎不变，因为 pbkdf2() 在其他线程上跑。这段时间里没有任何回调能执行；第五篇会看到这有多大的代价。',
						},
					],
				},
			],
		},
		eventLoop: {
			label: '回调的执行顺序，一步一步看',
			phasesLabel: '事件循环的阶段（粉红色：主线程现在在这里）',
			queues: { tick: 'nextTick 队列', micro: '微任务队列（promise）', timers: 'timers（setTimeout）', check: 'check 队列（setImmediate）' },
			output: '控制台输出',
			steps: [
				'主脚本从上到下执行。fs.readFile() 把读文件交给线程池后就返回。主脚本执行完，事件循环开始运转。',
				'在 poll 阶段，读文件已经完成，所以事件循环执行 readFile 的回调。',
				'setTimeout(…, 0) 安排一个定时器：延迟一段时间再执行。延迟 0 会被当作 1 ms。',
				'setImmediate() 把回调排进 check 阶段：等事件循环处理完已就绪的 I/O 再执行。',
				'这个 promise 已经 resolve，所以 .then() 把回调放进微任务队列：这个 readFile 回调一结束就执行。',
				'process.nextTick() 把回调放进 nextTick 队列：这个 readFile 回调一结束就执行，比 promise 还早。',
				'console.log() 立即执行，打印 callback。',
				'readFile 的回调返回。在其他事情之前，Node.js 先清空 nextTick 队列：第 7 行的回调打印 nextTick。',
				'接着清空微任务队列：第 6 行的回调打印 promise。每个回调结束后都会这样做，而不是每个阶段才做一次。',
				'poll 阶段结束，事件循环进入 check 阶段，执行第 5 行的回调，打印 immediate。',
				'close 阶段没有事要做。等 1 ms 一到，第 4 行的定时器就在 timers 阶段执行，所以 timeout 最后打印。',
				'没有需要等待的东西了，进程退出。顺序是：callback、nextTick、promise、immediate、timeout。',
			],
		},
		loopTurn: {
			label: '主线程走一轮事件循环，以及各种任务落在哪个阶段',
			ringLabel: '事件循环画成一个圈：timers、pending、idle/prepare、poll、check、close，再回到 timers。poll 外面有一圈虚线。',
			legend: [
				'粉红色的阶段：主线程现在在这里。',
				'没有粉红色：主线程还在运行主脚本，还没进入事件循环。',
				'虚线框：poll，唯一会停下来等的阶段。虚线变粉红：主线程正在 poll 里睡。',
				'timers 之后的箭头变淡：什么都不剩，事件循环走完 timers 就结束。',
			],
			exampleLabel: '示例',
			phasesCenter: '主线程在这一步执行',
			jobCenter: '这个任务现在',
			examples: {
				phases: {
					option: '各阶段的用途',
					steps: [
						{ text: 'timers 执行已到期的定时器。先处理完它们，事件循环才知道下一个定时器何时到期，这个时间就是 poll 最多能睡多久。', value: '到期的定时器' },
						{ text: 'pending 执行 libuv 推迟的少数 I/O 回调，例如一开始就失败的连接。就算结果当下就知道，libuv 也不在你调用的函数里直接执行回调，而是留到之后，所以回调一定是异步的。', value: '推迟的 I/O 回调' },
						{ text: 'idle 和 prepare 是 libuv 在 poll 之前的两个内部步骤，你的代码用不到。idle 只是这一步的名字，不代表主线程空闲；Node.js 拿它做什么，见示例 setImmediate()。', value: 'libuv 的内部步骤' },
						{ text: 'poll 是事件循环唯一可能停下来等的地方。需要等时，主线程在这里睡，直到线程池或操作系统（I/O 是它们做的）通知有 I/O 完成，或时间到；醒来后执行对应的回调。要不要等、最多等多久，进来之前就算好了，见其他示例。', value: 'I/O 回调（先等通知）' },
						{ text: 'check 执行 setImmediate() 的回调。它紧接在 poll 之后，所以 setImmediate() 的意思其实是“这批 I/O 一处理完就执行”。', value: 'setImmediate() 的回调' },
						{ text: 'close 执行关闭时的回调，例如 socket 的 \'close\' 事件。接着回到 timers；timers 之后如果什么都不剩，事件循环就结束。', value: '关闭时的回调' },
					],
				},
				timer: {
					option: '计时：setTimeout(cb, 100)',
					steps: [
						{ text: '主脚本调用 setTimeout(cb, 100)。libuv 记下这个定时器和它的到期时间；回调还不执行，主脚本继续跑完。', value: '100 ms 后到期' },
						{ text: '第一轮：定时器还没到期，timers 没有东西可执行。pending、idle/prepare 也没有这个任务的事。', value: '还没到期' },
						{ text: '没有 I/O 要处理。进 poll 之前，libuv 算出最近的定时器还有约 100 ms，所以 poll 最多睡这么久：不会睡过头，也不占用 CPU。', value: '等到期' },
						{ text: 'poll 醒来，经过 check、close，回到 timers：定时器到期，回调在这里执行。没有剩下的任务，事件循环结束，进程退出。实测：回调在约 101 ms 时执行。', value: '回调执行，然后结束' },
					],
				},
				file: {
					option: '读文件：fs.readFile(path, cb)',
					steps: [
						{ text: '主脚本调用 fs.readFile()。读文件会阻塞线程，所以 Node.js 把它交给线程池，主线程继续往下。', value: '在线程池' },
						{ text: 'timers、pending、idle/prepare 都没事。文件还没读完，也没有定时器，所以 poll 没有时间上限，一直睡到线程池通知完成。', value: '在线程池读文件' },
						{ text: '读完了：poll 醒来，在这里执行你的回调。读小文件时，一次 readFile() 其实是 4 个线程池任务（打开文件、查大小、读内容、关闭文件）：每完成一个，poll 都醒来让 Node.js 发出下一个，最后一个完成才调用你的回调。没有剩下的任务，这一轮走完就结束。', value: '回调执行，然后结束' },
					],
				},
				server: {
					option: 'HTTP 服务器：http.createServer(cb)',
					steps: [
						{ text: '主脚本启动服务器。Node.js 把监听的 socket 交给操作系统（macOS 上是 kqueue）盯着，不必派线程专门等它。', value: '交给操作系统' },
						{ text: '没有定时器，也没有其他事：poll 没有时间上限地等。没有请求的服务器就停在这里，不占用 CPU。', value: '等请求' },
						{ text: '请求到了：操作系统唤醒在 poll 睡的主线程，Node.js 读出数据、解析 HTTP，在 poll 里执行你的回调。', value: '回调执行' },
						{ text: '服务器还开着，所以事件循环不会结束：绕完一圈，又回到 poll 等下一个请求。', value: '等下一个请求' },
					],
				},
				immediate: {
					option: 'I/O 之后执行：setImmediate(cb)',
					steps: [
						{ text: '主脚本调用 setImmediate()。回调排进 check 的队列，Node.js 同时在 idle 挂上一个空函数。', value: '在 check 队列' },
						{ text: '这个空函数什么都不做。用处是：只要 idle 挂着函数，libuv 就不让 poll 睡。不然 poll 可能一直睡，check 里的回调就得跟着等。', value: '还在 check 队列' },
						{ text: 'poll 只看一眼有没有已完成的 I/O，不睡：它的等待时间是 0。', value: '马上轮到' },
						{ text: 'check 执行回调，队列空了，Node.js 把 idle 的空函数拿掉。没有剩下的任务，这一轮走完就结束。实测：回调在 0.13 ms 时执行。', value: '回调执行，然后结束' },
					],
				},
				close: {
					option: '关闭 socket：socket.destroy()',
					steps: [
						{ text: 'poll 里的一个 I/O 回调（这里是新连接的回调）调用 socket.destroy()。libuv 立刻停止盯着这个 socket，但它的内存还不能释放。为了比较顺序，这个回调也排了一个 setImmediate() 和一个 setTimeout(…, 0)。', value: '关闭中' },
						{ text: 'check 执行同一个回调里排的 setImmediate()。实测：5 次运行中，它每次都比 \'close\' 事件早。', value: '还在关闭中' },
						{ text: 'close：libuv 调用“关闭完成”的回调，Node.js 在这里发出 socket 的 \'close\' 事件，到这时内存才可以释放。实测：\'close\' 在 setImmediate() 之后、同时排的 setTimeout(…, 0) 之前。', value: '\'close\' 事件' },
					],
				},
			},
		},
		threadPool: {
			label: '线程池的队列：六个任务，线程池大小由你选',
			poolSize: '线程池大小',
			run: '运行 6 个任务',
			waiting: '排队中',
			threads: '线程',
			thread: '线程 {n}',
			done: '完成',
			job: '任务 {n}',
			clock: '模拟时间：{ms} ms',
			idle: '睡眠',
			ready: '选一个线程池大小，再运行六个任务。',
			summary: (threads, waited, ms) =>
				waited > 0
					? `${threads} 个线程：六个任务中有 ${waited} 个在队列里等待空出的线程，就是第一篇里拖慢 fs.readFile() 的那种等待。约 ${ms} ms 后全部完成。`
					: `${threads} 个线程：没有任务需要等，所以六个任务约 ${ms} ms 后全部完成，比四个线程时早，不过每个任务最多花到约 100 ms，而不是约 70 ms。`,
		},
		blocking: {
			label: '一个慢循环阻塞所有事情：100\u00a0ms 定时器在有、没有 600\u00a0ms 循环时的区别',
			toggle: '在 250\u00a0ms 加入一个 600\u00a0ms 的循环',
			axis: '开始后的时间（ms）。每个实心点是一次触发。',
			busy: '忙循环',
			gap: '间隔 650 ms',
			missed: '空心点：没有循环时，这几次触发发生的时间。',
			summaryOff: '触发 12 次，每次间隔约 100 ms。',
			summaryOn: '触发 7 次。原本约 300 ms 应该触发的那次推迟到 851 ms 才执行，因为定时器的回调要等主线程空下来才能运行。400–800 ms 应该触发的那几次则根本没有发生：setInterval() 不会补跑错过的次数。',
		},
		slowServer: {
			label: '同一个服务器的三种变慢：谁在忙、谁在等，修正前后的差别',
			pickLabel: '症状',
			lanes: { main: '主线程', pool: '线程池', worker: 'worker 线程' },
			free: '空闲',
			busy: (what, ms) => `${what}，${ms < 1 ? '不到\u00a01' : ms}\u00a0ms`,
			row: (who, state) => `${who}：${state}`,
			answered: (what, ms) => `${what}：花了${ms < 1 ? '不到\u00a01' : ` ${ms}`}\u00a0ms`,
			delay: (ms) => `事件循环延迟：最高 ${ms}\u00a0ms`,
			axis: '第一个请求发出后的时间（ms）',
			cases: {
				signup: {
					option: '一个请求阻塞整台服务器',
					work: '匹配正则表达式',
					victim: '/health 请求',
					fix: '应用修正：改写正则表达式',
					before: '一次正则表达式匹配占住主线程 3132 ms。晚 50 ms 发出的 /health 请求，要等匹配结束才被处理。事件循环延迟升到 3137 ms，说明问题在主线程。',
					after: '改写后，同一个请求 1 ms 就收到响应，/health 也是。事件循环延迟回到平静时的 11 ms。',
				},
				report: {
					option: '生成报表时其他请求变慢',
					work: '生成报表',
					victim: '/health 请求',
					fix: '应用修正：在 worker 线程上生成报表',
					before: '生成报表的循环占住主线程 506 ms，晚 50 ms 发出的 /health 请求等了 455 ms。事件循环延迟是 507 ms：问题同样在主线程。',
					after: '报表还是要算 514 ms，但改在 worker 线程上算。主线程空着，所以 /health 1 ms 就收到响应。',
				},
				login: {
					option: '登录高峰时对外请求变慢',
					work: '计算 8 个密码哈希',
					victim: '查询主机名',
					fix: '应用修正：用 UV_THREADPOOL_SIZE=16 启动 Node.js',
					before: '八个密码哈希占满线程池的四个线程。晚 50 ms 发出的主机名查询在队列里等，花了 255 ms。主线程空着，事件循环延迟只有 13 ms：问题不在主线程，在线程池。',
					after: '线程池有 16 个线程时，八个哈希同时计算，还有线程空着。查询主机名不到 1 ms 就完成。',
				},
			},
		},
	},
};
