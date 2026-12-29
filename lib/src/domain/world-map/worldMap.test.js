import { genTree } from '../gen-tree'
import { buildWorldMap } from './worldMap'
import { mapMode, mapSize } from '../params'

describe('worldMap', () => {
  const randTiles = genTree('randTiles', 'randTiles')
  describe('buildWorldMap', () => {
    test.each([
      { mode: mapMode.isolated, wrapping: true },
      { mode: mapMode.shared, wrapping: true },
      { mode: mapMode.isolated, wrapping: false },
      { mode: mapMode.shared, wrapping: false }
    ])('yields a single map for a single player', ({ mode, wrapping }) => {
      const playerNames = ['Guy']
      const actual = buildWorldMap(
        randTiles,
        playerNames,
        mode,
        mapSize.m,
        { wrapping }
      )

      expect(actual.maps.length).toEqual(1)
      const { board, players, tiles } = actual.maps[0]

      expect(board.tilesCount).toEqual(100)

      expect(players.length).toEqual(1)
      const { name, hand, regionRepo } = players[0]
      expect(name).toEqual(playerNames[0])
      expect(hand).toEqual([])
      expect(regionRepo.player).toEqual(name)
      expect(regionRepo.allRegions()).toEqual([])

      expect(tiles.drawnPool.all().length).toEqual(2)
      expect(tiles.deck.remainingCount()).toEqual(98)
    })

    it('gives each isolated player a unique board & deck of tiles & region repo', () => {
      const playerNames = ['Brush', 'Threep', 'Wood', 'Island', 'Monkey']
      const actual = buildWorldMap(
        randTiles,
        playerNames,
        mapMode.isolated,
        mapSize.s,
        { wrapping: false }
      )

      expect(actual.maps.length).toEqual(playerNames.length)
      expectAllUnique(actual.maps)
      expectAllUnique(actual.maps.map(it => it.board))
      const allTiles = actual.maps.map(it => it.tiles.deck)
      expectAllUnique(allTiles)

      actual.maps.forEach(({ board, players, tiles }, i) => {
        expect(board.tilesCount).toEqual(64)

        expect(players.length).toEqual(1)
        const { name, hand, regionRepo } = players[0]
        expect(name).toEqual(playerNames[i])
        expect(hand).toEqual([])
        expect(regionRepo.player).toEqual(name)
        expect(regionRepo.allRegions()).toEqual([])

        expect(tiles.drawnPool.all().length).toEqual(2)
        expect(tiles.deck.remainingCount()).toEqual(62)
      })
    })

    it('gives all shared players a single board & tiles to share', () => {
      const playerNames = ['1', '2', '3']
      const actual = buildWorldMap(
        randTiles,
        playerNames,
        mapMode.shared,
        mapSize.l,
        { wrapping: true }
      )

      expect(actual.maps.length).toEqual(1)
      const { board, tiles } = actual.maps[0]

      expect(board.tilesCount).toEqual(484)
      expect(tiles.drawnPool.all().length).toEqual(4)
      expect(tiles.deck.remainingCount()).toEqual(480)
    })

    it('throws if mode is invalid', () => {
      expect(() => {
        buildWorldMap(
          randTiles,
          ['1', '2', '3'],
          'unexpected mode',
          mapSize.xl,
          { wrapping: false }
        )
      }).toThrow(/Failed to initialise/)
    })
  })
})

const expectAllUnique = (list) => {
  list.forEach(i => {
    expect(list.filter(it => it === i).length).toEqual(1)
  })
}
