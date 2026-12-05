import { load, save }
from "./storage.js";

import {
    loadSubjects,
    loadCards
}
from "./cards.js";

import {
    searchCards
}
from "./filters.js";

import { render }
from "./ui.js";

import { exportData }
from "./importExport.js";

let allCards = [];
let cards = [];
let studyQueue = [];

let current = 0;
let studiedCount = 0;

const activeFilter =
    document.getElementById(
        "activeFilter"
    );

const searchBox =
    document.getElementById(
        "searchBox"
    );

const subjectCheckboxes =
    document.getElementById(
        "subjectCheckboxes"
    );

const emptyMessage =
    document.getElementById(
        "emptyMessage"
    );

const progressBar =
    document.getElementById(
        "progressBar"
    );

const progressText =
    document.getElementById(
        "progressText"
    );

const front =
    document.getElementById(
        "front"
    );

const back =
    document.getElementById(
        "back"
    );

const correctElement =
    document.getElementById(
        "correct"
    );

const wrongElement =
    document.getElementById(
        "wrong"
    );

const darkBtn =
    document.getElementById(
        "darkBtn"
    );

const exportBtn =
    document.getElementById(
        "exportBtn"
    );

const importProgress =
    document.getElementById(
        "importProgress"
    );

const randomMode =
    document.getElementById(
        "randomMode"
    );

let stats =
    load(
        "flashStats",
        {
            correct: 0,
            wrong: 0
        }
    );

let favorites =
    load(
        "favorites",
        []
    );

let failed =
    load(
        "failed",
        []
    );

function getTagFilter() {

    const params =
        new URLSearchParams(
            location.search
        );

    const tagString =
        params.get("tag");

    if (!tagString) {

        return [];

    }

    return tagString
        .split(",")
        .map(tag => tag.trim());

}

async function init() {

    const subjects =
        await loadSubjects();

    subjects.forEach(subject => {

        const label =
            document.createElement(
                "label"
            );

        const checkbox =
            document.createElement(
                "input"
            );

        checkbox.type =
            "checkbox";

        checkbox.value =
            subject.id;

        checkbox.className =
            "subject-checkbox";

        label.appendChild(
            checkbox
        );

        label.append(
            " " +
            subject.namn
        );

        subjectCheckboxes.appendChild(
            label
        );

        checkbox.addEventListener(
            "change",
            loadSelectedSubjects
        );

    });

    const firstCheckbox =
        document.querySelector(
            ".subject-checkbox"
        );

    if (firstCheckbox) {

        firstCheckbox.checked =
            true;

        await loadSelectedSubjects();

    }

}

async function loadSelectedSubjects() {

    try {

        const selectedSubjects =

            [...document.querySelectorAll(
                ".subject-checkbox:checked"
            )]

            .map(
                checkbox =>
                checkbox.value
            );

        allCards = [];

        for (
            const subjectId
            of selectedSubjects
        ) {

            const subjectCards =
                await loadCards(
                    subjectId
                );

            allCards.push(
                ...subjectCards
            );

        }

        applyFilters();

    }
    catch (error) {

        console.error(error);

        emptyMessage.textContent =
            error.message;

        emptyMessage.classList.remove(
            "hidden"
        );

    }

}

function createStudyQueue() {

    if (
        randomMode &&
        randomMode.checked
    ) {

        studyQueue =
            [...cards];

        for (
            let i =
                studyQueue.length - 1;
            i > 0;
            i--
        ) {

            const j =
                Math.floor(
                    Math.random() *
                    (i + 1)
                );

            [
                studyQueue[i],
                studyQueue[j]
            ] =
            [
                studyQueue[j],
                studyQueue[i]
            ];

        }

    }
    else {

        studyQueue =
            [...cards];

    }

    current = 0;
    studiedCount = 0;

    progressBar.style.width =
        "0%";

}

function applyFilters() {

    cards = [...allCards];

    const selectedTags =
        getTagFilter();

    if (
        selectedTags.length > 0
    ) {

        cards =
            cards.filter(card => {

                const cardTags =
                    (card.tags || "")
                    .split(",")
                    .map(tag =>
                        tag.trim()
                    );

                return selectedTags.every(
                    selectedTag =>
                        cardTags.includes(
                            selectedTag
                        )
                );

            });

        activeFilter.textContent =
            "Aktiva filter: " +
            selectedTags.join(", ");

    }
    else {

        activeFilter.textContent =
            "";

    }

    cards =
        searchCards(
            cards,
            searchBox.value || ""
        );

    createStudyQueue();

    show();

}

function nextCard() {

    if (
        studyQueue.length === 0
    ) {

        return;

    }

    studiedCount++;

    current++;

    if (
        current >=
        studyQueue.length
    ) {

        createStudyQueue();

    }

    show();

}

function show() {

    front.classList.remove(
        "hidden"
    );

    back.classList.add(
        "hidden"
    );

    if (
        studyQueue.length === 0
    ) {

        emptyMessage.classList.remove(
            "hidden"
        );

        progressBar.style.width =
            "0%";

        return;

    }

    emptyMessage.classList.add(
        "hidden"
    );

    render(
        studyQueue[current]
    );

    progressBar.style.width =
        (
            Math.min(
                studiedCount,
                studyQueue.length
            )
            /
            studyQueue.length
            * 100
        ) + "%";

    progressText.textContent =
        `${Math.min(
            studiedCount,
            studyQueue.length
        )} / ${studyQueue.length}`;

    correctElement.textContent =
        stats.correct;

    wrongElement.textContent =
        stats.wrong;

}

document
.getElementById("flipBtn")
.onclick = () => {

    front.classList.toggle(
        "hidden"
    );

    back.classList.toggle(
        "hidden"
    );

};

document
.getElementById("correctBtn")
.onclick = () => {

    stats.correct++;

    save(
        "flashStats",
        stats
    );

    nextCard();

};

document
.getElementById("wrongBtn")
.onclick = () => {

    stats.wrong++;

    const id =
        studyQueue[current].id;

    if (
        !failed.includes(id)
    ) {

        failed.push(id);

    }

    save(
        "failed",
        failed
    );

    save(
        "flashStats",
        stats
    );

    nextCard();

};

document
.getElementById("favCurrentBtn")
.onclick = () => {

    const id =
        studyQueue[current].id;

    if (
        favorites.includes(id)
    ) {

        favorites =
            favorites.filter(
                x => x !== id
            );

    }
    else {

        favorites.push(id);

    }

    save(
        "favorites",
        favorites
    );

};

document
.getElementById("favoritesBtn")
.onclick = () => {

    cards =
        allCards.filter(
            card =>
            favorites.includes(
                card.id
            )
        );

    createStudyQueue();

    show();

};

document
.getElementById("failedBtn")
.onclick = () => {

    cards =
        allCards.filter(
            card =>
            failed.includes(
                card.id
            )
        );

    createStudyQueue();

    show();

};

searchBox.oninput =
    applyFilters;

darkBtn.onclick =
    () =>
    document.body.classList.toggle(
        "dark"
    );

exportBtn.onclick =
    () =>
    exportData({
        stats,
        favorites,
        failed
    });

importProgress.onchange =
    event => {

        const file =
            event.target.files[0];

        if (!file) {
            return;
        }

        const reader =
            new FileReader();

        reader.onload =
            loadEvent => {

                const data =
                    JSON.parse(
                        loadEvent.target.result
                    );

                save(
                    "flashStats",
                    data.stats || {}
                );

                save(
                    "favorites",
                    data.favorites || []
                );

                save(
                    "failed",
                    data.failed || []
                );

                location.reload();

            };

        reader.readAsText(
            file
        );

    };

if (randomMode) {

    randomMode.onchange =
        () => {

            createStudyQueue();

            show();

        };

}

init();