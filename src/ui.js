const defaultNames = ['Артём', 'Лея', 'Рагнар', 'Мира', 'Торин', 'Элиан'];

export class ArenaController {
  constructor(playerClasses) {
    this.playerClasses = playerClasses;
    this.fighters = [];
    this.round = 0;
    this.battleEnded = false;
    this.rosterElement = document.querySelector('#roster');
    this.countElement = document.querySelector('#fighter-count');
    this.startButton = document.querySelector('#start-battle');
    this.battleSection = document.querySelector('#battlefield-section');
    this.battlefield = document.querySelector('#battlefield');
    this.logElement = document.querySelector('#battle-log');
    this.statusElement = document.querySelector('#battle-status');
    this.roundElement = document.querySelector('#round-number');
    this.nextButton = document.querySelector('#next-round');
    this.newBattleButton = document.querySelector('#new-battle');
  }

  addFighter(className) {
    if (this.fighters.length >= 6 || !this.playerClasses[className]) {
      return;
    }

    const { PlayerClass } = this.playerClasses[className];
    const fighterIndex = this.fighters.length;
    const position = fighterIndex % 2 === 0 ? fighterIndex * 2 : -(fighterIndex * 2);
    const fighter = new PlayerClass(position, defaultNames[fighterIndex]);
    fighter.id = `${className}-${fighterIndex}`;
    fighter.onLog = (message) => this.addLog(message);
    this.fighters.push(fighter);
    this.renderRoster();
  }

  removeFighter(id) {
    this.fighters = this.fighters.filter((fighter) => fighter.id !== id);
    this.fighters.forEach((fighter, index) => {
      fighter.name = defaultNames[index];
      fighter.id = `${fighter.constructor.name}-${index}`;
    });
    this.renderRoster();
  }

  createRandomTeam() {
    this.fighters = [];
    const classNames = Object.keys(this.playerClasses);
    for (let i = 0; i < 4; i += 1) {
      const randomClass = classNames[Math.floor(Math.random() * classNames.length)];
      this.addFighter(randomClass);
    }
  }

  renderRoster() {
    this.countElement.textContent = this.fighters.length;
    this.startButton.disabled = this.fighters.length < 2;

    if (this.fighters.length === 0) {
      this.rosterElement.innerHTML = '<div class="empty-roster">Выбери класс и добавь минимум двух героев на арену.</div>';
      return;
    }

    this.rosterElement.innerHTML = this.fighters.map((fighter) => {
      const details = this.playerClasses[fighter.constructor.name];
      return `<article class="fighter-card" style="--fighter-glow: ${details.color}">
        <div class="fighter-card-top"><span class="fighter-class">${details.title}</span>
          <button class="remove-fighter" data-id="${fighter.id}" aria-label="Убрать ${fighter.name}">×</button></div>
        <h3 class="fighter-name">${fighter.name}</h3>
        <div class="fighter-stats"><span>ЗДОРОВЬЕ<b>${fighter.life}</b></span>
          <span>УРОН<b>${fighter.attack + fighter.weapon.attack}</b></span>
          <span>ОРУЖИЕ<b>${fighter.weapon.name}</b></span></div>
      </article>`;
    }).join('');

    this.rosterElement.querySelectorAll('.remove-fighter').forEach((button) => {
      button.addEventListener('click', () => this.removeFighter(button.dataset.id));
    });
  }

  startBattle() {
    if (this.fighters.length < 2) {
      return;
    }

    this.battleSection.classList.remove('hidden');
    this.logElement.innerHTML = '';
    this.round = 0;
    this.battleEnded = false;
    this.fighters.forEach((fighter, index) => {
      fighter.onLog = (message) => this.addLog(message);
      const startPositions = [-4, 4, -7, 7, -10, 10];
      fighter.position = startPositions[index];
    });
    this.fighters.forEach((fighter, index) => {
      fighter.onLog = (message) => this.addLog(message);
      const startPositions = [-4, 4, -7, 7, -10, 10];
      fighter.position = startPositions[index];
    });
    this.nextButton.classList.remove('hidden');
    this.newBattleButton.classList.add('hidden');
    this.statusElement.textContent = 'Бой начался. Ходы выполняются по одному раунду.';
    this.renderBattlefield();
    this.battleSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.addLog('На арену выходят бойцы. Пусть победит сильнейший!');
  }

  nextRound() {
    if (this.battleEnded) {
      return;
    }

    this.round += 1;
    this.roundElement.textContent = this.round;
    this.fighters.forEach((fighter) => {
      if (!this.battleEnded) {
        fighter.turn(this.fighters);
      }
    });
    this.renderBattlefield();

    const remainingPlayers = this.fighters.filter((fighter) => !fighter.isDead());
    if (remainingPlayers.length <= 1) {
      this.battleEnded = true;
      this.nextButton.classList.add('hidden');
      this.newBattleButton.classList.remove('hidden');
      const winner = remainingPlayers[0] || null;
      this.statusElement.textContent = winner
        ? `Победитель — ${winner.name}!`
        : 'Все бойцы повержены.';
      if (winner) {
        this.addLog(`🏆 ${winner.name} остаётся последним героем арены!`);
      }
      return;
    }

    this.statusElement.textContent = `Раунд ${this.round} завершён. Продолжить бой?`;
  }

  resetBattle() {
    this.fighters = [];
    this.round = 0;
    this.battleEnded = false;
    this.battleSection.classList.add('hidden');
    this.renderRoster();
    document.querySelector('#battle-setup').scrollIntoView({ behavior: 'smooth' });
  }

  renderBattlefield() {
    const icons = Object.fromEntries(
      Object.entries(this.playerClasses).map(([name, details]) => [name, details.icon]),
    );

    this.battlefield.innerHTML = this.fighters.map((fighter) => {
      const lifePercent = Math.max(0, fighter.life / this.getInitialLife(fighter) * 100);
      const statusClass = fighter.isDead() ? ' dead' : '';
      return `<article class="arena-fighter${statusClass}" style="transform: translateX(${fighter.position * 4}px)">
        <div class="arena-avatar">${icons[fighter.constructor.name]}</div>
        <div class="arena-name">${fighter.name}</div>
        <div class="arena-class">${fighter.description} · ${fighter.weapon.name}</div>
        <div class="health-track"><div class="health-bar" style="width: ${lifePercent}%"></div></div>
        <div class="arena-life"><span>HP</span><span>${Math.ceil(fighter.life)} / ${this.getInitialLife(fighter)}</span></div>
      </article>`;
    }).join('');
  }

  getInitialLife(fighter) {
    const lifeByClass = {
      Warrior: 120,
      Archer: 80,
      Mage: 70,
      Dwarf: 130,
      Crossbowman: 85,
      Demiurge: 80,
    };
    return lifeByClass[fighter.constructor.name] || 100;
  }

  addLog(message) {
    const item = document.createElement('li');
    item.textContent = message;
    this.logElement.prepend(item);
    while (this.logElement.children.length > 30) {
      this.logElement.lastElementChild.remove();
    }
  }
}
