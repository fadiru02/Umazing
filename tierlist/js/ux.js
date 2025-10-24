
const umamusumeCharacters = [
    { id: 'special_week', file: 'special_week.png', surface: 'turf', strategy: 'pace_chaser', distance_ability: ['medium', 'long'] },
    { id: 'oguri_cap', file: 'oguri_cap.png', surface: 'turf', strategy: 'front_runner', distance_ability: ['mile', 'medium', 'long'] },
    { id: 'mejiro_mcqueen', file: 'mejiro_mcqueen.png', surface: 'turf', strategy: 'end_closer', distance_ability: ['long'] },
    { id: 'gold_ship', file: 'gold_ship.png', surface: 'turf', strategy: 'late_surger', distance_ability: ['long'] },
    { id: 'silence_suzuka', file: 'silence_suzuka.png', surface: 'turf', strategy: 'front_runner', distance_ability: ['sprint', 'mile'] },
    { id: 'curren_chan', file: 'curren_chan.png', surface: 'turf', strategy: 'front_runner', distance_ability: ['sprint'] },
    { id: 'sakura_bakushin_o', file: 'sakura_bakushin_o.png', surface: 'turf', strategy: 'front_runner', distance_ability: ['sprint'] },
    { id: 'smart_falcon', file: 'smart_falcon.png', surface: 'dirt', strategy: 'end_closer', distance_ability: ['mile', 'medium'] }, 
    { id: 'haru_urara', file: 'haru_urara.png', surface: 'dirt', strategy: 'late_surger', distance_ability: ['sprint', 'mile', 'medium', 'long'] }, 
];
const TIER_LIST_DATA = {
    'training': {
        'slot-ss-sprint': ['sakura_bakushin_o', 'curren_chan'],
        'slot-s-mile': ['oguri_cap', 'smart_falcon'],
        'slot-a-medium': ['special_week'],
        'slot-b-long': ['gold_ship', 'mejiro_mcqueen'],
    },
    'team': {
        'slot-ss-long': ['gold_ship', 'mejiro_mcqueen'],
        'slot-s-mile': ['silence_suzuka'],
        'slot-a-medium': ['oguri_cap', 'special_week'],
        'slot-b-sprint': ['sakura_bakushin_o', 'curren_chan', 'haru_urara', 'smart_falcon'],
    },
    'champions': {
        'slot-ss-medium': ['oguri_cap'],
        'slot-s-sprint': ['sakura_bakushin_o', 'curren_chan'],
    }
};

let globalStatus = {
    mainCriteria: 'training',       
    surfaceFilter: 'turf',          
    strategyFilter: 'all_strategy', 
    distanceFilter: 'all_distance', 
};


const createCharacterElement = (fileName) => {
    const img = document.createElement('img');

    const charId = fileName.substring(0, fileName.lastIndexOf('.')).toLowerCase();
    
    img.src = `../img/${fileName}`;
    
    img.alt = charId.replace(/_/g, ' ');
    img.classList.add('character-image');
    img.setAttribute('draggable', true);
    img.id = `char-${charId}`; 
    img.setAttribute('data-char-id', charId);
    
    return img;
};

const passesAllFilters = (charData) => {
    
    if (globalStatus.surfaceFilter !== charData.surface) {
        return false;
    }

    if (globalStatus.strategyFilter !== 'all_strategy') {
        if (globalStatus.strategyFilter !== charData.strategy) {
            return false;
        }
    }
   
    if (globalStatus.distanceFilter !== 'all_distance') {
        if (!charData.distance_ability || !charData.distance_ability.includes(globalStatus.distanceFilter)) {
            return false;
        }
    }

    return true;
};

const loadFilteredTierList = () => {
    

    const currentRankingData = TIER_LIST_DATA[globalStatus.mainCriteria];
    
    // 2. Kosongkan SEMUA slot di matriks
    const allSlots = document.querySelectorAll('.character-slot');
    allSlots.forEach(slot => {
        slot.innerHTML = '';
    });

    // 3. Iterasi dan Isi slot dengan Filter Lapisan 2, 3, & 4
    for (const slotId in currentRankingData) {
        const slotElement = document.getElementById(slotId);
        if (slotElement) {
            const rankedCharacterIds = currentRankingData[slotId];
            
            rankedCharacterIds.forEach(charId => {
                const charData = umamusumeCharacters.find(c => c.id === charId);
                
                // Cek apakah karakter lolos semua filter kriteria (L2, L3, L4)
                if (charData && passesAllFilters(charData)) {
                    const charElement = createCharacterElement(charData.file);
                    slotElement.appendChild(charElement);
                }
            });
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    
    // HANYA menargetkan slot di Tier List Matriks
    const allSlots = document.querySelectorAll('.character-slot');
    const allFilterButtons = document.querySelectorAll('.criteria-selectors .criteria-button');

    // --- A. LOGIKA KLIK FILTER (Lapisan 1, 2, 3, 4) ---
    allFilterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const parent = button.closest('.criteria-selectors');
            
            // Hapus 'active' dari semua tombol di grup yang SAMA
            parent.querySelectorAll('.criteria-button').forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Perbarui Status Global berdasarkan Lapisan
            if (parent.id === 'main-sort-selectors') {
                globalStatus.mainCriteria = button.getAttribute('data-criteria');
            } else if (parent.id === 'sub-sort-surface') { 
                globalStatus.surfaceFilter = button.getAttribute('data-criteria-filter');
            } else if (parent.id === 'sub-sort-strategy') {
                globalStatus.strategyFilter = button.getAttribute('data-criteria-filter');
            } else if (parent.id === 'sub-sort-distance') { 
                globalStatus.trackFilter = button.getAttribute('data-criteria-filter');
            }
            
            loadFilteredTierList();
        });
    });

    loadFilteredTierList(); 


    let draggedItem = null;

    document.addEventListener('dragstart', (e) => {
        if (e.target.classList.contains('character-image')) {
            draggedItem = e.target;
            e.dataTransfer.setData('text/plain', e.target.id);
            setTimeout(() => {
                e.target.classList.add('dragging');
            }, 0);
        }
    });

    document.addEventListener('dragend', (e) => {
        if (e.target.classList.contains('character-image')) {
            e.target.classList.remove('dragging');
        }
        draggedItem = null;
    });

    allSlots.forEach(slot => {
        slot.addEventListener('dragover', (e) => {
            e.preventDefault(); 
            slot.classList.add('drag-over');
        });

        slot.addEventListener('dragleave', (e) => {
            slot.classList.remove('drag-over');
        });

        slot.addEventListener('drop', (e) => {
            e.preventDefault();
            slot.classList.remove('drag-over');
            if (draggedItem) {
                // Tambahkan elemen yang diseret ke slot baru
                slot.appendChild(draggedItem);
            }
        });
    });
});