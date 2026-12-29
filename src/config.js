export const DEFAULT_POLLING = 1000

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'ip',
			label: 'Address of the matrix',
			width: 6,
			default: '',
			minLength: 1,
		},
		{
			type: 'dropdown',
			id: 'modelNo',
			label: 'Model',
			width: 6,
			default: '39665',
			choices: [{ id: '39665', label: 'Blackbird™ HDMI Matrix 8x8 4K 60Hz HDR' }],
		},
		{
			type: 'number',
			id: 'interval',
			label: 'Polling interval (ms)',
			width: 6,
			default: DEFAULT_POLLING,
			min: 1000,
			max: 5000,
		},
	]
}
