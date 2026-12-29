import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_POLLING, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { Matrix } from './matrix.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { VARIABLES, getVariableValues } from './variables.js'

export { UpgradeScripts }

export default class BlackbirdInstance extends InstanceBase {
	/** @type {Matrix | undefined} */
	device
	selectedOutput = 1

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableDefinitions(VARIABLES)
		const { structure, presets } = getPresets()
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Matrix(
			{ host: config.ip, polling: config.interval || DEFAULT_POLLING },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onChange: () => this.#showState(),
			},
		)
		this.#showState()
		this.device.start()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	selectOutput(output) {
		this.selectedOutput = output
		this.#showState()
	}

	#showState() {
		this.setVariableValues(getVariableValues(this.device, this.selectedOutput))
		this.checkAllFeedbacks()
	}
}
