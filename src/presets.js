import { combineRgb } from '@companion-module/base'
import { ACTIVE_STYLE } from './feedbacks.js'
import { PORTS, SELECTED_OUTPUT, outputLetter } from './ports.js'

export function getPresets() {
	const presets = {}
	const preset = (id, name, text, size, [actionId, options], [feedbackId, feedbackOptions]) => {
		presets[id] = {
			type: 'simple',
			name,
			style: { text, size, color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
			steps: [{ down: [{ actionId, options }], up: [] }],
			feedbacks: [{ feedbackId, options: feedbackOptions, style: ACTIVE_STYLE }],
		}
		return id
	}
	const setPort = (outputPort, name, text, size) =>
		PORTS.map((inputPort) => {
			const options = { outputPort, inputPort }
			return preset(
				`set_${outputPort}_${inputPort}`,
				`${name} to Input ${inputPort}`,
				text + inputPort,
				size,
				['setPort', options],
				['outputSetting', options],
			)
		})
	const onOff = (actionId, feedbackId, label) =>
		[1, 0].map((value) => {
			const state = value ? 'On' : 'Off'
			const options = { [feedbackId]: value }
			return preset(
				`${feedbackId}_${value}`,
				`${label} ${state}`,
				`${label}\n${state.toUpperCase()}`,
				24,
				[actionId, options],
				[feedbackId, options],
			)
		})

	const structure = [
		...PORTS.map((output) => {
			const letter = outputLetter(output)
			return {
				id: `output_${letter}`,
				name: `Set Output ${letter}`,
				definitions: setPort(output, `Set Output ${letter}`, `Out: ${letter}\nIn: `, 18),
			}
		}),
		{
			id: 'select',
			name: 'Select Outputs',
			definitions: PORTS.map((output) =>
				preset(
					`select_${output}`,
					`Select Output ${outputLetter(output)}`,
					`Select\n${outputLetter(output)}`,
					24,
					['selectOutput', { outputPort: output }],
					['selectedOutput', { selectedOutput: output }],
				),
			),
		},
		{
			id: 'selected',
			name: 'Set Selected Output',
			definitions: setPort(SELECTED_OUTPUT, 'Set Selected Output', 'Input\n', 24),
		},
		{ id: 'beep', name: 'Beep', definitions: onOff('setBeep', 'beep', 'Beep') },
		{ id: 'power', name: 'Power', definitions: onOff('setPower', 'power', 'Power') },
	]
	return { structure, presets }
}
