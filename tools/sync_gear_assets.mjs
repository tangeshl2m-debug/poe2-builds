import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'assets', 'gear');
const manifestOut = process.argv[2] || null;

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  'Accept-Language': 'ru-RU,ru;q=0.9,en;q=0.8',
};

// All ~75 curated items covering all 10 classes & 30 builds
const ITEM_SPECS = [
  // === WEAPONS ===
  { id: 'cultist_greathammer', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Cultist Greathammer', itemClassEn: 'Two Hand Mace', slugs: ['Cultist_Greathammer'], cat: 'Two_Hand_Maces' },
  { id: 'massive_greathammer', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Massive Greathammer', itemClassEn: 'Two Hand Mace', slugs: ['Massive_Greathammer', 'Crumbling_Maul', 'Ruination_Maul'], cat: 'Two_Hand_Maces' },
  { id: 'smithing_hammer', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Smithing Hammer', itemClassEn: 'One Hand Mace', slugs: ['Smithing_Hammer', 'Brigand_Mace', 'Construct_Hammer'], cat: 'One_Hand_Maces' },
  { id: 'dyad_crossbow', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Dyad Crossbow', itemClassEn: 'Crossbow', slugs: ['Dyad_Crossbow'], cat: 'Crossbows' },
  { id: 'bombard_crossbow', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Bombard Crossbow', itemClassEn: 'Crossbow', slugs: ['Bombard_Crossbow'], cat: 'Crossbows' },
  { id: 'siege_crossbow', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Siege Crossbow', itemClassEn: 'Crossbow', slugs: ['Siege_Crossbow', 'Desolate_Crossbow'], cat: 'Crossbows' },
  { id: 'dualstring_bow', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Dualstring Bow', itemClassEn: 'Bow', slugs: ['Dualstring_Bow', 'Gemini_Bow'], cat: 'Bows' },
  { id: 'cultist_bow', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Cultist Bow', itemClassEn: 'Bow', slugs: ['Cultist_Bow', 'Obliterator_Bow'], cat: 'Bows' },
  { id: 'seaglass_spear', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [2, 4], nameEn: 'Seaglass Spear', itemClassEn: 'Spear', slugs: ['Seaglass_Spear'], cat: 'Spears' },
  { id: 'winged_spear', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [2, 4], nameEn: 'Winged Spear', itemClassEn: 'Spear', slugs: ['Winged_Spear'], cat: 'Spears' },
  { id: 'steelhead_spear', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [2, 4], nameEn: 'Steelhead Spear', itemClassEn: 'Spear', slugs: ['Steelhead_Spear', 'Broad_Spear', 'Forked_Spear'], cat: 'Spears' },
  { id: 'gothic_quarterstaff', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Gothic Quarterstaff', itemClassEn: 'Quarterstaff', slugs: ['Gothic_Quarterstaff', 'Crescent_Quarterstaff'], cat: 'Quarterstaves' },
  { id: 'crackling_quarterstaff', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Crackling Quarterstaff', itemClassEn: 'Quarterstaff', slugs: ['Crackling_Quarterstaff', 'Arcing_Quarterstaff'], cat: 'Quarterstaves' },
  { id: 'siphoning_wand', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [1, 3], nameEn: 'Siphoning Wand', itemClassEn: 'Wand', slugs: ['Siphoning_Wand'], cat: 'Wands' },
  { id: 'withered_wand', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [1, 3], nameEn: 'Withered Wand', itemClassEn: 'Wand', slugs: ['Withered_Wand'], cat: 'Wands' },
  { id: 'chiming_staff', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Chiming Staff', itemClassEn: 'Staff', slugs: ['Chiming_Staff', 'Gelid_Staff'], cat: 'Staves' },
  { id: 'pyrophyte_staff', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Pyrophyte Staff', itemClassEn: 'Staff', slugs: ['Pyrophyte_Staff', 'Voltaic_Staff'], cat: 'Staves' },
  { id: 'rattling_sceptre', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Rattling Sceptre', itemClassEn: 'Sceptre', slugs: ['Rattling_Sceptre'], cat: 'Sceptres' },
  { id: 'trenchtimbre', slotType: 'offhand', rarity: 'unique', twoHanded: false, gridSize: [2, 3], nameEn: 'Trenchtimbre', itemClassEn: 'One Hand Mace', slugs: ['Trenchtimbre'], cat: 'Unique_item' },
  { id: 'beast_talisman', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Primal Talisman', itemClassEn: 'Talisman', slugs: ['Primal_Talisman', 'Frenzied_Talisman', 'Changeling_Talisman'], cat: 'Talismans' },
  { id: 'one_hand_sword', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Corsair Sword', itemClassEn: 'One Hand Sword', slugs: ['Corsair_Sword', 'Eternal_Sword', 'Jewelled_Foil'], cat: 'One_Hand_Swords', allowPoedbFallback: true },
  { id: 'two_hand_sword', slotType: 'weapon', rarity: 'rare', twoHanded: true, gridSize: [2, 4], nameEn: 'Exquisite Blade', itemClassEn: 'Two Hand Sword', slugs: ['Exquisite_Blade', 'Vaal_Greatsword', 'Reaver_Sword'], cat: 'Two_Hand_Swords', allowPoedbFallback: true },
  { id: 'dagger', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [1, 3], nameEn: 'Imperial Skean', itemClassEn: 'Dagger', slugs: ['Imperial_Skean', 'Ambusher', 'Demon_Dagger'], cat: 'Daggers', allowPoedbFallback: true },
  { id: 'claw', slotType: 'weapon', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Imperial Claw', itemClassEn: 'Claw', slugs: ['Imperial_Claw', 'Gemini_Claw', 'Terror_Claw'], cat: 'Claws', allowPoedbFallback: true },

  // === OFF-HANDS ===
  { id: 'tower_shield', slotType: 'offhand', rarity: 'rare', twoHanded: false, gridSize: [2, 4], nameEn: 'Stone Tower Shield', itemClassEn: 'Shield', slugs: ['Stone_Tower_Shield', 'Heraldic_Tower_Shield', 'Tawhoan_Tower_Shield'], cat: 'Shields' },
  { id: 'crest_shield', slotType: 'offhand', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Omen Crest Shield', itemClassEn: 'Shield', slugs: ['Omen_Crest_Shield', 'Sigil_Crest_Shield', 'Emblem_Crest_Shield'], cat: 'Shields' },
  { id: 'buckler', slotType: 'offhand', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Ornate Buckler', itemClassEn: 'Buckler', slugs: ['Ornate_Buckler', 'Ironwood_Buckler', 'Arrayed_Buckler'], cat: 'Bucklers' },
  { id: 'penetrating_quiver', slotType: 'offhand', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Penetrating Quiver', itemClassEn: 'Quiver', slugs: ['Penetrating_Quiver', 'Volant_Quiver'], cat: 'Quivers' },
  { id: 'visceral_quiver', slotType: 'offhand', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Visceral Quiver', itemClassEn: 'Quiver', slugs: ['Visceral_Quiver', 'Primed_Quiver', 'Toxic_Quiver'], cat: 'Quivers' },
  { id: 'crystal_focus', slotType: 'offhand', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Crystal Focus', itemClassEn: 'Focus', slugs: ['Crystal_Focus', 'Voodoo_Focus', 'Runed_Focus'], cat: 'Foci' },

  // === HELMETS ===
  { id: 'armour_helm', slotType: 'helmet', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Conqueror Greathelm', itemClassEn: 'Helmet', slugs: ['Conqueror_Greathelm', 'Warmonger_Greathelm', 'Paragon_Greathelm'], cat: 'Helmets' },
  { id: 'armour_ev_helm', slotType: 'helmet', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Brigandine Helm', itemClassEn: 'Helmet', slugs: ['Elite_Greathelm', 'Hunter_Hood', 'Death_Mask', 'Vermeil_Helm'], cat: 'Helmets' },
  { id: 'evasion_helm', slotType: 'helmet', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Trapper Hood', itemClassEn: 'Helmet', slugs: ['Trapper_Hood', 'Sworn_Hood', 'Felt_Cap'], cat: 'Helmets' },
  { id: 'ev_es_helm', slotType: 'helmet', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Wicker Mask', itemClassEn: 'Helmet', slugs: ['Wicker_Mask', 'Grinning_Mask', 'Soaring_Mask'], cat: 'Helmets' },
  { id: 'es_circlet', slotType: 'helmet', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Beaded Circlet', itemClassEn: 'Helmet', slugs: ['Beaded_Circlet', 'Jungle_Tiara', 'Sandsworn_Tiara'], cat: 'Helmets' },
  { id: 'armour_es_helm', slotType: 'helmet', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Crown of Thorns', itemClassEn: 'Helmet', slugs: ['Martyr_Crown', 'Horned_Crown', 'Cultist_Crown'], cat: 'Helmets' },
  { id: 'radiant_grief', slotType: 'helmet', rarity: 'unique', twoHanded: false, gridSize: [2, 2], nameEn: 'Radiant Grief', itemClassEn: 'Helmet', slugs: ['Radiant_Grief'], cat: 'Unique_item' },

  // === BODY ARMOURS ===
  { id: 'armour_body', slotType: 'body', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Vaal Cuirass', itemClassEn: 'Body Armour', slugs: ['Vaal_Cuirass', 'Conqueror_Plate', 'Ornate_Plate'], cat: 'Body_Armours' },
  { id: 'armour_ev_body', slotType: 'body', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Knight Armour', itemClassEn: 'Body Armour', slugs: ['Knight_Armour', 'Chieftain_Brigandine', 'Scale_Mail'], cat: 'Body_Armours' },
  { id: 'evasion_body', slotType: 'body', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Falconer Jacket', itemClassEn: 'Body Armour', slugs: ['Falconer_Jacket', 'Swift_Brigandine', 'Pathfinder_Coat'], cat: 'Body_Armours' },
  { id: 'ev_es_body', slotType: 'body', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Hexer Robe', itemClassEn: 'Body Armour', slugs: ['Waxed_Jacket', 'Sleek_Jacket', 'Marabout_Garb'], cat: 'Body_Armours' },
  { id: 'es_body', slotType: 'body', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Vile Robe', itemClassEn: 'Body Armour', slugs: ['Vile_Robe', 'Keth_Raiment', 'Altar_Robe'], cat: 'Body_Armours' },
  { id: 'armour_es_body', slotType: 'body', rarity: 'rare', twoHanded: false, gridSize: [2, 3], nameEn: 'Sacrificial Mantle', itemClassEn: 'Body Armour', slugs: ['Sacrificial_Mantle', 'Cloistered_Mantle', 'Votive_Raiment'], cat: 'Body_Armours' },
  { id: 'queen_of_the_forest', slotType: 'body', rarity: 'unique', twoHanded: false, gridSize: [2, 3], nameEn: 'Queen of the Forest', itemClassEn: 'Body Armour', slugs: ['Queen_of_the_Forest'], cat: 'Unique_item' },
  { id: 'kaoms_heart', slotType: 'body', rarity: 'unique', twoHanded: false, gridSize: [2, 3], nameEn: "Kaom's Heart", itemClassEn: 'Body Armour', slugs: ["Kaom's_Heart", 'Kaoms_Heart'], cat: 'Unique_item' },

  // === GLOVES ===
  { id: 'armour_gloves', slotType: 'gloves', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Titan Mitts', itemClassEn: 'Gloves', slugs: ['Titan_Mitts', 'Moulded_Mitts', 'Bolstered_Mitts'], cat: 'Gloves' },
  { id: 'armour_ev_gloves', slotType: 'gloves', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Grandring Gauntlets', itemClassEn: 'Gloves', slugs: ['Grandring_Gauntlets', 'Layered_Gauntlets', 'Burnished_Gauntlets'], cat: 'Gloves' },
  { id: 'evasion_gloves', slotType: 'gloves', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Suede Bracers', itemClassEn: 'Gloves', slugs: ['Suede_Bracers', 'Firm_Bracers', 'Spined_Bracers'], cat: 'Gloves' },
  { id: 'ev_es_gloves', slotType: 'gloves', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Gauze Wraps', itemClassEn: 'Gloves', slugs: ['Gauze_Wraps', 'Linen_Wraps', 'Spiral_Wraps'], cat: 'Gloves' },
  { id: 'es_gloves', slotType: 'gloves', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Sombre Gloves', itemClassEn: 'Gloves', slugs: ['Sombre_Gloves', 'Stitched_Gloves', 'Sirenscale_Gloves'], cat: 'Gloves' },
  { id: 'armour_es_gloves', slotType: 'gloves', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Doubled Gauntlets', itemClassEn: 'Gloves', slugs: ['Doubled_Gauntlets', 'Zealot_Gauntlets', 'Intricate_Gloves'], cat: 'Gloves' },
  { id: 'howa_gloves', slotType: 'gloves', rarity: 'unique', twoHanded: false, gridSize: [2, 2], nameEn: 'Hand of Wisdom and Action', itemClassEn: 'Gloves', slugs: ['Hand_of_Wisdom_and_Action'], cat: 'Unique_item' },
  { id: 'snakebite', slotType: 'gloves', rarity: 'unique', twoHanded: false, gridSize: [2, 2], nameEn: 'Snakebite', itemClassEn: 'Gloves', slugs: ['Snakebite'], cat: 'Unique_item' },
  { id: 'kitokos_current', slotType: 'gloves', rarity: 'unique', twoHanded: false, gridSize: [2, 2], nameEn: "Kitoko's Current", itemClassEn: 'Gloves', slugs: ["Kitoko's_Current", 'Kitokos_Current'], cat: 'Unique_item' },
  { id: 'maligaros_virtuosity', slotType: 'gloves', rarity: 'unique', twoHanded: false, gridSize: [2, 2], nameEn: "Maligaro's Virtuosity", itemClassEn: 'Gloves', slugs: ["Maligaro's_Virtuosity", 'Maligaros_Virtuosity'], cat: 'Unique_item' },

  // === BOOTS ===
  { id: 'armour_boots', slotType: 'boots', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Iron Greaves', itemClassEn: 'Boots', slugs: ['Iron_Greaves', 'Steeltoe_Boots', 'Stone_Greaves'], cat: 'Boots' },
  { id: 'armour_ev_boots', slotType: 'boots', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Mail Sabatons', itemClassEn: 'Boots', slugs: ['Mail_Sabatons', 'Braced_Sabatons', 'Bastion_Sabatons'], cat: 'Boots' },
  { id: 'evasion_boots', slotType: 'boots', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Rawhide Boots', itemClassEn: 'Boots', slugs: ['Rawhide_Boots', 'Laced_Boots', 'Swift_Boots'], cat: 'Boots' },
  { id: 'ev_es_boots', slotType: 'boots', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Frayed Shoes', itemClassEn: 'Boots', slugs: ['Frayed_Shoes', 'Threaded_Shoes', 'Hunting_Shoes'], cat: 'Boots' },
  { id: 'es_boots', slotType: 'boots', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Silk Slippers', itemClassEn: 'Boots', slugs: ['Silk_Slippers', 'Feathered_Sandals', 'Dunerunner_Sandals'], cat: 'Boots' },
  { id: 'armour_es_boots', slotType: 'boots', rarity: 'rare', twoHanded: false, gridSize: [2, 2], nameEn: 'Padded Leggings', itemClassEn: 'Boots', slugs: ['Padded_Leggings', 'Secured_Leggings', 'Pelt_Leggings'], cat: 'Boots' },
  { id: 'corpsewade', slotType: 'boots', rarity: 'unique', twoHanded: false, gridSize: [2, 2], nameEn: 'Corpsewade', itemClassEn: 'Boots', slugs: ['Corpsewade'], cat: 'Unique_item' },
  { id: 'bones_of_ullr', slotType: 'boots', rarity: 'unique', twoHanded: false, gridSize: [2, 2], nameEn: 'Bones of Ullr', itemClassEn: 'Boots', slugs: ['Bones_of_Ullr'], cat: 'Unique_item' },

  // === BELTS ===
  { id: 'heavy_belt', slotType: 'belt', rarity: 'rare', twoHanded: false, gridSize: [2, 1], nameEn: 'Heavy Belt', itemClassEn: 'Belt', slugs: ['Heavy_Belt'], cat: 'Belts' },
  { id: 'utility_belt', slotType: 'belt', rarity: 'rare', twoHanded: false, gridSize: [2, 1], nameEn: 'Utility Belt', itemClassEn: 'Belt', slugs: ['Utility_Belt'], cat: 'Belts' },
  { id: 'fine_belt', slotType: 'belt', rarity: 'rare', twoHanded: false, gridSize: [2, 1], nameEn: 'Fine Belt', itemClassEn: 'Belt', slugs: ['Fine_Belt', 'Wide_Belt', 'Double_Belt'], cat: 'Belts' },
  { id: 'ingenuity', slotType: 'belt', rarity: 'unique', twoHanded: false, gridSize: [2, 1], nameEn: 'Ingenuity', itemClassEn: 'Belt', slugs: ['Ingenuity'], baseSlug: 'Utility_Belt', cat: 'Unique_item' },
  { id: 'headhunter', slotType: 'belt', rarity: 'unique', twoHanded: false, gridSize: [2, 1], nameEn: 'Headhunter', itemClassEn: 'Belt', slugs: ['Headhunter'], cat: 'Unique_item' },

  // === AMULETS ===
  { id: 'solar_amulet', slotType: 'amulet', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Solar Amulet', itemClassEn: 'Amulet', slugs: ['Solar_Amulet'], cat: 'Amulets' },
  { id: 'amber_amulet', slotType: 'amulet', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Amber Amulet', itemClassEn: 'Amulet', slugs: ['Amber_Amulet'], cat: 'Amulets' },
  { id: 'jade_amulet', slotType: 'amulet', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Jade Amulet', itemClassEn: 'Amulet', slugs: ['Jade_Amulet'], cat: 'Amulets' },
  { id: 'lapis_amulet', slotType: 'amulet', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Lapis Amulet', itemClassEn: 'Amulet', slugs: ['Lapis_Amulet'], cat: 'Amulets' },
  { id: 'crimson_amulet', slotType: 'amulet', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Crimson Amulet', itemClassEn: 'Amulet', slugs: ['Crimson_Amulet', 'Bloodstone_Amulet'], cat: 'Amulets' },
  { id: 'everlasting_gaze', slotType: 'amulet', rarity: 'unique', twoHanded: false, gridSize: [1, 1], nameEn: 'The Everlasting Gaze', itemClassEn: 'Amulet', slugs: ['The_Everlasting_Gaze', 'Everlasting_Gaze'], cat: 'Unique_item' },
  { id: 'astramentis', slotType: 'amulet', rarity: 'unique', twoHanded: false, gridSize: [1, 1], nameEn: 'Astramentis', itemClassEn: 'Amulet', slugs: ['Astramentis'], cat: 'Unique_item' },

  // === RINGS ===
  { id: 'iron_ring', slotType: 'ring', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Iron Ring', itemClassEn: 'Ring', slugs: ['Iron_Ring'], cat: 'Rings' },
  { id: 'ruby_ring', slotType: 'ring', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Ruby Ring', itemClassEn: 'Ring', slugs: ['Ruby_Ring'], cat: 'Rings' },
  { id: 'sapphire_ring', slotType: 'ring', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Sapphire Ring', itemClassEn: 'Ring', slugs: ['Sapphire_Ring'], cat: 'Rings' },
  { id: 'topaz_ring', slotType: 'ring', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Topaz Ring', itemClassEn: 'Ring', slugs: ['Topaz_Ring'], cat: 'Rings' },
  { id: 'amethyst_ring', slotType: 'ring', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Amethyst Ring', itemClassEn: 'Ring', slugs: ['Amethyst_Ring'], cat: 'Rings' },
  { id: 'breach_ring', slotType: 'ring', rarity: 'rare', twoHanded: false, gridSize: [1, 1], nameEn: 'Breach Ring', itemClassEn: 'Ring', slugs: ['Breach_Ring'], cat: 'Rings' },
  { id: 'mings_heart', slotType: 'ring', rarity: 'unique', twoHanded: false, gridSize: [1, 1], nameEn: "Ming's Heart", itemClassEn: 'Ring', slugs: ["Ming's_Heart", 'Mings_Heart'], cat: 'Unique_item' },
  { id: 'dream_fragments', slotType: 'ring', rarity: 'unique', twoHanded: false, gridSize: [1, 1], nameEn: 'Dream Fragments', itemClassEn: 'Ring', slugs: ['Dream_Fragments'], cat: 'Unique_item' },
  { id: 'ventors_gamble', slotType: 'ring', rarity: 'unique', twoHanded: false, gridSize: [1, 1], nameEn: "Ventor's Gamble", itemClassEn: 'Ring', slugs: ["Ventor's_Gamble", 'Ventors_Gamble'], cat: 'Unique_item' },

  // === FLASKS & CHARMS ===
  { id: 'ultimate_life_flask', slotType: 'lifeFlask', rarity: 'magic', twoHanded: false, gridSize: [1, 2], nameEn: 'Ultimate Life Flask', itemClassEn: 'Life Flask', slugs: ['Ultimate_Life_Flask'], cat: 'Life_Flasks' },
  { id: 'ultimate_mana_flask', slotType: 'manaFlask', rarity: 'magic', twoHanded: false, gridSize: [1, 2], nameEn: 'Ultimate Mana Flask', itemClassEn: 'Mana Flask', slugs: ['Ultimate_Mana_Flask'], cat: 'Mana_Flasks' },
  { id: 'melting_maelstrom', slotType: 'manaFlask', rarity: 'unique', twoHanded: false, gridSize: [1, 2], nameEn: 'Melting Maelstrom', itemClassEn: 'Mana Flask', slugs: ['Melting_Maelstrom'], cat: 'Unique_item' },
  { id: 'stone_charm', slotType: 'charm', rarity: 'magic', twoHanded: false, gridSize: [1, 1], nameEn: 'Stone Charm', itemClassEn: 'Charm', slugs: ['Stone_Charm'], cat: 'Charms' },
  { id: 'thawing_charm', slotType: 'charm', rarity: 'magic', twoHanded: false, gridSize: [1, 1], nameEn: 'Thawing Charm', itemClassEn: 'Charm', slugs: ['Thawing_Charm'], cat: 'Charms' },
  { id: 'ruby_charm', slotType: 'charm', rarity: 'magic', twoHanded: false, gridSize: [1, 1], nameEn: 'Ruby Charm', itemClassEn: 'Charm', slugs: ['Ruby_Charm'], cat: 'Charms' },
  { id: 'antidote_charm', slotType: 'charm', rarity: 'magic', twoHanded: false, gridSize: [1, 1], nameEn: 'Antidote Charm', itemClassEn: 'Charm', slugs: ['Antidote_Charm'], cat: 'Charms' },
  { id: 'staunching_charm', slotType: 'charm', rarity: 'magic', twoHanded: false, gridSize: [1, 1], nameEn: 'Staunching Charm', itemClassEn: 'Charm', slugs: ['Staunching_Charm'], cat: 'Charms' },
  { id: 'silver_charm', slotType: 'charm', rarity: 'magic', twoHanded: false, gridSize: [1, 1], nameEn: 'Silver Charm', itemClassEn: 'Charm', slugs: ['Silver_Charm'], cat: 'Charms' },
  { id: 'golden_charm', slotType: 'charm', rarity: 'magic', twoHanded: false, gridSize: [1, 1], nameEn: 'Golden Charm', itemClassEn: 'Charm', slugs: ['Golden_Charm'], cat: 'Charms' },
];

const CATEGORIES = [
  'Two_Hand_Maces', 'One_Hand_Maces', 'Crossbows', 'Bows', 'Quivers',
  'Spears', 'Bucklers', 'Quarterstaves', 'Wands', 'Staves', 'Sceptres',
  'Foci', 'Talismans', 'Shields', 'Helmets', 'Body_Armours', 'Gloves',
  'Boots', 'Belts', 'Amulets', 'Rings', 'Life_Flasks', 'Mana_Flasks',
  'Charms', 'Unique_item',
];

function stripTags(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidItemImage(url) {
  if (!url) return false;
  const low = url.toLowerCase();
  if (!low.includes('/image/art/2ditems/')) return false;
  if (low.includes('/currency/') || low.includes('/gems/') || low.includes('/maps/') || low.includes('/passives/') || low.includes('/skillicons/')) {
    return false;
  }
  return true;
}

function isValidWebp(buf) {
  if (!buf || buf.length < 100) return false;
  return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
}

const pageCache = new Map();
async function fetchHtml(url) {
  if (pageCache.has(url)) return pageCache.get(url);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(15000) });
    if (!res.ok) {
      pageCache.set(url, null);
      return null;
    }
    const text = await res.text();
    pageCache.set(url, text);
    return text;
  } catch {
    pageCache.set(url, null);
    return null;
  }
}

async function parseCategoryPage(base, cat) {
  const html = await fetchHtml(`${base}/ru/${cat}`);
  if (!html) return { bySlug: new Map(), entries: [], catTitleRu: null };
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const catTitleRu = h1Match ? stripTags(h1Match[1]).replace(/\s*-\s*PoE2?DB.*$/i, '').trim() : null;

  const bySlug = new Map();
  const entries = [];

  // Match anchor + img pairs around item cards / tables
  const re = /href="\/ru\/([^"#?]+)"[^>]*>[\s\S]{0,250}?<img[^>]+(?:data-src|src)="([^"]+)"/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const slug = decodeURIComponent(m[1]).trim();
    const img = m[2].trim();
    if (!isValidItemImage(img)) continue;
    // Try to find Russian label near this slug
    const nameRe = new RegExp(`href="\\/ru\\/${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>([^<]{2,80})<\\/a>`, 'i');
    const nm = html.slice(Math.max(0, m.index - 100), Math.min(html.length, m.index + 900)).match(nameRe);
    const nameRu = nm ? stripTags(nm[1]) : null;
    const entry = { slug, img, nameRu };
    if (!bySlug.has(slug.toLowerCase())) {
      bySlug.set(slug.toLowerCase(), entry);
      entries.push(entry);
    }
  }
  return { bySlug, entries, catTitleRu };
}

function extractItemDetailsFromHtml(html, spec, sourceUrl) {
  if (!html) return null;
  // Find item image strictly in /image/Art/2DItems/
  const imgMatches = html.match(/https?:\/\/cdn\.poe2?db\.tw\/image\/Art\/2DItems\/[^"'\s>]+/gi) || [];
  const iconUrl = imgMatches.find((u) => isValidItemImage(u)) || null;
  if (!iconUrl) return null;

  // Title / nameRu
  const rawTitle = (html.match(/<title>([^<]+)<\/title>/i)?.[1] || '').trim();
  const cleanTitle = rawTitle.replace(/\s*-\s*PoE2?DB.*$/i, '').trim();

  // Extract from first itemHeader block
  const headerNames = [...html.matchAll(/class="itemName[^"]*"[^>]*>[\s\S]{0,120}?<span class="lc">([\s\S]*?)<\/span>/gi)].map((x) => stripTags(x[1]));
  let nameRu = headerNames[0] || (/[а-яё]/i.test(cleanTitle) ? cleanTitle : spec.nameEn);
  let baseRu = nameRu;
  if (spec.rarity === 'unique' && headerNames.length >= 2) {
    baseRu = headerNames[1];
  } else if (spec.rarity === 'unique' && cleanTitle.includes(' ') && nameRu && cleanTitle.startsWith(nameRu + ' ')) {
    baseRu = cleanTitle.slice(nameRu.length + 1).trim();
  }

  // First .property inside item popup is item class
  const propMatches = [...html.matchAll(/class="property"[^>]*>([\s\S]*?)<\/div>/gi)].map((x) => stripTags(x[1]));
  let itemClassRu = propMatches.find((txt) => txt && txt.length < 48 && !txt.includes(':')) || null;

  // Implicit mod
  const implicitMatch = html.match(/class="implicitMod"[^>]*>([\s\S]*?)<\/div>/i);
  const implicitRu = implicitMatch ? stripTags(implicitMatch[1]).replace(/\s*\|\s*/g, '; ') : null;

  return {
    id: spec.id,
    nameRu,
    baseRu,
    nameEn: spec.nameEn,
    itemClassRu,
    implicitRu,
    iconUrl,
    source: sourceUrl,
  };
}

async function resolveSpec(spec, catMap) {
  // 1. Direct probe on poe2db.tw
  for (const slug of spec.slugs) {
    const url = `https://poe2db.tw/ru/${encodeURIComponent(slug)}`;
    const html = await fetchHtml(url);
    const details = extractItemDetailsFromHtml(html, spec, `poe2db:${slug}`);
    if (details) {
      if (!details.itemClassRu && catMap.get(spec.cat)?.catTitleRu) {
        details.itemClassRu = catMap.get(spec.cat).catTitleRu;
      }
      return details;
    }
  }

  // 2. Search in category listing on poe2db.tw
  const catData = catMap.get(spec.cat);
  if (catData) {
    for (const slug of spec.slugs) {
      const hit = catData.bySlug.get(slug.toLowerCase());
      if (hit) {
        const html = await fetchHtml(`https://poe2db.tw/ru/${encodeURIComponent(hit.slug)}`);
        const details = extractItemDetailsFromHtml(html, spec, `poe2db_cat:${hit.slug}`);
        if (details) {
          if (!details.itemClassRu && catData.catTitleRu) details.itemClassRu = catData.catTitleRu;
          return details;
        }
        return {
          id: spec.id,
          nameRu: hit.nameRu || spec.nameEn,
          baseRu: hit.nameRu || spec.nameEn,
          nameEn: spec.nameEn,
          itemClassRu: catData.catTitleRu || spec.itemClassEn,
          implicitRu: null,
          iconUrl: hit.img,
          source: `poe2db_listing:${hit.slug}`,
        };
      }
    }
  }

  // 3. Fallback to poedb.tw for unreleased PoE 2 weapon classes (swords, daggers, claws)
  if (spec.allowPoedbFallback) {
    for (const slug of spec.slugs) {
      const url = `https://poedb.tw/ru/${encodeURIComponent(slug)}`;
      const html = await fetchHtml(url);
      const details = extractItemDetailsFromHtml(html, spec, `poedb:${slug}`);
      if (details) return details;
    }
  }

  // 4. Last resort: pick first matching item from the category listing on poe2db
  if (catData && catData.entries.length > 0) {
    const first = catData.entries[0];
    return {
      id: spec.id,
      nameRu: first.nameRu || spec.nameEn,
      baseRu: first.nameRu || spec.nameEn,
      nameEn: spec.nameEn,
      itemClassRu: catData.catTitleRu || spec.itemClassEn,
      implicitRu: null,
      iconUrl: first.img,
      source: `poe2db_cat_fallback:${first.slug}`,
    };
  }

  return null;
}

async function downloadIcon(url, destAbs) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(new Uint8Array(await res.arrayBuffer()));
  if (!isValidWebp(buf)) {
    throw new Error(`Invalid WebP from ${url} (len=${buf.length}, hdr=${buf.subarray(0, 12).toString('hex')})`);
  }
  fs.writeFileSync(destAbs, buf);
  return buf.length;
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const catMap = new Map();
  // Fetch category pages in batches of 6
  for (let i = 0; i < CATEGORIES.length; i += 6) {
    const batch = CATEGORIES.slice(i, i + 6);
    const results = await Promise.all(batch.map(async (c) => [c, await parseCategoryPage('https://poe2db.tw', c)]));
    for (const [c, data] of results) catMap.set(c, data);
  }

  const manifest = [];
  const unresolved = [];

  for (let i = 0; i < ITEM_SPECS.length; i += 10) {
    const batch = ITEM_SPECS.slice(i, i + 10);
    await Promise.all(batch.map(async (spec) => {
      const resolved = await resolveSpec(spec, catMap);
      if (!resolved) {
        unresolved.push({ id: spec.id, nameEn: spec.nameEn, slugs: spec.slugs, cat: spec.cat });
        return;
      }
      const destRel = `assets/gear/${spec.id}.webp`;
      const destAbs = path.join(rootDir, destRel);
      try {
        const bytes = await downloadIcon(resolved.iconUrl, destAbs);
        manifest.push({ ...resolved, iconImg: destRel, bytes, slotType: spec.slotType, rarity: spec.rarity, twoHanded: spec.twoHanded, gridSize: spec.gridSize });
        console.log(`[OK] ${spec.id}: "${resolved.nameRu}" | base="${resolved.baseRu}" (${resolved.itemClassRu || '?'}) <- ${resolved.source} (${bytes}B)`);
      } catch (err) {
        unresolved.push({ id: spec.id, nameEn: spec.nameEn, error: err.message, iconUrl: resolved.iconUrl });
        console.warn(`[FAIL] ${spec.id}: ${err.message}`);
      }
    }));
  }

  if (manifestOut) {
    fs.mkdirSync(path.dirname(manifestOut), { recursive: true });
    fs.writeFileSync(manifestOut, JSON.stringify({ manifest, unresolved }, null, 2), 'utf8');
  }

  console.log(`\nSummary: resolved ${manifest.length}/${ITEM_SPECS.length}, unresolved ${unresolved.length}`);
  if (unresolved.length) {
    console.log('UNRESOLVED:', JSON.stringify(unresolved, null, 2));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
