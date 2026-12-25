'use strict';

const assert = require('./../../assert');
const common = require('./../../common');
const Sim = require('./../../../dist/sim');

const Dex = Sim.Dex;

let battle;

describe('Lightning Vortex', () => {
	afterEach(() => {
		battle.destroy();
	});

	it('should hit all adjacent foes without hitting allies in doubles', () => {
		const move = Dex.moves.get('lightningvortex');
		assert.equal(move.target, 'allAdjacentFoes');

		const format = Object.assign(Object.create(Object.getPrototypeOf(common.getFormat({}))), common.getFormat({}), {
			gameType: 'doubles',
		});
		battle = new Sim.Battle({
			debug: true,
			format,
			p1: { team: [
				{ species: 'stardustdragon', ability: 'noability', moves: ['lightningvortex'] },
				{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
			] },
			p2: { team: [
				{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
				{ species: 'darkmagician', ability: 'noability', moves: ['sleeptalk'] },
			] },
		});

		battle.makeChoices('move lightningvortex, move sleeptalk', 'move sleeptalk, move sleeptalk');
		assert.fullHP(battle.p1.active[1]);
		assert.false.fullHP(battle.p2.active[0]);
		assert.false.fullHP(battle.p2.active[1]);
	});

	it('should deal 1/4 recoil damage to the user', () => {
		battle = common.createBattle([[
			{ species: 'stardustdragon', ability: 'noability', moves: ['lightningvortex'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		const user = battle.p1.active[0];
		const target = battle.p2.active[0];
		battle.makeChoices('move lightningvortex', 'move sleeptalk');

		const damageDealt = target.maxhp - target.hp;
		const expectedRecoil = Math.max(1, Math.round(damageDealt / 4));
		assert.equal(user.maxhp - user.hp, expectedRecoil);
	});

	it('should have a 20% secondary chance to paralyze targets', () => {
		const move = Dex.moves.get('lightningvortex');
		assert.equal(move.secondary.chance, 20);
		assert.equal(move.secondary.status, 'par');

		battle = common.createBattle({ forceRandomChance: true }, [[
			{ species: 'stardustdragon', ability: 'noability', moves: ['lightningvortex'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move lightningvortex', 'move sleeptalk');
		assert.equal(battle.p2.active[0].status, 'par');
	});

	it('should be blocked by Protect', () => {
		battle = common.createBattle([[
			{ species: 'stardustdragon', ability: 'noability', moves: ['lightningvortex'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['protect'] },
		]]);

		battle.makeChoices('move lightningvortex', 'move protect');
		assert.fullHP(battle.p1.active[0]);
		assert.fullHP(battle.p2.active[0]);
	});
});
