<script>
	import SettingRow from '../lib/components/lobby/SettingRow.svelte';
	import Segmented from '../lib/components/ui/Segmented.svelte';
	import { modeLock, settingsLock } from '../lib/lobby.js';
	let scenario = $state('guest');
	let beforeMode = $state('online'),
		afterMode = $state('online');
	let beforeRules = $state('current'),
		afterRules = $state('current');
	let beforeVariant = $state('no'),
		afterVariant = $state('no');
	const choices = {
		mode: [
			{ value: 'online', label: 'Online', color: 'var(--science)' },
			{ value: 'hotseat', label: 'Local', color: 'var(--technology)' },
		],
		rules: [
			{
				value: 'current',
				label: 'Current rules',
				color: 'var(--science)',
			},
			{
				value: 'original',
				label: 'Original 2019',
				color: 'var(--technology)',
			},
		],
		variant: [
			{ value: 'yes', label: 'Yes', color: 'var(--science)' },
			{ value: 'no', label: 'No', color: 'var(--text)' },
		],
	};
	const room = $derived({
		host: 1,
		you: scenario === 'guest' ? [2] : [1],
		seats:
			scenario === 'alone'
				? [{ kind: 'player' }]
				: [{ kind: 'player' }, { kind: 'player' }],
		game: null,
	});
	const modeReason = $derived(modeLock(room));
	const settingsReason = $derived(settingsLock(room));
	const variantReason = $derived(
		scenario === 'variant'
			? 'This variant requires the arts track.'
			: settingsReason
	);
</script>

<svelte:head
	><title>Lobby settings comparison · The Rug Game</title></svelte:head>
<main>
	<header>
		<a href="/components.html#setting-row">← Component gallery</a>
		<h1>Disabled lobby settings</h1>
		<p>Choose a situation, then try the controls in each lobby.</p>
	</header>
	<fieldset>
		<legend>Situation</legend>
		<label
			><input
				type="radio"
				bind:group={scenario}
				value="guest" /> Guest at a table</label>
		<label
			><input
				type="radio"
				bind:group={scenario}
				value="together" /> Host with another player</label>
		<label
			><input
				type="radio"
				bind:group={scenario}
				value="alone" /> Host alone</label>
		<label
			><input
				type="radio"
				bind:group={scenario}
				value="variant" /> Host without the Arts track</label>
	</fieldset>
	<div class="comparison">
		{#each ['Current', 'Proposed'] as version}
			{@const proposed = version === 'Proposed'}
			<section aria-label={version + ' lobby settings'}>
				<h2>{version}</h2>
				<SettingRow
					label="Mode"
					reason={proposed ? modeReason : undefined}
					><Segmented
						label={version + ' mode'}
						options={choices.mode}
						value={proposed ? afterMode : beforeMode}
						disabled={!!modeReason}
						title={modeReason ?? undefined}
						onSegmentedChange={(
							/** @type {import('../lib/component-event.js').ComponentEvent} */ e
						) =>
							proposed
								? (afterMode = e.value)
								: (beforeMode = e.value)} /></SettingRow>
				<SettingRow
					label="Rules"
					reason={proposed ? settingsReason : undefined}
					><Segmented
						label={version + ' rules'}
						options={choices.rules}
						value={proposed ? afterRules : beforeRules}
						disabled={!!settingsReason}
						title={settingsReason ?? undefined}
						onSegmentedChange={(
							/** @type {import('../lib/component-event.js').ComponentEvent} */ e
						) =>
							proposed
								? (afterRules = e.value)
								: (beforeRules = e.value)} /></SettingRow>
				<SettingRow
					label="Either science die"
					reason={proposed ? variantReason : undefined}
					><Segmented
						label={version + ' science die'}
						options={choices.variant}
						value={proposed ? afterVariant : beforeVariant}
						disabled={!!variantReason}
						title={variantReason ?? undefined}
						onSegmentedChange={(
							/** @type {import('../lib/component-event.js').ComponentEvent} */ e
						) =>
							proposed
								? (afterVariant = e.value)
								: (beforeVariant = e.value)} /></SettingRow>
			</section>
		{/each}
	</div>
</main>

<style>
	main {
		max-width: 1160px;
		margin: auto;
		padding: clamp(16px, 4vw, 48px);
		color: var(--text);
	}
	header {
		margin-bottom: var(--space-8);
	}
	h1 {
		font-family: var(--font-title);
		color: var(--gold);
	}
	a {
		color: var(--gold);
	}
	fieldset {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-5);
		border: 1px solid var(--line);
		padding: var(--space-5);
		margin: 0 0 var(--space-8);
	}
	label {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}
	.comparison {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-8);
	}
	section {
		display: grid;
		align-content: start;
		gap: var(--space-6);
		min-width: 0;
		padding: var(--space-8);
		background: var(--texture) var(--chrome);
		border: 1px solid var(--line-strong);
	}
	h2 {
		font-size: var(--font-size-lg);
		color: var(--gold);
		margin: 0;
	}
	@media (max-width: 800px) {
		.comparison {
			grid-template-columns: 1fr;
		}
	}
</style>
