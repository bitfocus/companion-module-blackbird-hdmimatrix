import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix, encode } from '../src/matrix.js'

test('adds the checksum', () => {
	assert.equal(encode('02,03', 3, 1), 'a5,5b,02,03,03,00,01,00,00,00,00,00,f7')
})

test('sends commands one at a time, and reads the answer', async (t) => {
	const requests = []
	t.mock.method(globalThis, 'fetch', async (url) => {
		const { pathname, searchParams } = new URL(url)
		requests.push([pathname, searchParams.get('cmd')?.slice(10, 15)])
		return new Response('hex(a5,5b,02,11,04,01,02,03,05,06,07,08,00)')
	})
	const changed = Promise.withResolvers()
	const matrix = new Matrix(
		{ host: '10.0.0.1', polling: 1000 },
		{ onStatus: () => {}, onLog: () => {}, onChange: changed.resolve },
	)
	t.after(() => matrix.destroy())
	matrix.setPort(4, 1)
	matrix.setPower(true)
	await changed.promise
	assert.deepEqual(matrix.inputs, [4, 1, 2, 3, 5, 6, 7, 8])
	assert.deepEqual(requests, [
		['/cgi-bin/submit', '02,03'],
		['/cgi-bin/submit', '02,11'],
		['/cgi-bin/query', undefined],
	])
	await t.waitFor(() => assert.deepEqual(requests[3], ['/cgi-bin/submit', '08,0b']))
})
