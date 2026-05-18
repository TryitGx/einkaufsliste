import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
    getFirestore,
    collection,
    doc,
    getDocs,
    setDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDN17KahTrjPxIM2BfBSSJxou5y6U6PZHY",
    authDomain: "einkaufsliste-familie-69283.firebaseapp.com",
    projectId: "einkaufsliste-familie-69283",
    storageBucket: "einkaufsliste-familie-69283.firebasestorage.app",
    messagingSenderId: "748125742090",
    appId: "1:748125742090:web:2a03355797d48ae741ebf3"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ===== STANDARD KATEGORIEN =====
const DEFAULT_CATEGORIES = [
    { id: 'sonstiges', name: 'Sonstiges',        emoji: '📦' },
    { id: 'obst',      name: 'Obst',             emoji: '🍎' },
    { id: 'gemuese',   name: 'Gemüse',           emoji: '🥦' },
    { id: 'milch',     name: 'Milchprodukte',     emoji: '🥛' },
    { id: 'haushalt',  name: 'Haushaltsartikel',  emoji: '🧹' },
    { id: 'suessig',   name: 'Süßigkeiten/Snacks',       emoji: '🍬' }
];

// ===== AUTOMATISCHE KATEGORIE-ERKENNUNG =====
const categoryKeywords = {
    obst: [
        'apfel','äpfel','birne','birnen','banane','bananen','orange','orangen',
        'mandarine','mandarinen','zitrone','zitronen','limette','limetten',
        'erdbeere','erdbeeren','himbeere','himbeeren','blaubeere','blaubeeren',
        'heidelbeere','heidelbeeren','brombeere','brombeeren','johannisbeere',
        'kirsche','kirschen','pflaume','pflaumen','zwetschge','zwetschgen',
        'pfirsich','pfirsiche','nektarine','nektarinen','aprikose','aprikosen',
        'mango','mangos','ananas','melone','melonen','wassermelone','honigmelone',
        'weintraube','weintrauben','traube','trauben','kiwi','kiwis',
        'papaya','papayas','feige','feigen','dattel','datteln',
        'grapefruit','grapefruits','clementine','clementinen','granatapfel',
        'litschi','litschis','maracuja','kokosnuss','avocado','avocados',
        'quitte','quitten','stachelbeere','stachelbeeren','rhabarber',
        'physalis','drachenfrucht','sternfrucht','jackfrucht'
    ],
    gemuese: [
        'tomate','tomaten','gurke','gurken','paprika','zwiebel','zwiebeln',
        'knoblauch','karotte','karotten','möhre','möhren','zucchini',
        'aubergine','auberginen','brokkoli','blumenkohl','spinat','salat',
        'kopfsalat','eisbergsalat','rucola','feldsalat','endivie','radicchio',
        'sellerie','staudensellerie','lauch','porree','kohl','rotkohl',
        'weißkohl','spitzkohl','rosenkohl','wirsing','grünkohl','chinakohl',
        'erbse','erbsen','bohne','bohnen','grüne bohnen','mais','maiskolben',
        'kartoffel','kartoffeln','süßkartoffel','süßkartoffeln','rübe','rüben',
        'kohlrabi','radieschen','rettich','rote bete','rote beete',
        'champignon','champignons','pilz','pilze','steinpilz','pfifferling',
        'ingwer','chili','chilischote','peperoni','fenchel',
        'spargel','artischocke','artischocken','pak choi','mangold',
        'sprossen','bambussprossen','okra','pastinake','kürbis','hokkaido',
        'butternutkürbis','zuckerschote','schnittlauch','petersilie','basilikum',
        'minze','thymian','rosmarin','oregano','salbei','dill','koriander'
    ],
    milch: [
        'milch','vollmilch','fettarme milch','laktosefreie milch','hafermilch',
        'mandelmilch','sojamilch','reismilch','kokosmilch','butter','margarine',
        'käse','schmelzkäse','gouda','emmentaler','edamer','tilsiter','appenzeller',
        'brie','camembert','gorgonzola','roquefort','feta','hirtenkäse',
        'mozzarella','burrata','ricotta','mascarpone','parmesan','pecorino',
        'gruyère','raclettekäse','frischkäse','hüttenkäse','körniger frischkäse',
        'joghurt','naturjoghurt','fruchtjoghurt','griechischer joghurt',
        'skyr','quark','magerquark','speisequark','sahne','schlagsahne',
        'süße sahne','saure sahne','schmand','crème fraîche','creme fraiche',
        'kaffeesahne','kondensmilch','buttermilch','kefir','ayran',
        'ei','eier','hühnereier','freilandeier','bio eier','wachteleier'
    ],
    haushalt: [
        'waschmittel','flüssigwaschmittel','colorwaschmittel','weißwaschmittel',
        'weichspüler','fleckentferner','bleichmittel','wäschestärke',
        'spülmittel','geschirrspülmittel','spülmaschinentabs','spülmaschinenpulver',
        'spülmaschinenreiniger','entkalker','rohrreiniger','abflussreiniger',
        'putzmittel','allzweckreiniger','badreiniger','wcreiniger','toilettenreiniger',
        'glasreiniger','fensterreiniger','küchenreiniger','backofenreiniger',
        'desinfektionsmittel','desinfektionsspray','flächendesinfektion',
        'toilettenpapier','klopapier','feuchtes toilettenpapier',
        'küchenpapier','küchenrolle','taschentuch','papiertaschentücher',
        'müllbeutel','müllsäcke','biomüllbeutel','gefrierbeutel','zipbeutel',
        'frischhaltefolie','alufolie','backpapier','pergamentpapier',
        'schwamm','spülschwamm','scheuerschwamm','reinigungstuch','mikrofasertuch',
        'bürste','spülbürste','handfeger','kehrschaufel','mop','wischmopp',
        'staubsaugerbeutel','lufterfrischer','raumspray','duftkerze',
        'duschgel','duschlotion','badezusatz','badesalz','schaumbad',
        'shampoo','haarshampoo','conditioner','spülung','haarkur','haargel',
        'haarspray','haarpflege','deo','deodorant','antitranspirant',
        'zahnpasta','zahncreme','zahnbürste','elektrische zahnbürste','zahnseide',
        'mundspülung','mundwasser','seife','handseife','flüssigseife',
        'bodylotion','körperlotion','körpercreme','handcreme','gesichtscreme',
        'sonnencreme','lippenpflege','rasierer','rasierklinge','rasierschaum',
        'rasiergel','aftershave','wattestäbchen','watte','wattepad',
        'pflaster','verband','wunddesinfektion','schmerztabletten',
        'batterien','aa batterien','aaa batterien','knopfzellen','akku',
        'glühbirne','led lampe','leuchtmittel','kerze','teelichter',
        'streichhölzer','feuerzeug','klebeband','paketband','briefumschlag',
        'briefmarke','schreibblock','kugelschreiber','bleistift'
    ],
    suessig: [
        'twix','snickers','bounty','mars','milky way','milkyway','kit kat','kitkat',
        'lion','lion bar','kinder bueno','kinder riegel','kinderschokolade',
        'kinder schokolade','kinder','hanuta','duplo','raffaello','ferrero rocher',
        'after eight','ritter sport','ritter','toblerone','lindt','milka',
        'nutella','nutoka','ovomaltine','cadbury','nestle','nestlé',
        'schokolade','vollmilchschokolade','zartbitterschokolade','weißeschokolade',
        'weiße schokolade','dunkle schokolade','praline','pralinen','konfekt',
        'trüffel','schokobons','m&m','m&ms','smarties','maltesers','toffifee',
        'rocher','merci','celebrations','schoko','schoki',
        'gummibärchen','gummibären','haribo','trolli','maoam','nimm2',
        'fruchtgummi','gummi','lakritz','lakritze','salzlakritz','weingummi',
        'fruchtschnecken','brause','brausebonbons','brausetabletten',
        'saure bärchen','saure äpfel','saure schnüre','sour patch','katjes','pistazien',
        'bonbon','bonbons','lutscher','karamell','karamellbonbons','toffee',
        'werther','werthers','nimm 2','mentos','tic tac','fisherman','halls',
        'hustenbonbon','drops','pfefferminz','pfefferminzbonbons','lotuscreame','pistaziencreame','honig',
        'keks','kekse','cookies','plätzchen','waffel','waffeln','leibniz','salted caramel',
        'butterkeks','butterkekse','oreo','oreos','prinzenrolle','prinzen rolle',
        'doppelkeks','mc vitie','chips ahoy','digestive','hobnob',
        'stroopwafel','spekulatius','zimtsterne','lebkuchen','dominosteine',
        'bethmännchen','springerle','makronen','amaretti','cantuccini',
        'kuchen','torte','muffin','muffins','cupcake','cupcakes','donut','donuts',
        'berliner','krapfen','windbeutel','eclair','croissant','brioche',
        'käsekuchen','schwarzwälder','sachertorte','tiramisu',
        'eis','speiseeis','eiscreme','magnum','cornetto','solero','calippo',
        'capri','häagen-dazs','häagen dazs','ben & jerry','ben and jerry',
        'langnese','walls','lusso','cremissimo','vanilleeis','schokoladeneis',
        'erdbeereis','sorbet','frozen yogurt',
        'chips','pringles','lays','doritos','tortilla chips','popcorn',
        'flips','erdnussflips','salzstangen','brezel','brezeln',
        'müsliriegel','riegel','balisto','knoppers','pick up','pickup',
        'leibniz milch','choco crossies','crossies','granola','müslibar',
        'marmelade','konfitüre','gelee','honig','sirup','ahornsirup',
        'nussnougatcreme','nuss nougat',
        'zucker','puderzucker','vanillezucker','schokotröpfchen','streusel',
        'zuckerperlen','vanille',
        'cola','pepsi','fanta','sprite','7up','limonade','limo',
        'capri sonne','caprisonne','minute maid','arizona'
    ]
};

function detectCategory(productName) {
    const name = productName.toLowerCase().trim();
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
        for (const keyword of keywords) {
            if (name.includes(keyword)) return category;
        }
    }
    return 'sonstiges';
}

// ===== APP STATE =====
const AppState = {
    lists: [],
    activeListId: null,
    activeList: null,
    unsubscribeProducts: null,
    customCategories: [],
    hiddenDefaultCategories: [],

    initLocalState() {
        const activeId = localStorage.getItem('activeListId');
        if (activeId) this.activeListId = activeId;
    },

    saveActiveListId() {
        if (this.activeListId) localStorage.setItem('activeListId', this.activeListId);
    },

    setActiveList(id) {
        this.activeListId = id;
        this.saveActiveListId();
    },

    // Gibt alle sichtbaren Kategorien zurück
    getCategories() {
        const visibleDefaults = DEFAULT_CATEGORIES.filter(
            c => !this.hiddenDefaultCategories.includes(c.id)
        );
        return [...visibleDefaults, ...this.customCategories];
    },

    getCategoryInfo(id) {
        const all = [...DEFAULT_CATEGORIES, ...this.customCategories];
        return all.find(c => c.id === id) || { id: 'sonstiges', name: 'Sonstiges', emoji: '📦' };
    },

    async loadCategorySettings(listId) {
        // Eigene Kategorien laden
        try {
            const snap = await getDocs(collection(db, "lists", listId, "categories"));
            this.customCategories = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch (e) {
            this.customCategories = [];
        }

        // Ausgeblendete Standard-Kategorien laden
        try {
            const snap = await getDocs(collection(db, "lists", listId, "hiddenCategories"));
            this.hiddenDefaultCategories = snap.docs.map(d => d.id);
        } catch (e) {
            this.hiddenDefaultCategories = [];
        }
    },

    async hideDefaultCategory(listId, catId) {
        await setDoc(doc(db, "lists", listId, "hiddenCategories", catId), { hidden: true });
        if (!this.hiddenDefaultCategories.includes(catId)) {
            this.hiddenDefaultCategories.push(catId);
        }
    },

    async showDefaultCategory(listId, catId) {
        await deleteDoc(doc(db, "lists", listId, "hiddenCategories", catId));
        this.hiddenDefaultCategories = this.hiddenDefaultCategories.filter(id => id !== catId);
    },

    async addCustomCategory(listId, name, emoji) {
        const id = 'custom_' + Date.now();
        const cat = { id, name: name.trim(), emoji: emoji || '🏷️' };
        await setDoc(doc(db, "lists", listId, "categories", id), cat);
        this.customCategories.push(cat);
        return cat;
    },

    async deleteCustomCategory(listId, catId) {
        await deleteDoc(doc(db, "lists", listId, "categories", catId));
        this.customCategories = this.customCategories.filter(c => c.id !== catId);
    },

    async createList(name) {
        const newDocRef = doc(collection(db, "lists"));
        const list = {
            id: newDocRef.id,
            name: name.trim() || "Einkaufsliste",
            createdAt: serverTimestamp()
        };
        await setDoc(newDocRef, list);
        this.setActiveList(newDocRef.id);
        return { id: newDocRef.id, ...list };
    },

    async renameList(id, newName) {
        await updateDoc(doc(db, "lists", id), {
            name: newName.trim() || "Einkaufsliste"
        });
    },

    async deleteList(id) {
        const productsSnapshot = await getDocs(collection(db, "lists", id, "products"));
        for (const p of productsSnapshot.docs) {
            await deleteDoc(doc(db, "lists", id, "products", p.id));
        }
        const categoriesSnapshot = await getDocs(collection(db, "lists", id, "categories"));
        for (const c of categoriesSnapshot.docs) {
            await deleteDoc(doc(db, "lists", id, "categories", c.id));
        }
        const hiddenSnapshot = await getDocs(collection(db, "lists", id, "hiddenCategories"));
        for (const h of hiddenSnapshot.docs) {
            await deleteDoc(doc(db, "lists", id, "hiddenCategories", h.id));
        }
        await deleteDoc(doc(db, "lists", id));
        this.lists = this.lists.filter(l => l.id !== id);
        if (this.activeListId === id) {
            this.activeListId = null;
            localStorage.removeItem("activeListId");
        }
    },

    async addProduct(listId, name, category, imageUrl = null) {
        if (!name.trim()) return false;
        const autoCategory = category === 'sonstiges' ? detectCategory(name) : category;
        await addDoc(collection(db, "lists", listId, "products"), {
            name: name.trim(),
            category: autoCategory,
            checked: false,
            imageUrl: imageUrl || null,
            addedAt: serverTimestamp()
        });
        return true;
    },

    async removeProduct(listId, productId) {
        await deleteDoc(doc(db, "lists", listId, "products", productId));
    },

    async clearProducts(listId) {
        const productsSnapshot = await getDocs(collection(db, "lists", listId, "products"));
        for (const p of productsSnapshot.docs) {
            await deleteDoc(doc(db, "lists", listId, "products", p.id));
        }
    }
};

// ===== HILFSFUNKTIONEN =====
function showModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('active');
    const input = modal.querySelector('input:not([readonly])');
    if (input) setTimeout(() => input.focus(), 100);
}

function hideModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
}

function hideAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
}

function formatDate(dateValue) {
    if (!dateValue) return 'Gerade eben';
    const date = dateValue.seconds ? new Date(dateValue.seconds * 1000) : new Date(dateValue);
    const days = Math.floor((new Date() - date) / 86400000);
    if (days === 0) return 'Heute';
    if (days === 1) return 'Gestern';
    if (days < 7) return `Vor ${days} Tagen`;
    return date.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
}

function resizeImage(base64, maxWidth = 800) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const scale = Math.min(1, maxWidth / img.width);
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.src = base64;
    });
}

AppState.initLocalState();

const isHomePage = !!document.getElementById('newListBtn');
const isListPage = !!document.getElementById('addProductBtn');

// ===== STARTSEITE =====
if (isHomePage) {
    const listsContainer = document.getElementById('listsContainer');
    const selectListsContainer = document.getElementById('selectListsContainer');
    const noListsMessage = document.getElementById('noListsMessage');
    const recentLists = document.getElementById('recentLists');
    const listNameInput = document.getElementById('listNameInput');

    function renderRecentLists() {
        if (AppState.lists.length === 0) {
            recentLists.classList.remove('has-lists');
            listsContainer.innerHTML = '';
            return;
        }
        recentLists.classList.add('has-lists');
        listsContainer.innerHTML = AppState.lists.slice(0, 5).map(list => `
            <div class="list-card" data-list-id="${list.id}">
                <div class="list-card-info">
                    <h3>${escapeHtml(list.name)}</h3>
                    <span>${list.productCount || 0} Produkte · ${formatDate(list.createdAt)}</span>
                </div>
                <div class="list-card-arrow">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                </div>
            </div>
        `).join('');

        listsContainer.querySelectorAll('.list-card').forEach(card => {
            card.addEventListener('click', () => {
                AppState.setActiveList(card.dataset.listId);
                window.location.href = `shopping-list.html?list=${encodeURIComponent(card.dataset.listId)}`;
            });
        });
    }

    function renderSelectLists() {
        if (AppState.lists.length === 0) {
            selectListsContainer.innerHTML = '';
            noListsMessage.style.display = 'block';
            return;
        }
        noListsMessage.style.display = 'none';
        selectListsContainer.innerHTML = AppState.lists.map(list => `
            <div class="select-list-item" data-list-id="${list.id}">
                <strong>${escapeHtml(list.name)}</strong>
                <span>${list.productCount || 0} Produkte</span>
            </div>
        `).join('');

        selectListsContainer.querySelectorAll('.select-list-item').forEach(item => {
            item.addEventListener('click', () => {
                AppState.setActiveList(item.dataset.listId);
                hideModal('selectListModal');
                window.location.href = `shopping-list.html?list=${encodeURIComponent(item.dataset.listId)}`;
            });
        });
    }

    let snapshotCallVersion = 0;
    onSnapshot(collection(db, "lists"), async (snapshot) => {
        const thisVersion = ++snapshotCallVersion;
        const raw = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        const withCounts = await Promise.all(raw.map(async list => {
            const snap = await getDocs(collection(db, "lists", list.id, "products"));
            return { ...list, productCount: snap.size };
        }));
        if (thisVersion !== snapshotCallVersion) return;
        AppState.lists = withCounts.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        renderRecentLists();
        renderSelectLists();
    });

    document.getElementById('newListBtn').addEventListener('click', () => {
        listNameInput.value = '';
        showModal('newListModal');
    });

    document.getElementById('openListBtn').addEventListener('click', () => {
        if (AppState.lists.length === 0) {
            listNameInput.value = '';
            showModal('newListModal');
        } else if (AppState.activeListId && AppState.lists.find(l => l.id === AppState.activeListId)) {
            window.location.href = `shopping-list.html?list=${encodeURIComponent(AppState.activeListId)}`;
        } else {
            renderSelectLists();
            showModal('selectListModal');
        }
    });

    document.getElementById('cancelNewList').addEventListener('click', () => hideModal('newListModal'));
    document.getElementById('cancelSelectList').addEventListener('click', () => hideModal('selectListModal'));

    document.getElementById('confirmNewList').addEventListener('click', async () => {
        const name = listNameInput.value.trim() || 'Einkaufsliste';
        const newList = await AppState.createList(name);
        hideModal('newListModal');
        window.location.href = `shopping-list.html?list=${encodeURIComponent(newList.id)}`;
    });

    listNameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('confirmNewList').click();
    });

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) hideAllModals();
        });
    });
}

// ===== LISTENSEITE =====
if (isListPage) {
    let selectedCategory = 'sonstiges';
    let confirmCallback = null;
    let currentListId = null;
    let currentProducts = [];
    let pendingImageBase64 = null;

    const listTitle = document.getElementById('listTitle');
    const productInput = document.getElementById('productInput');
    const productsContainer = document.getElementById('productsContainer');
    const emptyState = document.getElementById('emptyState');
    const fileInput = document.getElementById('fileInput');
    const cameraInput = document.getElementById('cameraInput');
    const categorySelector = document.getElementById('categorySelector');

    // ===== KATEGORIE CHIPS RENDERN =====
    function renderCategoryChips() {
        const cats = AppState.getCategories();
        if (!cats.find(c => c.id === selectedCategory)) {
            selectedCategory = 'sonstiges';
        }
        categorySelector.innerHTML = cats.map(cat => `
            <button class="category-chip ${cat.id === selectedCategory ? 'active' : ''}" data-category="${cat.id}">
                ${cat.emoji} ${cat.name}
            </button>
        `).join('');

        categorySelector.querySelectorAll('.category-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                categorySelector.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                selectedCategory = chip.dataset.category;
            });
        });
    }

    // ===== KATEGORIEN BEARBEITEN MODAL =====
    function renderEditCategories() {
        const listEl = document.getElementById('categoriesList');

        // Standard-Kategorien
        const defaultHtml = DEFAULT_CATEGORIES.map(cat => {
            const isHidden = AppState.hiddenDefaultCategories.includes(cat.id);
            return `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--background);border-radius:var(--radius);margin-bottom:6px;">
                    <span style="font-size:16px;${isHidden ? 'opacity:0.4;text-decoration:line-through;' : ''}">${cat.emoji} ${cat.name}</span>
                    <button class="toggle-default-btn"
                        data-cat-id="${cat.id}"
                        data-hidden="${isHidden}"
                        style="border:none;border-radius:8px;padding:6px 12px;font-size:13px;font-weight:600;cursor:pointer;
                        background:${isHidden ? 'var(--primary-light)' : 'var(--danger-light)'};
                        color:${isHidden ? 'var(--primary)' : 'var(--danger)'};">
                        ${isHidden ? 'Einblenden' : 'Ausblenden'}
                    </button>
                </div>
            `;
        }).join('');

        // Eigene Kategorien
        const customHtml = AppState.customCategories.length > 0
            ? `<div style="margin-top:12px;margin-bottom:6px;font-size:13px;font-weight:600;color:var(--text-secondary);text-transform:uppercase;letter-spacing:0.5px;">Eigene Kategorien</div>`
            + AppState.customCategories.map(cat => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--background);border-radius:var(--radius);margin-bottom:6px;">
                    <span style="font-size:16px;">${cat.emoji} ${cat.name}</span>
                    <button class="delete-cat-btn" data-cat-id="${cat.id}"
                        style="background:var(--danger-light);color:var(--danger);border:none;border-radius:8px;padding:6px 12px;font-size:13px;font-weight:600;cursor:pointer;">
                        Löschen
                    </button>
                </div>
            `).join('')
            : '';

        listEl.innerHTML = `
            <div style="margin-bottom:6px;font-size:13px;font-weight:600;color:var(--text-secondary);text-transform:uppercase;letter-spacing:0.5px;">Standard-Kategorien</div>
            ${defaultHtml}
            ${customHtml}
        `;

        // Ausblenden / Einblenden
        listEl.querySelectorAll('.toggle-default-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const catId = btn.dataset.catId;
                const isHidden = btn.dataset.hidden === 'true';
                if (isHidden) {
                    await AppState.showDefaultCategory(currentListId, catId);
                } else {
                    await AppState.hideDefaultCategory(currentListId, catId);
                    if (selectedCategory === catId) selectedCategory = 'sonstiges';
                }
                renderCategoryChips();
                renderEditCategories();
            });
        });

        // Eigene löschen
        listEl.querySelectorAll('.delete-cat-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const catId = btn.dataset.catId;
                await AppState.deleteCustomCategory(currentListId, catId);
                if (selectedCategory === catId) selectedCategory = 'sonstiges';
                renderCategoryChips();
                renderEditCategories();
            });
        });
    }

    // ===== LISTE RENDERN =====
    function renderList(list, products) {
        if (!list) return;
        listTitle.textContent = list.name || 'Einkaufsliste';
        document.title = (list.name || 'Einkaufsliste') + ' - Einkaufsliste';

        if (!products || products.length === 0) {
            productsContainer.innerHTML = '';
            emptyState.classList.add('visible');
            return;
        }

        emptyState.classList.remove('visible');

        const grouped = {};
        const allCats = [...DEFAULT_CATEGORIES, ...AppState.customCategories];
        const order = allCats.map(c => c.id);

        products.forEach(p => {
            const cat = p.category || 'sonstiges';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push(p);
        });

        let html = '';
        order.forEach(catKey => {
            if (grouped[catKey]?.length > 0) {
                const info = AppState.getCategoryInfo(catKey);
                html += `
                    <div class="category-section">
                        <div class="category-header">
                            <h3>${info.emoji} ${info.name}</h3>
                            <span class="count">${grouped[catKey].length}</span>
                        </div>
                        <div class="products-list">
                            ${grouped[catKey].map(p => `
                                <div class="product-item" data-product-id="${p.id}">
                                    <div class="checkbox">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                            <polyline points="20 6 9 17 4 12"></polyline>
                                        </svg>
                                    </div>
                                    <span class="product-name">${escapeHtml(p.name)}</span>
                                    ${p.imageUrl ? `
                                        <button class="photo-link-btn" data-image="${encodeURIComponent(p.imageUrl)}" data-name="${escapeHtml(p.name)}">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                                                <circle cx="12" cy="13" r="4"/>
                                            </svg>
                                            Foto
                                        </button>
                                    ` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }
        });

        productsContainer.innerHTML = html;

        productsContainer.querySelectorAll('.product-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.photo-link-btn')) return;
                item.classList.add('checking');
                setTimeout(() => {
                    item.classList.add('checked');
                    setTimeout(async () => {
                        await AppState.removeProduct(currentListId, item.dataset.productId);
                    }, 300);
                }, 400);
            });
        });

        productsContainer.querySelectorAll('.photo-link-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const imageUrl = decodeURIComponent(btn.dataset.image);
                const name = btn.dataset.name;
                document.getElementById('photoViewImg').src = imageUrl;
                document.getElementById('photoViewTitle').textContent = name;
                showModal('photoViewModal');
            });
        });
    }

    async function addProduct() {
        const name = productInput.value.trim();
        if (!name || !currentListId) return;
        const success = await AppState.addProduct(currentListId, name, selectedCategory);
        if (success) {
            productInput.value = '';
            productInput.focus();
        }
    }

    productInput.addEventListener('input', () => {
        const name = productInput.value.trim();
        if (name.length < 2) return;
        const detected = detectCategory(name);
        if (detected !== 'sonstiges') {
            const visibleCats = AppState.getCategories();
            if (visibleCats.find(c => c.id === detected)) {
                categorySelector.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
                const chip = categorySelector.querySelector(`.category-chip[data-category="${detected}"]`);
                if (chip) { chip.classList.add('active'); selectedCategory = detected; }
            }
        }
    });

    function subscribeToList(listId) {
        onSnapshot(doc(db, "lists", listId), { includeMetadataChanges: true }, (snap) => {
            if (!snap.exists()) {
                if (!snap.metadata.hasPendingWrites) {
                    window.location.href = 'index.html';
                }
                return;
            }
            AppState.activeList = { id: snap.id, ...snap.data() };
            renderList(AppState.activeList, currentProducts);
        });

        if (AppState.unsubscribeProducts) AppState.unsubscribeProducts();

        AppState.unsubscribeProducts = onSnapshot(
            query(collection(db, "lists", listId, "products"), orderBy("addedAt", "asc")),
            (snapshot) => {
                currentProducts = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
                renderList(AppState.activeList, currentProducts);
            }
        );
    }

    const urlParams = new URLSearchParams(window.location.search);
    const listParam = urlParams.get('list');

    if (listParam) {
        currentListId = listParam;
        AppState.setActiveList(listParam);
    } else if (AppState.activeListId) {
        currentListId = AppState.activeListId;
    } else {
        window.location.href = 'index.html';
    }

    if (currentListId) {
        AppState.loadCategorySettings(currentListId).then(() => {
            renderCategoryChips();
            subscribeToList(currentListId);
        });
    }

    document.getElementById('addProductBtn').addEventListener('click', addProduct);
    productInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addProduct(); });
    document.getElementById('backBtn').addEventListener('click', () => { window.location.href = 'index.html'; });
    document.getElementById('menuBtn').addEventListener('click', () => showModal('menuModal'));
    document.getElementById('cancelMenu').addEventListener('click', () => hideModal('menuModal'));

    document.getElementById('editCategoriesAction').addEventListener('click', () => {
        hideModal('menuModal');
        renderEditCategories();
        showModal('editCategoriesModal');
    });

    document.getElementById('addCategoryBtn').addEventListener('click', async () => {
        const input = document.getElementById('newCategoryName');
        const name = input.value.trim();
        if (!name) { input.focus(); return; }
        await AppState.addCustomCategory(currentListId, name, '🏷️');
        input.value = '';
        renderCategoryChips();
        renderEditCategories();
    });

    document.getElementById('newCategoryName').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('addCategoryBtn').click();
    });

    document.getElementById('closeEditCategories').addEventListener('click', () => hideModal('editCategoriesModal'));

    document.getElementById('cameraBtn').addEventListener('click', () => {
        const existingName = productInput.value.trim();
        if (existingName) document.getElementById('imageProductName').value = existingName;
        showModal('cameraModal');
    });

    document.getElementById('cancelCamera').addEventListener('click', () => hideModal('cameraModal'));
    document.getElementById('galleryAction').addEventListener('click', () => { hideModal('cameraModal'); fileInput.click(); });
    document.getElementById('photoAction').addEventListener('click', () => { hideModal('cameraModal'); cameraInput.click(); });

    async function handleImageSelected(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (e) => {
            const resized = await resizeImage(e.target.result);
            pendingImageBase64 = resized;
            document.getElementById('previewImg').src = resized;
            showModal('imagePreviewModal');
        };
        reader.readAsDataURL(file);
    }

    fileInput.addEventListener('change', (e) => { if (e.target.files[0]) handleImageSelected(e.target.files[0]); });
    cameraInput.addEventListener('change', (e) => { if (e.target.files[0]) handleImageSelected(e.target.files[0]); });

    document.getElementById('cancelImagePreview').addEventListener('click', () => {
        hideModal('imagePreviewModal');
        pendingImageBase64 = null;
        fileInput.value = '';
        cameraInput.value = '';
    });

    document.getElementById('confirmImageProduct').addEventListener('click', async () => {
        const name = document.getElementById('imageProductName').value.trim();
        if (!name) { document.getElementById('imageProductName').focus(); return; }
        await AppState.addProduct(currentListId, name, selectedCategory, pendingImageBase64);
        hideModal('imagePreviewModal');
        pendingImageBase64 = null;
        fileInput.value = '';
        cameraInput.value = '';
        document.getElementById('imageProductName').value = '';
    });

    document.getElementById('imageProductName').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('confirmImageProduct').click();
    });

    document.getElementById('closePhotoView').addEventListener('click', () => hideModal('photoViewModal'));

    document.getElementById('renameListAction').addEventListener('click', () => {
        hideModal('menuModal');
        document.getElementById('renameInput').value = AppState.activeList?.name || '';
        showModal('renameModal');
    });

    document.getElementById('cancelRename').addEventListener('click', () => hideModal('renameModal'));

    document.getElementById('confirmRename').addEventListener('click', async () => {
        const newName = document.getElementById('renameInput').value.trim();
        if (currentListId && newName) await AppState.renameList(currentListId, newName);
        hideModal('renameModal');
    });

    document.getElementById('renameInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('confirmRename').click();
    });

    document.getElementById('clearListAction').addEventListener('click', () => {
        hideModal('menuModal');
        document.getElementById('confirmTitle').textContent = 'Alle löschen?';
        document.getElementById('confirmMessage').textContent = 'Alle Produkte werden unwiderruflich gelöscht.';
        document.getElementById('confirmAction').textContent = 'Alle löschen';
        confirmCallback = async () => { if (currentListId) await AppState.clearProducts(currentListId); };
        showModal('confirmModal');
    });

    document.getElementById('deleteListAction').addEventListener('click', () => {
        hideModal('menuModal');
        document.getElementById('confirmTitle').textContent = 'Liste löschen?';
        document.getElementById('confirmMessage').textContent = 'Die Liste und alle Produkte werden unwiderruflich gelöscht.';
        document.getElementById('confirmAction').textContent = 'Löschen';
        confirmCallback = async () => {
            if (currentListId) {
                await AppState.deleteList(currentListId);
            }
        };
        showModal('confirmModal');
    });

    document.getElementById('cancelConfirm').addEventListener('click', () => {
        hideModal('confirmModal'); confirmCallback = null;
    });

    document.getElementById('confirmAction').addEventListener('click', async () => {
        if (confirmCallback) { await confirmCallback(); confirmCallback = null; }
        hideModal('confirmModal');
    });

    document.getElementById('shareBtn').addEventListener('click', () => {
        if (!currentListId) return;
        const shareUrl = `${window.location.origin}${window.location.pathname}?list=${encodeURIComponent(currentListId)}`;
        document.getElementById('shareLink').value = shareUrl;
        document.getElementById('copyFeedback').classList.remove('visible');
        showModal('shareModal');
    });

    document.getElementById('copyLinkBtn').addEventListener('click', async () => {
        const shareLink = document.getElementById('shareLink');
        try { await navigator.clipboard.writeText(shareLink.value); }
        catch (e) { shareLink.select(); document.execCommand('copy'); }
        document.getElementById('copyFeedback').classList.add('visible');
        setTimeout(() => document.getElementById('copyFeedback').classList.remove('visible'), 2000);
    });

    document.getElementById('closeShareModal').addEventListener('click', () => hideModal('shareModal'));

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) { hideAllModals(); confirmCallback = null; }
        });
    });
}

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    });
}