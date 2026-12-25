'use strict';

const assert = require('./../../assert');
const common = require('./../../common');

const Dex = require('./../../../dist/sim/dex').Dex;

let battle;

describe('Tuning', () => {
	afterEach(() => {
		battle.destroy();
	});

	it('should raise the user\'s Speed and Accuracy by 1 stage', () => {
		battle = common.createBattle([[
			{ species: 'junksynchron', ability: 'noability', moves: ['tuning'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move tuning', 'move sleeptalk');
		const user = battle.p1.active[0];
		assert.statStage(user, 'spe', 1);
		assert.statStage(user, 'accuracy', 1);
		assert(user.volatiles['tuning']);
	});

	it('should boost the base power of the user\'s next sound move by 1.5x', () => {
		battle = common.createBattle([[
			{ species: 'junksynchron', ability: 'noability', moves: ['tuning', 'hypervoice'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move tuning', 'move sleeptalk');
		const user = battle.p1.active[0];
		const target = battle.p2.active[0];
		const move = Dex.moves.get('hypervoice');
		const basePower = battle.runEvent('BasePower', user, target, move, move.basePower, true);
		assert.equal(basePower, battle.modify(move.basePower, 1.5));
	});

	it('should not boost non-sound moves and should preserve the volatile until a sound move is used', () => {
		battle = common.createBattle([[
			{ species: 'junksynchron', ability: 'noability', moves: ['tuning', 'tackle'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move tuning', 'move sleeptalk');
		const user = battle.p1.active[0];
		const target = battle.p2.active[0];
		const tackle = Dex.moves.get('tackle');
		const basePower = battle.runEvent('BasePower', user, target, tackle, tackle.basePower, true);
		assert.equal(basePower, tackle.basePower);

		battle.makeChoices('move tackle', 'move sleeptalk');
		assert(user.volatiles['tuning']);
	});

	it('should consume the Tuning volatile after using a sound move', () => {
		battle = common.createBattle([[
			{ species: 'junksynchron', ability: 'noability', moves: ['tuning', 'hypervoice'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move tuning', 'move sleeptalk');
		const user = battle.p1.active[0];
		assert(user.volatiles['tuning']);

		battle.makeChoices('move hypervoice', 'move sleeptalk');
		assert.equal(user.volatiles['tuning'], undefined);

		const target = battle.p2.active[0];
		const move = Dex.moves.get('hypervoice');
		const basePower = battle.runEvent('BasePower', user, target, move, move.basePower, true);
		assert.equal(basePower, move.basePower);
	});
});
