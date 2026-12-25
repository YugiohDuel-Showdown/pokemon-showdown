'use strict';

const assert = require('./../../assert');
const common = require('./../../common');

let battle;

describe('Thorn of Malice', () => {
	afterEach(() => {
		battle.destroy();
	});

	it('should raise the user\'s Attack by 1 stage and add a thorn counter', () => {
		battle = common.createBattle([[
			{ species: 'blackrosedragon', ability: 'noability', moves: ['thornofmalice'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		battle.makeChoices('move thornofmalice', 'move sleeptalk');
		const user = battle.p1.active[0];
		assert.statStage(user, 'atk', 1);
		assert(user.volatiles['thornofmalice']);
		assert.equal(user.volatiles['thornofmalice'].thorns, 1);
	});

	it('should stack thorn counters up to a maximum of 3', () => {
		battle = common.createBattle([[
			{ species: 'blackrosedragon', ability: 'noability', moves: ['thornofmalice'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		const user = battle.p1.active[0];
		battle.makeChoices('move thornofmalice', 'move sleeptalk');
		assert.equal(user.volatiles['thornofmalice']?.thorns, 1);

		battle.makeChoices('move thornofmalice', 'move sleeptalk');
		assert.equal(user.volatiles['thornofmalice']?.thorns, 2);

		battle.makeChoices('move thornofmalice', 'move sleeptalk');
		assert.equal(user.volatiles['thornofmalice']?.thorns, 3);

		battle.makeChoices('move thornofmalice', 'move sleeptalk');
		assert.equal(user.volatiles['thornofmalice']?.thorns, 3);
		assert.statStage(user, 'atk', 4);
	});

	it('should consume 1 counter and lower the foe\'s Atk and Def on contact', () => {
		battle = common.createBattle([[
			{ species: 'blackrosedragon', ability: 'noability', moves: ['thornofmalice', 'tackle'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		const user = battle.p1.active[0];
		const target = battle.p2.active[0];

		battle.makeChoices('move thornofmalice', 'move sleeptalk');
		battle.makeChoices('move tackle', 'move sleeptalk');

		assert.equal(user.volatiles['thornofmalice']?.thorns, 0);
		assert.statStage(user, 'atk', 1);
		assert.statStage(user, 'def', 0);
		assert.statStage(target, 'atk', -1);
		assert.statStage(target, 'def', -1);
	});

	it('should not consume a counter or lower stats on non-contact moves', () => {
		battle = common.createBattle([[
			{ species: 'blackrosedragon', ability: 'noability', moves: ['thornofmalice', 'energyball'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['sleeptalk'] },
		]]);

		const user = battle.p1.active[0];
		const target = battle.p2.active[0];

		battle.makeChoices('move thornofmalice', 'move sleeptalk');
		battle.makeChoices('move energyball', 'move sleeptalk');

		assert.equal(user.volatiles['thornofmalice']?.thorns, 1);
		assert.statStage(target, 'atk', 0);
		assert.statStage(target, 'def', 0);
	});

	it('should stop lowering stats once all counters are depleted', () => {
		battle = common.createBattle([[
			{ species: 'blackrosedragon', ability: 'noability', moves: ['thornofmalice', 'tackle'] },
		], [
			{ species: 'timewizard', ability: 'noability', moves: ['recover'] },
		]]);

		const user = battle.p1.active[0];
		const target = battle.p2.active[0];

		battle.makeChoices('move thornofmalice', 'move recover');
		battle.makeChoices('move tackle', 'move recover');
		assert.equal(user.volatiles['thornofmalice']?.thorns, 0);
		assert.statStage(target, 'atk', -1);
		assert.statStage(target, 'def', -1);

		battle.makeChoices('move tackle', 'move recover');
		assert.statStage(target, 'atk', -1);
		assert.statStage(target, 'def', -1);
	});
});
