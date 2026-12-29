import { INPUT_CHOICES, OFF_ON_CHOICES, OUTPUT_CHOICES, OUTPUT_OR_SELECTED_CHOICES, SELECTED_OUTPUT } from './ports.js'

export function getActions(instance) {
	const dropdown = (id, label, choices, initial) => ({ type: 'dropdown', id, label, default: initial, choices })
	return {
		setPort: {
			name: 'Set Port',
			options: [
				dropdown('outputPort', 'Output Port', OUTPUT_OR_SELECTED_CHOICES, 1),
				dropdown('inputPort', 'Input Port', INPUT_CHOICES, 1),
			],
			callback: ({ options }) => {
				const output = Number(options.outputPort)
				instance.device?.setPort(
					Number(options.inputPort),
					output === SELECTED_OUTPUT ? instance.selectedOutput : output,
				)
			},
		},
		selectOutput: {
			name: 'Select Output',
			description: 'Choose the output for actions that use "Selected Output"',
			options: [dropdown('outputPort', 'Output Port', OUTPUT_CHOICES, 1)],
			callback: ({ options }) => instance.selectOutput(Number(options.outputPort)),
		},
		setBeep: {
			name: 'Set Beep',
			options: [dropdown('beep', 'Beep', OFF_ON_CHOICES, 0)],
			callback: ({ options }) => instance.device?.setBeep(Number(options.beep) === 1),
		},
		setPower: {
			name: 'Set Power',
			options: [dropdown('power', 'Power', OFF_ON_CHOICES, 0)],
			callback: ({ options }) => instance.device?.setPower(Number(options.power) === 1),
		},
	}
}
