'use strict';

const assert = require('./../../assert');
const common = require('./../../common');

let battle;

describe('Urgent Tune', () => {
	afterEach(() => {
		battle.destroy();
	});

	it('should switch the user out', () => {
		battle = common.createBattle([[
			{ species: 'junksynchron', ability: 'noability', moves: ['urgenttune'] },
			{ species: 'stardustdragon', ability: 'noability', moves: ['sleeptalk'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move urgenttune', 'move sleeptalk');
		assert.equal(battle.p1.requestState, 'switch');
		battle.makeChoices('switch 2', '');
		assert.species(battle.p1.active[0], 'Stardust Dragon');
	});

	it('should raise Speed by 1 stage when a Synchro monster switches in', () => {
		battle = common.createBattle([[
			{ species: 'junksynchron', ability: 'noability', moves: ['urgenttune'] },
			{ species: 'stardustdragon', ability: 'noability', moves: ['sleeptalk'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move urgenttune', 'move sleeptalk');
		battle.makeChoices('switch 2', '');

		const stardust = battle.p1.active[0];
		assert.species(stardust, 'Stardust Dragon');
		assert.statStage(stardust, 'spe', 1);
	});

	it('should not raise Speed when a non-Synchro monster switches in', () => {
		battle = common.createBattle([[
			{ species: 'junksynchron', ability: 'noability', moves: ['urgenttune'] },
			{ species: 'rescuecat', ability: 'noability', moves: ['sleeptalk'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move urgenttune', 'move sleeptalk');
		battle.makeChoices('switch 2', '');

		const rescuecat = battle.p1.active[0];
		assert.species(rescuecat, 'Rescue Cat');
		assert.statStage(rescuecat, 'spe', 0);
	});

	it('should expire after 1 turn and not boost a Synchro monster switching in later', () => {
		battle = common.createBattle([[
			{ species: 'junksynchron', ability: 'noability', moves: ['urgenttune'] },
			{ species: 'rescuecat', ability: 'noability', moves: ['sleeptalk'] },
			{ species: 'stardustdragon', ability: 'noability', moves: ['sleeptalk'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move urgenttune', 'move sleeptalk');
		battle.makeChoices('switch 2', '');
		assert.equal(battle.p1.sideConditions['urgenttune'], undefined);

		battle.makeChoices('switch 3', 'move sleeptalk');
		const stardust = battle.p1.active[0];
		assert.species(stardust, 'Stardust Dragon');
		assert.statStage(stardust, 'spe', 0);
	});
});
