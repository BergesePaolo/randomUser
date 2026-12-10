"use strict"
// #region Puntatori

const btnGroup = document.querySelector(".btn-group")

const txtNumber = document.getElementById("txtNumber")
const inputRange = document.getElementById("slider")
const btnGenera = document.getElementById("btnGenera")
const txtSeed = document.getElementById("txtSeed")
const dropNazione = document.getElementById("dropNazione")
const lblNazione = document.getElementById("lblNazione")
const chkNazioni = Array.from(dropNazione.querySelectorAll("input[type=checkbox]"))

const toastMax = document.getElementById("toastMax")
const toastSeed = document.getElementById("toastSeed")
const toastGenerazione = document.getElementById("toastGenerazione")

const wrapperCard = document.querySelector(".WrapperCard")
const frecciaSinistra = document.querySelector(".freccetta-sinistra")
const frecciaDestra = document.querySelector(".freccetta-destra")
const modelloCard = wrapperCard.querySelector(".box")

const elencoPersone = document.querySelector(".person-accordion")
const modelloPersona = elencoPersone.querySelector(".accordion-item")

//#endregion

//#region Costanti e stato

const URL_API = "https://randomuser.me/api/"
const URL_BOOTSTRAP_JS = "https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/js/bootstrap.bundle.min.js"

const MAX_PERSONE = 50
const PERSONE_DEFAULT = 20
const FONT_MIN = 8

// Carosello
const MAX_LATERALI = 4
const ANGOLO = 75
const SCALE_LATERALI = [1, 0.50, 0.40]
const POS_X = [0, 0.90, 1.12, 1.28, 1.42]
const desktop = matchMedia("(min-width: 900px)")

let cards = [modelloCard]
let schede = [modelloPersona] // un <details> per ogni card, stesso indice
let indice = 0

//#endregion

//#region Avvio

impostaNumero(1)
txtSeed.value = ""
aggiornaEtichettaNazioni() // il browser può ripristinare le checkbox dopo un refresh
generaRandom()

//#endregion

//#region INPUT

// Slider e casella numerica sempre allineati
function impostaNumero(valore) {
    txtNumber.value = valore
    inputRange.value = valore
    const pct = (inputRange.value - inputRange.min) / (inputRange.max - inputRange.min) * 100
    inputRange.style.setProperty("--fill", pct + "%")
}

inputRange.addEventListener("input", () => impostaNumero(inputRange.value))

txtNumber.addEventListener("input", function () {
    // solo cifre (accetta anche incolla, frecce, Canc, Ctrl+A...)
    this.value = this.value.replace(/\D/g, "")
    if (Number(this.value) > MAX_PERSONE) {
        this.value = MAX_PERSONE
        mostraToast(toastMax)
    }
    if (this.value) impostaNumero(this.value)
})

txtNumber.addEventListener("blur", function () {
    if (!Number(this.value)) impostaNumero(PERSONE_DEFAULT)
})

// Gruppo di bottoni del genere (event delegation)
btnGroup.addEventListener("click", e => {
    const btn = e.target.closest(".btn-solid")
    if (!btn) return
    btnGroup.querySelector(".active")?.classList.remove("active")
    btn.classList.add("active")
})

async function mostraToast(toast) {
    const { Toast } = await import(URL_BOOTSTRAP_JS)
    Toast.getOrCreateInstance(toast, { delay: 2000 }).show()
}

// --- Tendina nazioni a selezione multipla ---
function nazioniSelezionate() {
    return chkNazioni.filter(c => c.checked)
}

function aggiornaEtichettaNazioni() {
    const sel = nazioniSelezionate()
    if (sel.length === 0) {
        lblNazione.textContent = "Tutte"
    } else if (sel.length <= 2) {
        lblNazione.textContent = sel.map(c => c.parentElement.textContent.trim()).join(", ")
    } else {
        lblNazione.textContent = sel.length + " selezionate"
    }
}

chkNazioni.forEach(c => c.addEventListener("change", aggiornaEtichettaNazioni))

// chiude la tendina cliccando fuori o premendo Esc
document.addEventListener("click", e => {
    if (!dropNazione.contains(e.target)) dropNazione.open = false
})
document.addEventListener("keydown", e => {
    if (e.key === "Escape") dropNazione.open = false
})

btnGenera.addEventListener("click", generaRandom)

//#endregion

//#region GenerazioneUser

async function generaRandom() {
    const params = {
        seed: txtSeed.value,
        results: txtNumber.value,
        gender: btnGroup.querySelector(".active").getAttribute("gender"),
        nat: nazioniSelezionate().map(c => c.value).join(",")
    }

    if (params.seed && (params.gender || params.nat)) {
        mostraToast(toastSeed)
    }

    // non manda i parametri vuoti (es. "gender=&nat=")
    const paramsPieni = Object.fromEntries(Object.entries(params).filter(([, v]) => v))

    btnGenera.disabled = true
    try {
        const { data } = await axios.get(URL_API, { params: paramsPieni })
        creaCard(data)
    } catch (error) {
        console.error(error)
        mostraToast(toastGenerazione)
    } finally {
        btnGenera.disabled = false
    }
}

//#endregion

//#region CreazioneCard

function creaCard({ results, info }) {
    cards.forEach(card => card.remove())
    schede.forEach(scheda => scheda.remove())
    cards = results.map(user => creaSingolaCard(user, info.seed))
    schede = results.map(user => creaSchedaPersona(user))
    indice = 0
    // posizionate PRIMA dell'append: così non partono da uno stato "non posizionato" con transizione
    posizionaCard()
    wrapperCard.append(...cards)
    elencoPersone.append(...schede)
    aggiornaScheda()
    aggiornaFrecce()
    adattaTutteLeCitta()
}

function creaSingolaCard(user, seed) {
    const card = modelloCard.cloneNode(true)
    const donna = user.gender === "female"

    // Colore del genere sia sulla banda del fronte che su quella del retro SSD
    card.querySelectorAll(".carta-destra").forEach(banda => {
        banda.classList.toggle("colorFemale", donna)
        banda.classList.toggle("colorMale", !donna)
    })

    card.querySelector(".bi-gender-female").classList.toggle("d-none", !donna)
    card.querySelector(".bi-gender-male").classList.toggle("d-none", donna)

    card.querySelector(".foto").style.backgroundImage = `url("${user.picture.large}")`
    card.querySelector(".nome").textContent = `${user.name.first} ${user.name.last}`
    card.querySelector(".eta").textContent = user.dob.age
    card.querySelector(".Citta").textContent = user.location.city
    card.querySelector(".numero").textContent = user.phone
    card.querySelector(".seed").textContent = seed

    // Sigla nazione sia nel footer del fronte che sul chip superiore della SSD
    card.querySelectorAll(".SiglaNazione").forEach(el => {
        el.textContent = user.nat
    })

    return card
}

// Sezione dell'accordion "Elenco Persone": immagine piccola + nome nel titolo, dati nel corpo
function creaSchedaPersona(user) {
    const scheda = modelloPersona.cloneNode(true)
    // senza "name" i <details> non formano un gruppo esclusivo: più sezioni possono restare aperte
    scheda.removeAttribute("name")
    const nome = `${user.name.first} ${user.name.last}`

    const campi = {
        nome,
        // timeZone UTC: evita che la data slitti di un giorno col fuso orario locale
        compleanno: new Date(user.dob.date).toLocaleDateString("it-IT", { timeZone: "UTC" }),
        stato: user.location.country,
        citta: user.location.city,
        street: `${user.location.street.name} ${user.location.street.number}`,
        telefono: user.phone,
        mail: user.email,
        password: user.login.password
    }

    scheda.querySelectorAll("[data-campo]").forEach(el => {
        el.textContent = campi[el.dataset.campo]
    })

    scheda.querySelector(".nome-persona").textContent = nome
    scheda.querySelector(".immagine-persona").style.backgroundImage = `url("${user.picture.medium}")`
    scheda.open = false

    return scheda
}

// Rimpicciolisce il nome della città finché sta nel footer.
// Legge tutte le misure in un colpo solo e poi scrive: un solo reflow per tutte le card.
document.fonts.ready.then(adattaTutteLeCitta)
function adattaTutteLeCitta() {
    const citta = cards.map(card => card.querySelector(".Citta"))
    citta.forEach(c => c.style.fontSize = "")

    const misure = citta.map(c => {
        const footer = c.parentElement
        const limite = footer.clientWidth - parseFloat(getComputedStyle(footer).paddingRight)
        return {
            spazio: limite - c.offsetLeft,
            larghezza: c.offsetWidth,
            size: parseFloat(getComputedStyle(c).fontSize)
        }
    })

    citta.forEach((c, i) => {
        const { spazio, larghezza, size } = misure[i]
        if (larghezza <= spazio) return
        // la larghezza del testo è proporzionale al font-size: calcolo diretto, a passi di 0.5px
        c.style.fontSize = Math.max(FONT_MIN, Math.floor(size * spazio / larghezza * 2) / 2) + "px"
    })
}

// let rafResize
// window.addEventListener("resize", () => {
//     cancelAnimationFrame(rafResize)
//     rafResize = requestAnimationFrame(adattaTutteLeCitta)
// })

//#endregion

//#region Carosello

function posizionaCard() {
    cards.forEach((card, i) => {
        const offset = i - indice
        const d = Math.abs(offset)
        const lato = Math.sign(offset)
        const visibile = d <= MAX_LATERALI

        card.style.setProperty("--x", lato * POS_X[Math.min(d, MAX_LATERALI)])
        card.style.setProperty("--rot", (-lato * ANGOLO) + "deg")
        card.style.setProperty("--s", SCALE_LATERALI[Math.min(d, SCALE_LATERALI.length - 1)])
        card.style.setProperty("--o", visibile ? 1 : 0)
        card.style.setProperty("--z", visibile ? 50 - d : 0)

        card.classList.toggle("attiva", d === 0)
        card.classList.toggle("fuori", !visibile)

        // Le card laterali mostrano il retro SSD; quella centrale mostra il fronte
        card.classList.toggle("girata", d !== 0)
    })
}

// Apre la sezione della persona mostrata nel carosello, senza toccare le altre:
// quelle aperte o chiuse a mano restano come sono
function aggiornaScheda() {
    schede.forEach(el=>{
        el.open=false
    })

    
    schede[indice].open = true
}

function mostraCard(direzione = 0) {
    posizionaCard()
    aggiornaScheda()

    if (direzione && !desktop.matches) {
        cards[indice].animate(
            [{ translate: `${direzione * 100}% 0`, opacity: 0 }, { translate: "0 0", opacity: 1 }],
            { duration: 300, easing: "ease-out" }
        )
    }

    aggiornaFrecce()
}

function aggiornaFrecce() {
    abilitaFreccia(frecciaSinistra, indice > 0)
    abilitaFreccia(frecciaDestra, indice < cards.length - 1)
}

function abilitaFreccia(freccia, attiva) {
    freccia.style.opacity = attiva ? "" : "0.3"
    freccia.style.pointerEvents = attiva ? "" : "none"
}

function selezionaCard(card) {
    const nuovo = cards.indexOf(card)
    // Click sulla card centrale: la giri tra fronte utente e retro SSD
    if (nuovo === indice) {
        card.classList.toggle("girata")
        return
    }
    const passo = Math.sign(nuovo - indice)
    indice = nuovo
    mostraCard(passo)
}

function scorri(passo) {
    const nuovo = indice + passo
    if (nuovo < 0 || nuovo >= cards.length) return
    indice = nuovo
    mostraCard(passo)
}

// Un solo listener per tutte le card (event delegation)
wrapperCard.addEventListener("click", e => {
    const card = e.target.closest(".box")
    if (card) selezionaCard(card)
})

frecciaSinistra.addEventListener("click", () => scorri(-1))
frecciaDestra.addEventListener("click", () => scorri(1))

//#endregion