/**
 * The Formulaire du Café (board A · Le démontage): the Café's two actions open it in place, in café or
 * visio mode, and it sends the proposal to Louis through the site's Worker (`POST /api/contact`, ADR 0010).
 * Without JavaScript the actions stay the `mailto` links of the markup; with it they turn into buttons and
 * the form comes out of its inert template on the first opening.
 *
 * A detail, not a scene: the visitor gets the form under reduced motion too, where its styles only fade.
 * The states are written on the section (`data-cafe-state`, `data-cafe-flavour`, `data-cafe-ok`,
 * `data-cafe-phase`) and the CSS draws them; the phase is the transition in progress, timed as on the board.
 */
import { cubicBezier, drawnScrollTop, gsap, registerDetail, ScrollSmoother, ScrollTrigger } from '../animation/base';
import * as en from '../i18n/en';
import * as fr from '../i18n/fr';
import { defaultLang, forPage, pageLang } from '../i18n/lang';
import { showVimMode } from '../lede/vim-mode';
import type { Block } from './lifts';
import type { MontageProgress } from './montage-progress';

type Flavour = 'cafe' | 'visio';
type State = 'rest' | 'form' | 'sent';
/** `cut`: the form closed by the scroll, at once, without any transition. */
type Phase = 'open' | 'close' | 'send' | 'switch' | 'again' | 'cut';

/** How long each transition lasts on the board, in ms; the focus moves at its end. */
const PHASES: Record<Exclude<Phase, 'cut'>, number> = { open: 1400, close: 1500, send: 1700, switch: 1200, again: 700 };
/** Under reduced motion every change is a 0.2s fade: the phase only waits for it. */
const REDUCED_PHASE = 220;

/** The way to the end of the pinning, on the board's camera curve: short enough to be done before the focus moves. */
const SCROLL_DURATION = 1;
const SCROLL_EASE = cubicBezier(0.65, 0, 0.35, 1);

const words = forPage({ fr: fr.cafe, en: en.cafe });
/**
 * The page's language, sent to the route but for the default one: a proposal without it is read as French, so
 * the French page's request stays the one it was before the field existed.
 */
const lang = pageLang();
const langField = lang === defaultLang ? {} : { langue: lang };

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
/**
 * The Café's two-column layout (Cafe.astro, same query), where the form stands over the pinned screen. Stacked, it
 * takes the paragraph's place in the flow, after that screen.
 */
const twoColumns = matchMedia('(min-width: 861px) and (min-height: 520px)');
/** Room left above the form's title as the page brings it on screen. */
const TITLE_MARGIN = 16;

registerDetail(() => {
	const section = document.querySelector<HTMLElement>('[data-cafe]');
	const template = section?.querySelector<HTMLTemplateElement>('template[data-cafe-form]');
	const restBlock = section?.querySelector<HTMLElement>('[data-cafe-rest]');
	const links = [...(section?.querySelectorAll<HTMLAnchorElement>('a[data-cafe-open]') ?? [])];
	if (!section || !template || !restBlock || links.length === 0) return;
	const address = section.dataset.cafeAddress ?? '';
	const proposeLink = document.querySelector<HTMLAnchorElement>('a[data-cafe-propose]');
	const counter = section.querySelector<HTMLElement>('[data-cafe-counter]');
	const figure = section.querySelector<HTMLElement>('[data-montage]');
	const figureName = figure?.getAttribute('aria-label') ?? '';
	// The Montage's step, given back as the form closes.
	let step = counter?.textContent ?? '';

	// The actions open the form: buttons, no longer links that leave for the mail client.
	const buttons = links.map((link) => {
		const button = document.createElement('button');
		// Every attribute but the address, the component's style scope included.
		for (const { name, value } of link.attributes) if (name !== 'href') button.setAttribute(name, value);
		button.type = 'button';
		button.append(...link.cloneNode(true).childNodes);
		link.replaceWith(button);
		return button;
	});
	const coffee = buttons.find((button) => button.dataset.cafeOpen === 'cafe') ?? buttons[0];

	let panel: ReturnType<typeof buildPanel> | undefined;
	let state: State = 'rest';
	let flavour: Flavour = 'cafe';
	let sending: AbortController | undefined;
	let phaseTimer: ReturnType<typeof setTimeout> | undefined;
	let cutFrame: number | undefined;
	let pinning: MontageProgress = null;
	/** After a refresh with the form open, until the scene is past the actions again (`keepInView`). */
	let catchingUp = false;
	let scrolling: gsap.core.Tween | undefined;

	/** Moves to a new state through a phase; `after` runs once the phase has played. */
	function go(next: { state?: State; flavour?: Flavour }, phase: Phase, after?: () => void) {
		clearTimeout(phaseTimer);
		if (cutFrame !== undefined) cancelAnimationFrame(cutFrame);
		if (state !== 'form' && next.state === 'form') step = counter?.textContent ?? step;
		// A proposal sent has nothing left to keep, whichever way the confirmation is left (« recommencer », Escape,
		// the scroll): the next opening starts afresh. Anything else typed is kept from one opening to the next.
		if (state === 'sent' && next.state && next.state !== 'sent') panel?.form.reset();
		state = next.state ?? state;
		flavour = next.flavour ?? flavour;
		section!.dataset.cafeState = state;
		section!.dataset.cafeFlavour = flavour;
		section!.dataset.cafePhase = phase;
		if (panel) {
			panel.heading.textContent = words.flavours[flavour].heading;
			panel.switchButton.textContent = words.flavours[flavour].switch;
			panel.confirm.textContent = words.flavours[flavour].confirm;
		}
		showVimMode(state === 'form' ? 'INSERT' : 'NORMAL');
		describe();
		if (phase === 'cut') {
			// Held over the frame that draws the new state, so that it is drawn without transitions; given back after,
			// for the hovers and the next phase.
			cutFrame = requestAnimationFrame(() => {
				cutFrame = requestAnimationFrame(() => {
					cutFrame = undefined;
					delete section!.dataset.cafePhase;
				});
			});
			return;
		}
		phaseTimer = setTimeout(
			() => {
				delete section!.dataset.cafePhase;
				after?.();
			},
			reducedMotion.matches ? REDUCED_PHASE : PHASES[phase],
		);
	}

	/*
	 * Stacked, the form takes the paragraph's place in the flow, taller than it: the pinning
	 * holds the section's height from its last measure, and would leave the Contact running over them. A new
	 * measure each time the height in the flow changes (opening, closing, a layout flip); in two columns the
	 * panel stands over the paragraph, which keeps its place. The pinned screen too, sized on the window's
	 * height: ScrollTrigger's own measure waits for the resize to settle, and the scroll events meanwhile,
	 * read against the old pinning, would close the form.
	 */
	const screen = section.querySelector<HTMLElement>('[data-cafe-screen]');
	let inFlow = -1;
	const heightInFlow = () =>
		[screen, restBlock, panel?.root].reduce(
			(sum, block) => (block && getComputedStyle(block).position !== 'absolute' ? sum + block.offsetHeight : sum),
			0,
		);
	const flow = new ResizeObserver(() => {
		const height = heightInFlow();
		if (height === inFlow) return;
		const measured = inFlow >= 0;
		inFlow = height;
		if (measured) ScrollTrigger.refresh();
	});
	flow.observe(restBlock);
	if (screen) flow.observe(screen);

	function open(event: Event) {
		const mode = (event.currentTarget as HTMLElement).dataset.cafeOpen === 'visio' ? 'visio' : 'cafe';
		// Down to where the pinning lets go, the moka and the form whole on screen; never back up, stacked, from
		// the actions that follow the pinned screen.
		if (pinning && scrollTop() < pinning.end) {
			// Stacked, the form opens after the pinned screen, which the scene must have let go of first; in two columns
			// too while the moka is still being put together, which would close it on the way. The scrubbed scene
			// catches up with the scroll a beat behind: until it is past the assembly, it does not close the form.
			if (!twoColumns.matches || pinning.progress < pinning.assembledAt) {
				return scrollToEnd(pinning.end, () => {
					catchingUp = true;
					openAs(mode);
				});
			}
			scrollToEnd(pinning.end);
		}
		openAs(mode);
	}

	function openAs(mode: Flavour) {
		if (!panel) {
			panel = buildPanel(template!, restBlock!);
			flow.observe(panel.root);
		}
		panel.hint.textContent = '';
		markValid();
		go({ state: 'form', flavour: mode }, 'open', () => panel?.fields.name.focus());
		if (!twoColumns.matches) bringFormOnScreen();
	}

	/**
	 * Stacked, on a window tall enough the actions stand on the pinned screen (Cafe.astro), and the form that takes
	 * their place opens after it, under the fold: the page brings its title to the top of what is seen, along the
	 * same curve as the way to the end of the pinning.
	 */
	function bringFormOnScreen() {
		const { top, bottom } = panel!.heading.getBoundingClientRect();
		const visible = visibleArea();
		if (bottom <= visible.bottom) return;
		scrollToEnd(drawnTop() + top - visible.top - TITLE_MARGIN);
	}

	/**
	 * The Contact's « proposer un café »: back to the end of the pinning, then the form in café mode. Without the
	 * scene (reduced motion, or not built yet), the link's own anchor brings the Café and the form opens at once.
	 */
	function propose(event: MouseEvent) {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		if (!pinning) return openAs('cafe');
		event.preventDefault();
		scrollToEnd(pinning.end, () => openAs('cafe'));
	}

	/** The moka is put together again under the form: it closes at once, everything typed kept for the next opening. */
	function onProgress(event: Event) {
		pinning = (event as CustomEvent<MontageProgress>).detail;
		// The scene names its step as it goes through one (after a refresh, it plays its way back): the counter is the
		// form's while it is open, written back in the same task, before anything is drawn.
		if (state === 'form') describe();
		// A refresh (a phone turned, the form's own height) measures the pinning from the top of the page: what it
		// tells meanwhile is not where the visitor stands (`keepInView`).
		if (!ScrollTrigger.isRefreshing) closeUnderActions();
	}

	/**
	 * Undoing the pinning (a refresh, a phone turned) takes the section out of the page and puts it back, which
	 * takes the focus away from the field in hand, and a phone's keyboard with it. A field that loses it in the task
	 * where the pins were undone gets it back once that task is done; a visitor's own move elsewhere never does.
	 */
	let blurred: HTMLElement | undefined;
	function onFocusOut(event: FocusEvent) {
		const field = event.target;
		if (!panel || !(field instanceof HTMLElement) || !panel.root.contains(field)) return;
		blurred = field;
		queueMicrotask(() => (blurred = undefined));
	}

	/** The field given back once the task is done; `keepInView`, in the same task, brings it on screen. */
	let refocusing: HTMLElement | undefined;
	function onPinsUndone() {
		const field = blurred;
		blurred = undefined;
		if (!field) return;
		refocusing = field;
		queueMicrotask(() => {
			refocusing = undefined;
			if (document.activeElement && document.activeElement !== document.body) return;
			field.focus({ preventScroll: true });
		});
	}

	/**
	 * After a refresh. The visitor has not scrolled: the layout changed under the same scroll position, which may
	 * now fall inside the pinning. The form stays open and the page goes back to it.
	 */
	function keepInView() {
		if (!pinning || state === 'rest' || !panel) return;
		// The scrubbed scene starts again from where the refresh measured it and catches up with the scroll a second
		// behind: on its way, it tells of an assembly the visitor never scrolled back to.
		catchingUp = true;
		const field = refocusing ?? (panel.form.contains(document.activeElement) ? document.activeElement : null);
		if (pinning.progress >= pinning.assembledAt) return keepFieldInView(field);
		// Two columns, the end of the pinning shows the form whole. Stacked, the form comes after the pinned screen,
		// out of reach while the section is held: placed from the end, where the section's top is the window's.
		let to = pinning.end;
		if (getComputedStyle(panel.root).position !== 'absolute') {
			const target = (field ?? panel.form).getBoundingClientRect();
			const offset = target.top - section!.getBoundingClientRect().top;
			to += Math.max(0, offset - (innerHeight - target.height) / 2);
		}
		const smoother = ScrollSmoother.get();
		if (smoother) smoother.scrollTo(to, false);
		else scrollTo(0, to);
	}

	/**
	 * The field in hand above the keyboard: as it comes up, the visible area shrinks from the bottom, and not every
	 * browser brings the field back into it. Above the statusline too (`scroll-padding-bottom`).
	 */
	function keepFieldInView(field: Element | null = document.activeElement) {
		if (!panel || !(field instanceof HTMLElement) || !panel.form.contains(field) || !visualViewport) return;
		const { top, bottom } = field.getBoundingClientRect();
		const visible = visibleArea();
		if (top >= visible.top && bottom <= visible.bottom) return;
		const smoother = ScrollSmoother.get();
		if (!smoother) return field.scrollIntoView({ block: 'nearest' });
		// By how far it sticks out, from where the content is drawn.
		smoother.scrollTo(drawnTop() + (top < visible.top ? top - visible.top : bottom - visible.bottom), false);
	}

	/**
	 * After an incomplete send: the first missing field, with the form's title kept on screen above it. The browser's
	 * own scroll to a focused field brings the field alone, and can push the title off the top of the screen.
	 */
	function focusMissing(field: HTMLElement) {
		field.focus({ preventScroll: true });
		const title = panel!.heading.getBoundingClientRect().top;
		const { bottom } = field.getBoundingClientRect();
		const visible = visibleArea();
		if (title >= visible.top && bottom <= visible.bottom) return;
		// The title at the top of what is seen; when the field would still stick out below, the field above the bottom.
		const by = bottom - title <= visible.bottom - visible.top - TITLE_MARGIN ? title - visible.top - TITLE_MARGIN : bottom - visible.bottom;
		const smoother = ScrollSmoother.get();
		if (smoother) smoother.scrollTo(drawnTop() + by, false);
		else scrollTo(0, scrollY + by);
	}

	/** The part of the window that is seen: above the statusline and a phone's keyboard. */
	function visibleArea() {
		const statusline = document.querySelector('#statusline')?.getBoundingClientRect().top ?? innerHeight;
		const top = visualViewport?.offsetTop ?? 0;
		return { top, bottom: Math.min(top + (visualViewport?.height ?? innerHeight), statusline) };
	}

	/** Where the page is drawn, which the boxes measured on screen follow: the smoothed content's, or the window's. */
	function drawnTop() {
		const smoother = ScrollSmoother.get();
		return smoother ? drawnScrollTop(smoother) : scrollY;
	}

	function closeUnderActions() {
		// Under the actions, the moka is being put together again, which it cannot be while the form has it in pieces.
		if (pinning && pinning.progress >= pinning.assembledAt) catchingUp = false;
		if (!pinning || pinning.progress >= pinning.assembledAt || state === 'rest' || catchingUp) return;
		sending?.abort();
		go({ state: 'rest' }, 'cut');
	}

	const scrollTop = () => ScrollSmoother.get()?.scrollTop() ?? scrollY;

	/** Scrolls the page to `end` along a curve of its own, smoothed or not, then calls `then`. */
	function scrollToEnd(end: number, then?: () => void) {
		scrolling?.kill();
		const smoother = ScrollSmoother.get();
		const position = { y: scrollTop() };
		let written = Math.round(position.y);
		scrolling = gsap.to(position, {
			y: Math.round(end),
			duration: SCROLL_DURATION,
			ease: SCROLL_EASE,
			onUpdate: () => {
				/*
				 * Whole pixels, each one a move: the smoother waits for the scroll event that follows a position it is
				 * given, and the same position given again, as the curve settles, would leave it waiting and deaf to the
				 * next scroll the page is given.
				 */
				const y = Math.round(position.y);
				if (y === written) return;
				written = y;
				if (smoother) smoother.scrollTop(y);
				else scrollTo(0, y);
			},
			onComplete: () => {
				scrolling = undefined;
				then?.();
			},
		});
	}

	function close() {
		if (state === 'rest') return;
		if (state === 'sent') return again();
		sending?.abort();
		go({ state: 'rest' }, 'close', () => coffee.focus());
	}

	function again() {
		go({ state: 'rest' }, 'again', () => coffee.focus());
	}

	function switchFlavour() {
		go({ flavour: flavour === 'cafe' ? 'visio' : 'cafe' }, 'switch');
	}

	/** Which of the four fields are in place, each one the board's block it puts back (`src/cafe/lifts.ts`). */
	function validity(): Record<Block, boolean> {
		const fields = panel!.fields;
		return {
			name: fields.name.value.trim() !== '',
			email: fields.email.value.trim() !== '' && fields.email.validity.valid,
			when: panel!.when() !== '',
			message: fields.message.value.trim() !== '',
		};
	}

	function markValid() {
		const valid = validity();
		section!.dataset.cafeOk = Object.entries(valid)
			.filter(([, ok]) => ok)
			.map(([block]) => block)
			.join(' ');
		describe();
		return valid;
	}

	/**
	 * The counter and the figure's name follow the blocks while the form is open; otherwise they are the Montage's.
	 * Written only when they change: a text change costs a layout.
	 */
	function describe() {
		const back = state === 'form' && panel ? Object.values(validity()).filter(Boolean).length : undefined;
		const count = back === undefined ? step : `${back}/4 · ${words.counts[back]}`;
		const name = back === undefined ? figureName : words.figureOpen(back, flavour === 'visio');
		if (counter && counter.textContent !== count) counter.textContent = count;
		if (figure && figure.getAttribute('aria-label') !== name) figure.setAttribute('aria-label', name);
	}

	function onInput(event: Event) {
		markValid();
		// Writing the message leaves the line as it is: it never names the message.
		if (event.target !== panel!.fields.message) panel!.hint.textContent = '';
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (sending) return;
		const { fields, hint, send, sendLabel, sendKey } = panel!;
		const valid = markValid();
		const missing = [
			!valid.name && { name: words.missingNames.name, field: fields.name },
			!valid.email && { name: words.missingNames.email, field: fields.email },
			!valid.when && { name: words.missingNames.when, field: fields.firstChoice },
		].filter((item) => item !== false);
		if (missing.length > 0) {
			hint.textContent = words.missing(missing.map((item) => item.name));
			focusMissing(missing[0].field);
			return;
		}

		hint.textContent = '';
		sending = new AbortController();
		send.disabled = true;
		sendLabel.textContent = words.sending;
		sendKey.hidden = true;
		let sent = false;
		try {
			const response = await fetch('/api/contact', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				// The wire keys are the form's field names, in French (ADR 0010).
				body: JSON.stringify({
					mode: flavour,
					nom: fields.name.value.trim(),
					email: fields.email.value.trim(),
					quand: panel!.when(),
					message: fields.message.value.trim(),
					site: fields.site.value,
					...langField,
				}),
				signal: sending.signal,
			});
			sent = response.ok;
		} catch {
			// Offline, or aborted by a close: the same answer as a refusal.
		}
		const aborted = sending.signal.aborted;
		sending = undefined;
		send.disabled = false;
		sendLabel.textContent = words.send;
		sendKey.hidden = false;
		if (aborted) return;
		if (!sent) {
			hint.textContent = words.failed(address);
			return;
		}
		go({ state: 'sent' }, 'send', () => panel?.again.focus());
	}

	function onKey(event: KeyboardEvent) {
		if (event.key === 'Escape' && state !== 'rest') close();
	}

	// Listens on the section, so the panel's controls, built later, are heard too.
	function onClick(event: MouseEvent) {
		const target = event.target instanceof Element ? event.target.closest('button') : null;
		if (!target || !panel) return;
		if (target === panel.switchButton) switchFlavour();
		else if (target === panel.closeButton) close();
		else if (target === panel.again) again();
	}

	buttons.forEach((button) => button.addEventListener('click', open));
	section.addEventListener('keydown', onKey);
	section.addEventListener('click', onClick);
	section.addEventListener('input', onInput);
	section.addEventListener('submit', submit);
	section.addEventListener('montage:progress', onProgress);
	section.addEventListener('focusout', onFocusOut);
	ScrollTrigger.addEventListener('revert', onPinsUndone);
	ScrollTrigger.addEventListener('refresh', keepInView);
	const onVisibleAreaResize = () => keepFieldInView();
	visualViewport?.addEventListener('resize', onVisibleAreaResize);
	proposeLink?.addEventListener('click', propose);

	return () => {
		clearTimeout(phaseTimer);
		if (cutFrame !== undefined) cancelAnimationFrame(cutFrame);
		scrolling?.kill();
		section.removeEventListener('montage:progress', onProgress);
		section.removeEventListener('focusout', onFocusOut);
		ScrollTrigger.removeEventListener('revert', onPinsUndone);
		ScrollTrigger.removeEventListener('refresh', keepInView);
		visualViewport?.removeEventListener('resize', onVisibleAreaResize);
		proposeLink?.removeEventListener('click', propose);
		sending?.abort();
		flow.disconnect();
		buttons.forEach((button, index) => button.replaceWith(links[index]));
		section.removeEventListener('keydown', onKey);
		section.removeEventListener('click', onClick);
		section.removeEventListener('input', onInput);
		section.removeEventListener('submit', submit);
		panel?.root.remove();
		for (const key of ['cafeState', 'cafeFlavour', 'cafePhase', 'cafeOk']) delete section.dataset[key];
		if (state === 'form') {
			showVimMode('NORMAL');
			state = 'rest';
			describe();
		}
	};
});

/** Puts the form in the page from its template, after the paragraph and the actions, whose place it takes. */
function buildPanel(template: HTMLTemplateElement, restBlock: HTMLElement) {
	const root = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
	restBlock.after(root);
	const find = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
	const form = find<HTMLFormElement>('form');
	return {
		root,
		form,
		heading: find<HTMLElement>('[data-cafe-heading]'),
		switchButton: find<HTMLButtonElement>('[data-cafe-switch]'),
		closeButton: find<HTMLButtonElement>('[data-cafe-close]'),
		send: find<HTMLButtonElement>('[data-cafe-send]'),
		sendLabel: find<HTMLElement>('[data-cafe-send-label]'),
		sendKey: find<HTMLElement>('[data-cafe-send-key]'),
		hint: find<HTMLElement>('[data-cafe-hint]'),
		confirm: find<HTMLElement>('[data-cafe-confirm]'),
		again: find<HTMLButtonElement>('[data-cafe-again]'),
		fields: {
			name: form.elements.namedItem('nom') as HTMLInputElement,
			email: form.elements.namedItem('email') as HTMLInputElement,
			message: form.elements.namedItem('message') as HTMLTextAreaElement,
			site: form.elements.namedItem('site') as HTMLInputElement,
			firstChoice: find<HTMLInputElement>('input[name="quand"]'),
		},
		when: () => (form.elements.namedItem('quand') as RadioNodeList).value,
	};
}
