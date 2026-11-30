<!-- Library section: IncomeSteps, the strip of an income turn's steps. -->
<script>
	import IncomeSteps from '../../../lib/components/prompts/IncomeSteps.svelte';
	import Example from '../../Example.svelte';
	import Section from '../../Section.svelte';

	let step = $state(1);
	const STEPS = [
		{ id: 'civilization', label: 'Civilization' },
		{ id: 'tapestry', label: 'Tapestry card' },
		{ id: 'upgrade', label: 'Upgrade' },
		{ id: 'score', label: 'Score' },
		{ id: 'income', label: 'Income' },
	];
</script>

<Section
	name="IncomeSteps"
	area="prompts"
	description="The steps of the viewer's income turn in order. The one running now is gold and marked aria-current=step. Inside an income-toned DecisionPanel it becomes the gold band.">
	<Example
		label={'current="tapestry"'}
		surface="chrome">
		<IncomeSteps
			steps={STEPS}
			current="tapestry" />
	</Example>
	<Example
		label={'current={null}'}
		surface="chrome">
		<IncomeSteps steps={STEPS} />
	</Example>
	<Example
		label="Workbench · income turn progress"
		surface="chrome">
		<div
			class="comparison"
			aria-label="Income turn progress comparison">
			<section>
				<h3>Previous</h3>
				<IncomeSteps
					steps={STEPS}
					current={STEPS[step].id}
					legacy />
			</section>
			<section>
				<h3>Updated</h3>
				<IncomeSteps
					steps={STEPS}
					current={STEPS[step].id} />
			</section>
			<div class="controls">
				<button
					type="button"
					disabled={step === 0}
					onclick={() => step--}>Previous step</button
				><button
					type="button"
					disabled={step === STEPS.length - 1}
					onclick={() => step++}>Next step</button>
			</div>
		</div>
	</Example>
</Section>

<style>
	.comparison {
		width: min(100%, 820px);
		display: grid;
		gap: var(--space-6);
	}
	.comparison section {
		background: var(--chrome);
		padding: var(--space-5);
	}
	.comparison h3 {
		margin: 0 0 var(--space-4);
		color: var(--gold);
		font-size: var(--font-size-base);
	}
	.controls {
		display: flex;
		gap: var(--space-4);
	}
	.controls button {
		padding: var(--space-3) var(--space-5);
		background: var(--control);
		border: 1px solid var(--line-strong);
	}
</style>
