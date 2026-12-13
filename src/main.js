import {
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge,
} from './game.js';
import { ArenaController } from './ui.js';

const playerClasses = {
  Warrior: { PlayerClass: Warrior, title: 'Воин', color: '#ff9678', icon: '⚔' },
  Archer: { PlayerClass: Archer, title: 'Лучник', color: '#a9e879', icon: '➶' },
  Mage: { PlayerClass: Mage, title: 'Маг', color: '#a997ff', icon: '✧' },
  Dwarf: { PlayerClass: Dwarf, title: 'Гном', color: '#f3b665', icon: '⛏' },
  Crossbowman: { PlayerClass: Crossbowman, title: 'Арбалетчик', color: '#76d8d1', icon: '➶' },
  Demiurge: { PlayerClass: Demiurge, title: 'Демиург', color: '#ed85ce', icon: '✦' },
};

const arena = new ArenaController(playerClasses);

document.querySelector('#add-fighter').addEventListener('click', () => {
  arena.addFighter(document.querySelector('#class-select').value);
});

document.querySelector('#random-team').addEventListener('click', () => {
  arena.createRandomTeam();
});

document.querySelector('#start-battle').addEventListener('click', () => {
  arena.startBattle();
});

document.querySelector('#next-round').addEventListener('click', () => {
  arena.nextRound();
});

document.querySelector('#new-battle').addEventListener('click', () => {
  arena.resetBattle();
});

arena.renderRoster();
