'use strict';

const assert = require('./../../assert');
const common = require('./../../common');

let battle;

describe('Ring of Defense', () => {
	afterEach(() => {
		battle.destroy();
	});

	it('should remain active on the user\'s side for 5 turns', () => {
		battle = common.createBattle([[
			{ species: 'blackwinggale', ability: 'noability', moves: ['ringofdefense', 'sleeptalk'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move ringofdefense', 'move sleeptalk');
		assert(battle.p1.sideConditions['ringofdefense']);

		for (let i = 0; i < 3; i++) {
			battle.makeChoices('move sleeptalk', 'move sleeptalk');
			assert(battle.p1.sideConditions['ringofdefense']);
		}

		battle.makeChoices('move sleeptalk', 'move sleeptalk');
		assert.equal(battle.p1.sideConditions['ringofdefense'], undefined);
	});

	it('should prevent burn and poison indirect damage on the user\'s side', () => {
		battle = common.createBattle([[
			{ species: 'blackwinggale', ability: 'noability', moves: ['ringofdefense', 'sleeptalk'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['willowisp', 'sleeptalk'] },
		]]);

		battle.makeChoices('move ringofdefense', 'move willowisp');
		const user = battle.p1.active[0];
		assert.equal(user.status, 'brn');
		assert.fullHP(user);

		battle.makeChoices('move sleeptalk', 'move sleeptalk');
		assert.fullHP(user);
	});

	it('should prevent entry hazard damage when an ally switches in', () => {
		battle = common.createBattle([[
			{ species: 'blackwinggale', ability: 'noability', moves: ['ringofdefense', 'sleeptalk'] },
			{ species: 'stardustdragon', ability: 'noability', moves: ['sleeptalk'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['stealthrock', 'sleeptalk'] },
		]]);

		battle.makeChoices('move ringofdefense', 'move stealthrock');
		battle.makeChoices('switch 2', 'move sleeptalk');
		assert.fullHP(battle.p1.active[0]);
	});

	it('should prevent weather residual damage on the user\'s side', () => {
		battle = common.createBattle([[
			{ species: 'blackwinggale', ability: 'noability', moves: ['ringofdefense', 'sleeptalk'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sandstorm', 'sleeptalk'] },
		]]);

		battle.makeChoices('move ringofdefense', 'move sandstorm');
		assert.fullHP(battle.p1.active[0]);
		assert.false.fullHP(battle.p2.active[0]);
	});

	it('should not prevent direct damage from attacking moves', () => {
		battle = common.createBattle([[
			{ species: 'blackwinggale', ability: 'noability', moves: ['ringofdefense'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['tackle'] },
		]]);

		battle.makeChoices('move ringofdefense', 'move tackle');
		assert.false.fullHP(battle.p1.active[0]);
	});
});
