/** Browser helpers shared by the Node.js diagrams. */

/** Fill `{name}` placeholders, e.g. fill('Step {n}', { n: 2 }) is 'Step 2'. */
export const fill = (template: string, values: Record<string, string | number>) =>
	template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));

/** True when the reader asked the system for less motion. */
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A small rounded label; muted chips are for work that is only in the way. */
function chip(label: string, muted = false) {
	const element = document.createElement('span');
	element.className = muted ? 'nd-chip is-muted' : 'nd-chip';
	element.textContent = label;
	return element;
}

/**
 * Show `labels` as chips in `target`, or the word for empty. Chips that stay are kept and new ones
 * are added at the end, so the pop-in animation marks exactly what just arrived.
 */
export function setChips(target: HTMLElement, labels: string[], empty: string, muted = false) {
	// Moving a kept chip would restart its animation, so only what left is removed and only what is new
	// is added. If the kept chips are not the start of the new list, the order changed: redraw them all.
	for (const element of [...target.children]) if (!element.matches('.nd-chip') || !labels.includes(element.textContent!)) element.remove();
	const kept = [...target.children].map((element) => element.textContent!);
	const inOrder = kept.every((label, index) => labels[index] === label);
	if (!inOrder) target.replaceChildren();
	const added = labels.slice(inOrder ? kept.length : 0);
	if (labels.length > 0) return target.append(...added.map((label) => chip(label, muted)));
	const none = document.createElement('span');
	none.className = 'nd-empty';
	none.textContent = empty;
	target.replaceChildren(none);
}

/** Size the step text box for `group`'s texts only (StepStatus.astro). */
export function showGroup(root: HTMLElement, group: string) {
	for (const copy of root.querySelectorAll<HTMLElement>('[data-group]')) copy.hidden = copy.dataset.group !== group;
}

interface StepperOptions {
	/** For example "Step {current} of {total}". */
	stepLabel: string;
	/** How many steps there are now; it changes when the reader picks another call or example. */
	count: () => number;
	/** Draw step `index`. */
	render: (index: number) => void;
}

/**
 * Wire the Back, Next and Start over buttons and the step counter inside `root`.
 * Returns `go` to jump to a step and `refresh` to redraw the current one.
 */
export function wireStepper(root: HTMLElement, { stepLabel, count, render }: StepperOptions) {
	const back = root.querySelector<HTMLButtonElement>('[data-back]')!;
	const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
	const reset = root.querySelector<HTMLButtonElement>('[data-reset]')!;
	const counter = root.querySelector<HTMLElement>('.nd-step-count')!;
	let index = 0;

	const refresh = () => {
		render(index);
		counter.textContent = fill(stepLabel, { current: index + 1, total: count() });
		back.disabled = index === 0;
		reset.disabled = index === 0;
		next.disabled = index === count() - 1;
		// A button that just became disabled would drop keyboard focus to the page; keep it in the stepper.
		// At the last step it goes to Start over, so pressing Enter again starts over rather than stepping back.
		const focused = document.activeElement;
		if (focused instanceof HTMLButtonElement && focused.disabled && root.contains(focused)) (next.disabled ? reset : next).focus();
	};
	const go = (to: number) => {
		index = Math.max(0, Math.min(to, count() - 1));
		refresh();
	};

	back.addEventListener('click', () => go(index - 1));
	next.addEventListener('click', () => go(index + 1));
	reset.addEventListener('click', () => go(0));

	refresh();
	return { go, refresh };
}
