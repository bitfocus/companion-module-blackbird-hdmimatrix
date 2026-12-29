export const PORTS = [1, 2, 3, 4, 5, 6, 7, 8]

/** Inputs have numbers and outputs have letters, as on the matrix */
export const outputLetter = (output) => String.fromCharCode(64 + output)

export const INPUT_CHOICES = PORTS.map((input) => ({ id: input, label: `Input ${input}` }))
export const OUTPUT_CHOICES = PORTS.map((output) => ({ id: output, label: `Output ${outputLetter(output)}` }))

export const SELECTED_OUTPUT = 0
export const OUTPUT_OR_SELECTED_CHOICES = [...OUTPUT_CHOICES, { id: SELECTED_OUTPUT, label: 'Selected Output' }]

export const OFF_ON_CHOICES = [
	{ id: 0, label: 'Off' },
	{ id: 1, label: 'On' },
]
