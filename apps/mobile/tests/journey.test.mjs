import { test } from 'node:test'
import assert from 'node:assert/strict'
import { destination, nextStop, selection, traveller } from '../src/inside/journey.ts'

test('return to the selected route or individual stop after setup', () => {
  const arcId = 'arc_galle_fort'
  const chapterId = 'arc_galle_fort_ch1'
  assert.equal(destination(selection({ arcId })), '/arc/arc_galle_fort')
  assert.equal(
    destination(selection({ arcId, chapterId, other: 'ignore' })),
    '/arc/arc_galle_fort/chapter/arc_galle_fort_ch1',
  )
  assert.equal(destination({ chapterId }), undefined)
  assert.equal(destination({ arcId: '../profile' }), undefined)
  assert.equal(destination({ arcId, chapterId: 'a?next=b' }), '/arc/arc_galle_fort')
})
test('resume in route order, including a just-saved photo before progress refetch', () => {
  const route = [{ id: 'gate' }, { id: 'church' }, { id: 'ramparts' }]
  assert.equal(nextStop(route, []).id, 'gate')
  assert.equal(nextStop(route, [], 'gate').id, 'church')
  assert.equal(nextStop(route, ['church'], 'ramparts').id, 'gate')
  assert.equal(nextStop(route, ['gate', 'church'], 'ramparts'), undefined)
  assert.equal(nextStop([], []), undefined)
})
test('quiz uses the most frequent choice and the first preference on a tie', () => {
  assert.equal(traveller(['TASTE', 'ROOTS', 'ROOTS']), 'ROOTS')
  assert.equal(traveller(['WILD', 'MOVE', 'RESTORE']), 'WILD')
})
