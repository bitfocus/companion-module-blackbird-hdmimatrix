import { PORTS, outputLetter } from './ports.js'

export const VARIABLES = {
	...Object.fromEntries(
		PORTS.map((output) => [`output${outputLetter(output)}`, { name: `Output ${outputLetter(output)}` }]),
	),
	selectedOutput: { name: 'Selected Output' },
	beep: { name: 'Beep' },
	power: { name: 'Power' },
}

const onOff = (value) => value !== undefined && (value ? 'ON' : 'OFF')

export function getVariableValues(device, selectedOutput) {
	return {
		...Object.fromEntries(PORTS.map((output) => [`output${outputLetter(output)}`, device.inputs[output - 1]])),
		selectedOutput: outputLetter(selectedOutput),
		beep: onOff(device.beep) || undefined,
		power: onOff(device.power) || undefined,
	}
}
