import { combineRgb } from '@companion-module/base'
import { INPUT_CHOICES, OFF_ON_CHOICES, OUTPUT_CHOICES, OUTPUT_OR_SELECTED_CHOICES, SELECTED_OUTPUT } from './ports.js'

export const ACTIVE_STYLE = { color: combineRgb(0, 0, 0), bgcolor: combineRgb(255, 0, 0) }

export function getFeedbacks(instance) {
	const feedback = (name, options, callback) => ({
		type: 'boolean',
		name,
		defaultStyle: ACTIVE_STYLE,
		options: options.map(([id, label, choices]) => ({ type: 'dropdown', id, label, default: 1, choices })),
		callback: ({ options }) => callback(options),
	})
	return {
		selectedOutput: feedback(
			'Selected Output',
			[['selectedOutput', 'Output Port', OUTPUT_CHOICES]],
			(options) => instance.selectedOutput === Number(options.selectedOutput),
		),
		outputSetting: feedback(
			'Output shows an input',
			[
				['outputPort', 'Output Port', OUTPUT_OR_SELECTED_CHOICES],
				['inputPort', 'Input Port', INPUT_CHOICES],
			],
			(options) => {
				const output = Number(options.outputPort)
				const index = (output === SELECTED_OUTPUT ? instance.selectedOutput : output) - 1
				return instance.device?.inputs[index] === Number(options.inputPort)
			},
		),
		beep: feedback(
			'Beep Status',
			[['beep', 'Beep', OFF_ON_CHOICES]],
			(options) => instance.device?.beep === (Number(options.beep) === 1),
		),
		power: feedback(
			'Power Status',
			[['power', 'Power', OFF_ON_CHOICES]],
			(options) => instance.device?.power === (Number(options.power) === 1),
		),
	}
}
