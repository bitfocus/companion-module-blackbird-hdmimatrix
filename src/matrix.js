import { InstanceStatus } from '@companion-module/base'

const TIMEOUT = 2000
const RETRY = 5000
/** The matrix needs a moment before it can be asked for the answer to a command */
const PAUSE = 100

const HEADER = [0xa5, 0x5b]
const DATA_LENGTH = 8
const ON = 0x0f
const OFF = 0xf0

const SET_PORT = '02,03'
const QUERY_PORTS = '02,11'
const SET_BEEP = '06,01'
const QUERY_BEEP = '01,0b'
const SET_POWER = '08,0b'
const QUERY_POWER = '08,0c'

const POLLS = [QUERY_PORTS, QUERY_BEEP, QUERY_POWER]

export class Matrix {
	/** @type {number[]} the input of each output */
	inputs = []
	/** @type {boolean | undefined} */
	beep
	/** @type {boolean | undefined} */
	power

	#base
	#polling
	#events
	#abort = new AbortController()
	#timer
	#queue = []
	#busy = false
	#pollCount = 0

	/**
	 * @param {{ host: string, polling: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onChange: Function }} events
	 */
	constructor({ host, polling }, events) {
		this.#events = events
		this.#polling = polling
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the matrix')
			return
		}
		this.#base = `http://${host.includes(':') ? `[${host}]` : host}/cgi-bin/`
		events.onStatus(InstanceStatus.Connecting)
	}

	/** Starts polling. The ports, beep and power are read in turn. */
	start() {
		if (!this.#base) return
		this.#add([encode(POLLS[this.#pollCount++ % POLLS.length])])
	}

	destroy() {
		clearTimeout(this.#timer)
		this.#abort.abort()
	}

	setPort(input, output) {
		this.#add([encode(SET_PORT, input, output), encode(QUERY_PORTS)])
	}

	setBeep(on) {
		this.#add([encode(SET_BEEP, on ? ON : OFF), encode(QUERY_BEEP)])
	}

	setPower(on) {
		this.#add([encode(SET_POWER, on ? ON : OFF)])
	}

	/** The matrix keeps only one answer, so commands are sent one at a time */
	async #add(messages) {
		if (!this.#base) return
		this.#queue.push(messages)
		if (this.#busy) return
		this.#busy = true
		clearTimeout(this.#timer)
		let wait = this.#polling
		while (this.#queue.length && !this.#abort.signal.aborted)
			if (!(await this.#exchange(this.#queue.shift()))) wait = RETRY
		this.#busy = false
		if (!this.#abort.signal.aborted) this.#timer = setTimeout(() => this.start(), wait)
	}

	async #exchange(messages) {
		try {
			for (const message of messages) {
				await this.#get('submit', { cmd: `hex(${message})` })
				await new Promise((resolve) => (this.#timer = setTimeout(resolve, PAUSE)))
			}
			this.#handle(await this.#get('query'))
			this.#events.onStatus(InstanceStatus.Ok)
			return true
		} catch (err) {
			if (this.#abort.signal.aborted) return false
			const reason = err.name === 'TimeoutError' ? 'The matrix does not answer' : err.cause?.message || err.message
			this.#events.onStatus(InstanceStatus.ConnectionFailure, reason)
			this.#events.onLog('debug', `Request failed: ${reason}`)
			return false
		}
	}

	async #get(path, query = {}) {
		// The matrix sends old answers without a different address each time
		const parameters = new URLSearchParams({ ...query, _: Date.now() })
		const response = await fetch(`${this.#base}${path}?${parameters}`, {
			signal: AbortSignal.any([this.#abort.signal, AbortSignal.timeout(TIMEOUT)]),
		})
		const text = await response.text()
		if (!response.ok) throw new Error(`HTTP ${response.status}`)
		return text
	}

	#handle(text) {
		const bytes = /^\s*hex\((.*)\)\s*$/.exec(text)?.[1].split(',')
		if (bytes?.length !== HEADER.length + 2 + DATA_LENGTH + 1) {
			this.#events.onLog('debug', `Received something unknown: ${text}`)
			return
		}
		const code = bytes.slice(2, 4).join().toLowerCase()
		const data = bytes.slice(4, 4 + DATA_LENGTH).map((byte) => parseInt(byte, 16))
		if (code === QUERY_PORTS) this.inputs = data
		else if (code === SET_BEEP) this.beep = data[1] === ON
		else if (code === QUERY_BEEP) this.beep = data[2] === 0
		else if (code === SET_POWER) this.power = data[1] === ON
		else if (code === QUERY_POWER) this.power = data[0] === ON
		else return
		this.#events.onChange()
	}
}

/** @param {string} code two bytes in hexadecimal */
export function encode(code, first = 0, second = 0) {
	const data = Array(DATA_LENGTH).fill(0)
	data[0] = first
	data[2] = second
	const bytes = [...HEADER, ...code.split(',').map((byte) => parseInt(byte, 16)), ...data]
	bytes.push(-bytes.reduce((sum, byte) => sum + byte, 0) & 0xff)
	return bytes.map((byte) => byte.toString(16).padStart(2, '0')).join()
}
