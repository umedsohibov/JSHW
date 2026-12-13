import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  Weapon, Arm, Bow, Sword, Knife, Staff, LongBow, Axe, StormStaff,
  Player, Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge, play,
} from '../src/game.js';

describe('Weapon and weapon classes', () => {
  it('tracks durability and limits it to zero', () => {
    const weapon = new Weapon('Тестовый меч', 20, 10, 1);
    weapon.takeDamage(5);
    assert.equal(weapon.durability, 5);
    weapon.takeDamage(50);
    assert.equal(weapon.durability, 0);
    assert.equal(weapon.isBroken(), true);
    assert.equal(weapon.getDamage(), 0);
  });

  it('reduces damage when durability is below thirty percent', () => {
    const bow = new Bow();
    bow.takeDamage(150);
    assert.equal(bow.getDamage(), 5);
  });

  it('keeps infinite durability for the arm', () => {
    const arm = new Arm();
    arm.takeDamage(1000);
    assert.equal(arm.durability, Infinity);
    assert.equal(arm.isBroken(), false);
  });

  it('creates the expected base and upgraded weapon stats', () => {
    assert.equal(new Sword().attack, 25);
    assert.equal(new Knife().durability, 300);
    assert.equal(new Staff().range, 2);
    assert.equal(new LongBow().range, 4);
    assert.equal(new Axe().durability, 800);
    assert.equal(new StormStaff().attack, 10);
  });
});

describe('Player classes and combat', () => {
  it('initializes the base player and clamps life at zero', () => {
    const player = new Player(4, 'Тест');
    assert.equal(player.position, 4);
    assert.equal(player.name, 'Тест');
    assert.equal(player.life, 100);
    player.takeDamage(200);
    assert.equal(player.life, 0);
    assert.equal(player.isDead(), true);
  });

  it('moves no farther than the speed limit', () => {
    const warrior = new Warrior(0, 'Воин');
    warrior.moveRight(5);
    assert.equal(warrior.position, 2);
    warrior.move(-1);
    assert.equal(warrior.position, 1);
  });

  it('selects the living opponent with the lowest health', () => {
    const warrior = new Warrior(0, 'Воин');
    const mage = new Mage(2, 'Маг');
    const archer = new Archer(3, 'Лучник');
    archer.life = 12;
    assert.equal(warrior.chooseEnemy([warrior, mage, archer]), archer);
  });

  it('applies mage and warrior class behavior', () => {
    const mage = new Mage(0, 'Маг');
    mage.isAttackBlocked = () => false;
    mage.dodged = () => false;
    mage.takeAttack(20);
    assert.equal(mage.life, 60);
    assert.equal(mage.magic, 88);

    const warrior = new Warrior(0, 'Воин');
    warrior.life = 40;
    warrior.magic = 0;
    warrior.isAttackBlocked = () => false;
    warrior.dodged = () => false;
    warrior.takeAttack(10);
    assert.equal(warrior.life, 30);
  });

  it('provides all required upgraded character classes', () => {
    assert.ok(new Dwarf(0, 'Гном') instanceof Warrior);
    assert.ok(new Crossbowman(0, 'Арбалетчик') instanceof Archer);
    assert.ok(new Demiurge(0, 'Демиург') instanceof Mage);
    assert.ok(new Crossbowman(0, 'Лучник').weapon instanceof LongBow);
  });

  it('moves into range and damages an opponent during a turn', () => {
    const warrior = new Warrior(0, 'Воин');
    const mage = new Mage(8, 'Маг');
    mage.position = 3;
    warrior.getLuck = () => 0.9;
    mage.isAttackBlocked = () => false;
    mage.dodged = () => false;
    warrior.moveToEnemy(mage);
    assert.equal(warrior.position, 2);
    warrior.position = 2;
    warrior.tryAttack(mage);
    assert.ok(mage.life < 70);
  });

  it('resolves a battle and returns the winner', () => {
    const warrior = new Warrior(0, 'Воин');
    const mage = new Mage(1, 'Маг');
    warrior.life = 10;
    mage.life = 10;
    warrior.turn = () => mage.takeDamage(10);
    const result = play([warrior, mage], { maxRounds: 4 });
    assert.equal(result.winner, warrior);
    assert.equal(result.rounds, 1);
    assert.equal(result.draw, false);
  });
});
