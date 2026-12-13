export class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    if (Number.isFinite(this.durability)) {
      this.durability = Math.max(0, this.durability - Math.max(0, damage));
    }
  }

  getDamage() {
    if (this.durability === 0) {
      return 0;
    }

    return this.durability >= this.initDurability * 0.3
      ? this.attack
      : this.attack / 2;
  }

  isBroken() {
    return this.durability === 0;
  }
}

export class Arm extends Weapon {
  constructor() { super('Рука', 1, Infinity, 1); }
}

export class Bow extends Weapon {
  constructor() { super('Лук', 10, 200, 3); }
}

export class Sword extends Weapon {
  constructor() { super('Меч', 25, 500, 1); }
}

export class Knife extends Weapon {
  constructor() { super('Нож', 5, 300, 1); }
}

export class Staff extends Weapon {
  constructor() { super('Посох', 8, 300, 2); }
}

export class LongBow extends Bow {
  constructor() {
    super();
    this.name = 'Длинный лук';
    this.attack = 15;
    this.range = 4;
  }
}

export class Axe extends Sword {
  constructor() {
    super();
    this.name = 'Секира';
    this.attack = 27;
    this.durability = 800;
    this.initDurability = 800;
  }
}

export class StormStaff extends Staff {
  constructor() {
    super();
    this.name = 'Посох Бури';
    this.attack = 10;
    this.range = 3;
  }
}

export class Player {
  constructor(position = 0, name = 'Игрок') {
    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
    this.weaponProgression = [Sword, Knife, Arm];
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range || distance <= 0) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - Math.max(0, damage));
    this.log(`${this.name} получает ${damage.toFixed(1)} урона.`);
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    this.position -= Math.min(Math.abs(distance), this.speed);
  }

  moveRight(distance) {
    this.position += Math.min(Math.abs(distance), this.speed);
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.log(`${this.name} блокирует удар оружием.`);
      this.checkWeapon();
      return;
    }

    if (this.dodged()) {
      this.log(`${this.name} уклоняется от удара.`);
      return;
    }

    this.takeDamage(damage);
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    const currentIndex = this.weaponProgression.findIndex(
      (WeaponType) => this.weapon instanceof WeaponType,
    );
    const nextWeapon = this.weaponProgression[currentIndex + 1];

    if (nextWeapon) {
      this.weapon = new nextWeapon();
      this.log(`${this.name} меняет оружие на «${this.weapon.name}».`);
    }
  }

  tryAttack(enemy) {
    if (enemy.isDead() || this.isDead()) {
      return;
    }

    const distance = Math.abs(this.position - enemy.position);
    if (distance > this.weapon.range) {
      this.log(`${this.name} не достаёт до ${enemy.name}.`);
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    this.checkWeapon();
    const damage = this.getDamage(distance);

    if (this.position === enemy.position) {
      enemy.moveRight(1);
      enemy.takeAttack(damage * 2);
      this.log(`${this.name} отбрасывает ${enemy.name} на 1 позицию.`);
      return;
    }

    enemy.takeAttack(damage);
  }

  chooseEnemy(players) {
    return players
      .filter((player) => player !== this && !player.isDead())
      .sort((first, second) => first.life - second.life)[0] || null;
  }

  moveToEnemy(enemy) {
    if (!enemy) {
      return;
    }

    const distance = Math.abs(this.position - enemy.position);
    if (distance <= this.weapon.range) {
      return;
    }

    const direction = enemy.position > this.position ? 1 : -1;
    this.move(direction * this.speed);
  }

  turn(players) {
    if (this.isDead()) {
      return;
    }

    const enemy = this.chooseEnemy(players);
    if (!enemy) {
      return;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }

  log(message) {
    if (typeof this.onLog === 'function') {
      this.onLog(message);
    }
  }
}

export class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
    this.weaponProgression = [Sword, Knife, Arm];
    this.receivedHits = 0;
  }

  takeAttack(damage) {
    this.receivedHits += 1;
    if (this.life < 50 && this.magic > 0 && this.getLuck() > 0.8) {
      const magicDamage = Math.min(this.magic, damage);
      this.magic -= magicDamage;
      this.log(`${this.name} принимает ${magicDamage.toFixed(1)} урона магией.`);
      damage -= magicDamage;
    }

    if (damage > 0) {
      Player.prototype.takeAttack.call(this, damage);
    }
  }
}

export class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
    this.weaponProgression = [Bow, Knife, Arm];
  }

  getDamage(distance) {
    if (distance > this.weapon.range || distance <= 0) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck()
      * distance / this.weapon.range;
  }
}

export class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.magic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
    this.weaponProgression = [Staff, Knife, Arm];
  }

  takeAttack(damage) {
    if (this.magic > 50) {
      this.magic = Math.max(0, this.magic - 12);
      super.takeAttack(damage / 2);
      return;
    }

    super.takeAttack(damage);
  }
}

export class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.attack = 15;
    this.magic = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.weaponProgression = [Axe, Knife, Arm];
  }

  takeAttack(damage) {
    this.receivedHits += 1;
    if (this.receivedHits % 6 === 0 && this.getLuck() > 0.5) {
      Player.prototype.takeAttack.call(this, damage / 2);
    } else {
      Player.prototype.takeAttack.call(this, damage);
    }
  }
}

export class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
    this.weaponProgression = [LongBow, Knife, Arm];
  }
}

export class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
    this.weaponProgression = [StormStaff, Knife, Arm];
  }

  getDamage(distance) {
    const damage = super.getDamage(distance);
    return this.magic > 0 && this.getLuck() > 0.6 ? damage * 1.5 : damage;
  }
}

export function play(players, options = {}) {
  const maxRounds = options.maxRounds || 500;
  let rounds = 0;

  while (players.filter((player) => !player.isDead()).length > 1 && rounds < maxRounds) {
    rounds += 1;
    players.forEach((player) => player.turn(players));
  }

  const remainingPlayers = players.filter((player) => !player.isDead());
  return {
    winner: remainingPlayers.length === 1 ? remainingPlayers[0] : null,
    rounds,
    draw: remainingPlayers.length > 1 && rounds >= maxRounds,
  };
}
