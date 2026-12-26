/** 每 100 g 可食部的营养成分。能量单位为 kJ，其余营养素单位为 g。 */
export interface Food {
  id: string;
  name: string;
  aliases: string[];
  category: '主食' | '蛋白质' | '蔬菜' | '水果';
  energyKj: number;
  protein: number;
  fat: number;
  carbs: number;
  source: string;
  sourceUrl: string;
}

// https://www.nist.gov/glossary-term/19621
const kjPerKcal = 4.184;
export const toKcal = (kj: number): number => kj / kjPerKcal;

// 中国疾控中心营养与健康所的原始条目注明，未经许可不得用于商业目的。
const chinaTable = (id: number) => ({
  source: '中国食物成分表',
  sourceUrl: `https://nlc.chinanutri.cn/fq/foodinfo/${id}.html`
});

const usda = (id: number) => ({
  source: 'USDA FoodData Central',
  sourceUrl: `https://fdc.nal.usda.gov/food-details/${id}/nutrients`
});

export const exchangeFoods = {
  rice: {
    id: 'rice', name: '米饭（蒸熟）', category: '主食',
    aliases: ['米饭（蒸，均值）', '白米饭', '熟米饭', '蒸米饭', '白饭'],
    energyKj: 493, protein: 2.6, fat: 0.3, carbs: 25.9,
    ...chinaTable(287)
  },
  mantou: {
    id: 'mantou', name: '馒头（均值）', category: '主食',
    aliases: ['白馒头', '馍'],
    energyKj: 947, protein: 7, fat: 1.1, carbs: 47,
    ...chinaTable(272)
  },
  pumpkin: {
    id: 'pumpkin', name: '南瓜（鲜）', category: '蔬菜',
    aliases: ['倭瓜', '番瓜', '鲜南瓜', '生南瓜'],
    energyKj: 99, protein: 0.7, fat: 0.1, carbs: 5.3,
    ...chinaTable(426)
  }
} satisfies Record<string, Food>;

export const foods: Food[] = [
  exchangeFoods.rice,
  {
    id: 'chicken', name: '鸡胸肉（去皮焖熟）', category: '蛋白质',
    aliases: ['鸡胸肉（熟，炖/焖）', '熟鸡胸肉', '鸡胸脯肉', '炖鸡胸', '焖鸡胸', 'braised'],
    energyKj: 695, protein: 32.1, fat: 3.24, carbs: 0,
    ...usda(331960)
  },
  {
    id: 'egg', name: '鸡蛋（全蛋）', category: '蛋白质',
    aliases: ['鸡蛋（全蛋，均值）', '全鸡蛋'],
    energyKj: 599, protein: 13.3, fat: 8.8, carbs: 2.8,
    ...chinaTable(978)
  },
  {
    id: 'banana', name: '香蕉', category: '水果',
    aliases: ['甘蕉'],
    energyKj: 394, protein: 1.4, fat: 0.2, carbs: 22,
    ...chinaTable(726)
  },
  {
    id: 'broccoli', name: '西兰花', category: '蔬菜',
    aliases: ['绿菜花', '西蓝花', '青花菜'],
    energyKj: 151, protein: 4.1, fat: 0.6, carbs: 4.3,
    ...chinaTable(465)
  },
  exchangeFoods.mantou,
  {
    id: 'sweetPotato', name: '红薯（红心）', category: '主食',
    aliases: ['甘薯（红心，红薯）', '地瓜', '山芋', '番薯', '红心红薯'],
    energyKj: 432, protein: 1.1, fat: 0.2, carbs: 24.7,
    ...chinaTable(316)
  },
  {
    id: 'apple', name: '苹果（均值）', category: '水果',
    aliases: ['apple'],
    energyKj: 229, protein: 0.2, fat: 0.2, carbs: 13.5,
    ...chinaTable(613)
  },
  {
    id: 'rawRice', name: '大米（生）', category: '主食',
    aliases: ['稻米（生，均值）', '生米', '生大米', '白米'],
    energyKj: 1473, protein: 7.4, fat: 0.8, carbs: 77.9,
    ...chinaTable(280)
  },
  {
    id: 'rawChicken', name: '鸡胸肉（生）', category: '蛋白质',
    aliases: ['鸡胸脯肉（生）', '生鸡胸肉', '鸡脯肉'],
    energyKj: 557, protein: 19.4, fat: 5, carbs: 2.5,
    ...chinaTable(880)
  },
  {
    id: 'eggWhite', name: '鸡蛋白', category: '蛋白质',
    aliases: ['蛋清', '鸡蛋清'],
    energyKj: 254, protein: 11.6, fat: 0.1, carbs: 3.1,
    ...chinaTable(982)
  },
  {
    id: 'drumstick', name: '鸡小腿（去皮炖熟）', category: '蛋白质',
    // 旧名称仅保留为检索别名。原始条目为去皮炖鸡小腿，不含卤汁。
    aliases: ['鸡腿', '卤鸡腿（参考：鸡小腿/腿棒，熟，braised）', '鸡棒腿', '琵琶腿', '炖鸡腿', '熟鸡腿', 'stewed'],
    energyKj: 148 * kjPerKcal, protein: 23.7, fat: 5.9, carbs: 0,
    ...usda(2706015)
  },
  {
    id: 'potato', name: '土豆（马铃薯）', category: '主食',
    aliases: ['马铃薯（土豆）', '洋芋'],
    energyKj: 328, protein: 2, fat: 0.2, carbs: 17.2,
    ...chinaTable(313)
  },
  {
    id: 'noodles', name: '面条（生）', category: '主食',
    aliases: ['面条（均值）', '鲜面', '生面条', '湿面'],
    energyKj: 1212, protein: 8.3, fat: 0.7, carbs: 61.9,
    ...chinaTable(264)
  },
  {
    id: 'driedNoodles', name: '挂面（干）', category: '主食',
    aliases: ['挂面（干，均值）', '干面', '干挂面', '面条'],
    energyKj: 1476, protein: 10.3, fat: 0.6, carbs: 75.6,
    ...chinaTable(261)
  },
  {
    id: 'instantNoodles', name: '方便面（干）', category: '主食',
    aliases: ['方便面饼（干）', '泡面', '速食面'],
    energyKj: 1983, protein: 9.5, fat: 21.1, carbs: 61.6,
    ...chinaTable(1291)
  },
  exchangeFoods.pumpkin,
  {
    id: 'tomato', name: '番茄', category: '蔬菜',
    aliases: ['西红柿', '洋柿子'],
    energyKj: 86, protein: 0.9, fat: 0.2, carbs: 4,
    ...chinaTable(405)
  },
  {
    id: 'cucumber', name: '黄瓜（鲜）', category: '蔬菜',
    aliases: ['胡瓜', '青瓜'],
    energyKj: 66, protein: 0.8, fat: 0.2, carbs: 2.9,
    ...chinaTable(422)
  },
  {
    id: 'spinach', name: '菠菜（鲜）', category: '蔬菜',
    aliases: ['赤根菜'],
    energyKj: 116, protein: 2.6, fat: 0.3, carbs: 4.5,
    ...chinaTable(473)
  },
  {
    id: 'carrot', name: '胡萝卜（黄）', category: '蔬菜',
    aliases: ['黄胡萝卜'],
    energyKj: 193, protein: 1.4, fat: 0.2, carbs: 10.2,
    ...chinaTable(381)
  },
  {
    id: 'cabbage', name: '大白菜（均值）', category: '蔬菜',
    aliases: ['白菜', '黄芽菜'],
    energyKj: 76, protein: 1.5, fat: 0.1, carbs: 3.2,
    ...chinaTable(450)
  },
  {
    id: 'orange', name: '橙子', category: '水果',
    aliases: ['橙', '甜橙'],
    energyKj: 204, protein: 0.8, fat: 0.2, carbs: 11.1,
    ...chinaTable(704)
  },
  {
    id: 'grapes', name: '葡萄（均值）', category: '水果',
    aliases: ['提子'],
    energyKj: 187, protein: 0.5, fat: 0.2, carbs: 10.3,
    ...chinaTable(684)
  }
];
