import { defineStore } from 'pinia';

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const formatTime = () => {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
};

const formatTimestamp = () => {
  const now = new Date();
  return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
};

const resourceNameMap = {
  food: '食物',
  water: '淡水',
  wood: '木材',
  stone: '石头'
};

const statusNameMap = {
  idle: '空闲',
  working: '工作中',
  resting: '休息中',
  injured: '受伤',
  sick: '生病'
};

export default defineStore('game', {
  state: () => ({
    resources: {
      food: 100,
      water: 100,
      wood: 100,
      stone: 100
    },
    members: [
      {
        id: 1,
        name: '队长',
        avatar: '👨',
        health: 100,
        hunger: 100,
        thirst: 100,
        energy: 100,
        status: 'idle',
        role: '探险队队长',
        skills: ['采集', '领导']
      },
      {
        id: 2,
        name: '工匠',
        avatar: '👩',
        health: 100,
        hunger: 100,
        thirst: 100,
        energy: 100,
        status: 'idle',
        role: '建造专家',
        skills: ['建造', '制作']
      },
      {
        id: 3,
        name: '猎人',
        avatar: '🧑',
        health: 100,
        hunger: 100,
        thirst: 100,
        energy: 100,
        status: 'idle',
        role: '狩猎专家',
        skills: ['狩猎', '战斗']
      }
    ],
    mapGrid: [
      { type: 'forest', icon: '🌳', explored: true, danger: 1, description: '茂密的森林，木材和食物丰富' },
      { type: 'forest', icon: '🌳', explored: true, danger: 1, description: '幽静的树林，有野果可采摘' },
      { type: 'mountain', icon: '🏔️', explored: false, danger: 3, description: '险峻的山地，蕴含丰富石材' },
      { type: 'ocean', icon: '🌊', explored: false, danger: 2, description: '广阔的海洋，可能有鱼类' },
      { type: 'camp', icon: '🏠', explored: true, danger: 0, description: '你的营地，安全的休息场所' },
      { type: 'forest', icon: '🌳', explored: false, danger: 2, description: '未知的深林区域' },
      { type: 'ocean', icon: '🌊', explored: false, danger: 2, description: '海岸区域，可能发现贝壳' },
      { type: 'mountain', icon: '🏔️', explored: false, danger: 4, description: '未知的高山，可能有矿脉' },
      { type: 'river', icon: '🏞️', explored: false, danger: 1, description: '清澈的河流，淡水资源' }
    ],
    messageLog: [
      { time: '00:00', content: '你来到了一个荒岛，开始你的生存之旅吧！', type: 'info' }
    ],
    eventHistory: [],
    currentEventId: null,
    eventCounter: 0
  }),

  getters: {
    getSnapshot: (state) => () => ({
      resources: deepClone(state.resources),
      members: deepClone(state.members),
      mapGrid: deepClone(state.mapGrid)
    }),

    getEventById: (state) => (id) => {
      return state.eventHistory.find((e) => e.id === id);
    },

    getRecentEvents: (state) => (limit = 20) => {
      return state.eventHistory.slice(-limit).reverse();
    },

    getMemberById: (state) => (id) => {
      return state.members.find((m) => m.id === id);
    },

    exploredCount: (state) => {
      return state.mapGrid.filter((c) => c.explored).length;
    },

    totalCells: (state) => state.mapGrid.length
  },

  actions: {
    addMessage(content, type = 'info') {
      const time = formatTime();
      this.messageLog.push({ time, content, type });
      if (this.messageLog.length > 50) {
        this.messageLog.shift();
      }
      return { time, content, type };
    },

    takeSnapshot() {
      return {
        resources: deepClone(this.resources),
        members: deepClone(this.members),
        mapGrid: deepClone(this.mapGrid)
      };
    },

    computeResourceChanges(before, after) {
      const changes = {};
      const keys = ['food', 'water', 'wood', 'stone'];
      for (const key of keys) {
        const diff = after[key] - before[key];
        if (diff !== 0) {
          changes[key] = diff;
        }
      }
      return changes;
    },

    computeMemberChanges(beforeMembers, afterMembers) {
      const changes = [];
      for (let i = 0; i < beforeMembers.length; i++) {
        const before = beforeMembers[i];
        const after = afterMembers[i];
        if (!before || !after) continue;
        const memberChanges = {};
        const keys = ['health', 'hunger', 'thirst', 'energy', 'status'];
        for (const key of keys) {
          if (before[key] !== after[key]) {
            memberChanges[key] = { before: before[key], after: after[key] };
          }
        }
        if (Object.keys(memberChanges).length > 0) {
          changes.push({
            memberId: before.id,
            memberName: before.name,
            changes: memberChanges
          });
        }
      }
      return changes;
    },

    computeMapChanges(beforeMap, afterMap) {
      const changes = [];
      for (let i = 0; i < beforeMap.length; i++) {
        const before = beforeMap[i];
        const after = afterMap[i];
        if (JSON.stringify(before) !== JSON.stringify(after)) {
          changes.push({
            cellIndex: i,
            before: deepClone(before),
            after: deepClone(after)
          });
        }
      }
      return changes;
    },

    recordEvent({ actionName, actionIcon, description, category, before, after, result = 'success', duration = 0, logs = [] }) {
      this.eventCounter += 1;
      const event = {
        id: this.eventCounter,
        timestamp: formatTimestamp(),
        actionName,
        actionIcon,
        description,
        category,
        before,
        after,
        changes: {
          resources: this.computeResourceChanges(before.resources, after.resources),
          members: this.computeMemberChanges(before.members, after.members),
          map: this.computeMapChanges(before.mapGrid, after.mapGrid)
        },
        result,
        duration,
        logs
      };
      this.eventHistory.push(event);
      if (this.eventHistory.length > 100) {
        this.eventHistory.shift();
      }
      this.currentEventId = event.id;
      return event;
    },

    setCurrentEvent(id) {
      this.currentEventId = id;
    },

    updateResources(changes) {
      for (const [key, value] of Object.entries(changes)) {
        if (this.resources.hasOwnProperty(key)) {
          this.resources[key] = Math.max(0, this.resources[key] + value);
        }
      }
    },

    setResources(resources) {
      this.resources = deepClone(resources);
    },

    updateMember(memberId, changes) {
      const index = this.members.findIndex((m) => m.id === memberId);
      if (index !== -1) {
        this.members[index] = { ...this.members[index], ...changes };
      }
    },

    updateAllMembers(changes) {
      for (let i = 0; i < this.members.length; i++) {
        this.members[i] = { ...this.members[i], ...changes };
      }
    },

    setMemberStatus(memberId, status) {
      this.updateMember(memberId, { status });
    },

    setAllMembersStatus(status) {
      this.updateAllMembers({ status });
    },

    consumeMemberStats(hungerCost = 0, thirstCost = 0, energyCost = 0, healthCost = 0) {
      for (let i = 0; i < this.members.length; i++) {
        const m = this.members[i];
        m.hunger = Math.max(0, m.hunger - hungerCost);
        m.thirst = Math.max(0, m.thirst - thirstCost);
        m.energy = Math.max(0, m.energy - energyCost);
        m.health = Math.max(0, Math.min(100, m.health - healthCost));

        if (m.hunger <= 20 || m.thirst <= 20) {
          m.status = m.health <= 30 ? 'injured' : 'working';
        }
        if (m.energy <= 20) {
          m.status = 'resting';
        }
      }
    },

    exploreCell(index) {
      if (this.mapGrid[index]) {
        this.mapGrid[index].explored = true;
      }
    },

    checkResources(cost) {
      for (const [resource, amount] of Object.entries(cost)) {
        if (this.resources[resource] < amount) {
          return false;
        }
      }
      return true;
    },

    resetGame() {
      this.resources = { food: 100, water: 100, wood: 100, stone: 100 };
      this.members = [
        {
          id: 1,
          name: '队长',
          avatar: '👨',
          health: 100,
          hunger: 100,
          thirst: 100,
          energy: 100,
          status: 'idle',
          role: '探险队队长',
          skills: ['采集', '领导']
        },
        {
          id: 2,
          name: '工匠',
          avatar: '👩',
          health: 100,
          hunger: 100,
          thirst: 100,
          energy: 100,
          status: 'idle',
          role: '建造专家',
          skills: ['建造', '制作']
        },
        {
          id: 3,
          name: '猎人',
          avatar: '🧑',
          health: 100,
          hunger: 100,
          thirst: 100,
          energy: 100,
          status: 'idle',
          role: '狩猎专家',
          skills: ['狩猎', '战斗']
        }
      ];
      this.mapGrid = [
        { type: 'forest', icon: '🌳', explored: true, danger: 1, description: '茂密的森林，木材和食物丰富' },
        { type: 'forest', icon: '🌳', explored: true, danger: 1, description: '幽静的树林，有野果可采摘' },
        { type: 'mountain', icon: '🏔️', explored: false, danger: 3, description: '险峻的山地，蕴含丰富石材' },
        { type: 'ocean', icon: '🌊', explored: false, danger: 2, description: '广阔的海洋，可能有鱼类' },
        { type: 'camp', icon: '🏠', explored: true, danger: 0, description: '你的营地，安全的休息场所' },
        { type: 'forest', icon: '🌳', explored: false, danger: 2, description: '未知的深林区域' },
        { type: 'ocean', icon: '🌊', explored: false, danger: 2, description: '海岸区域，可能发现贝壳' },
        { type: 'mountain', icon: '🏔️', explored: false, danger: 4, description: '未知的高山，可能有矿脉' },
        { type: 'river', icon: '🏞️', explored: false, danger: 1, description: '清澈的河流，淡水资源' }
      ];
      this.messageLog = [
        { time: '00:00', content: '重新开始游戏！欢迎来到海岛生存。', type: 'info' }
      ];
      this.eventHistory = [];
      this.currentEventId = null;
      this.eventCounter = 0;
    }
  }
});
